const mysql = require('mysql2/promise');
require('dotenv').config();

// Default values if .env is not configured
const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'inquiro',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

console.log("🧩 Using DB credentials:", DB_CONFIG.user, DB_CONFIG.database, DB_CONFIG.host);

// Create database if it doesn't exist
(async () => {
  try {
    const tempPool = mysql.createPool({
      host: DB_CONFIG.host,
      user: DB_CONFIG.user,
      password: DB_CONFIG.password,
      waitForConnections: true,
      connectionLimit: 1
    });
    const conn = await tempPool.getConnection();
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_CONFIG.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    console.log(`✅ Database "${DB_CONFIG.database}" ensured to exist`);
    conn.release();
    await tempPool.end();
  } catch (err) {
    console.error('⚠️  Could not create database (it may already exist or you may need to create it manually):', err.message);
  }
})();

const pool = mysql.createPool(DB_CONFIG);

// ✅ Test connection on startup and create all required tables
(async () => {
  try {
    const conn = await pool.getConnection();
    console.log(`✅ Connected to MySQL database "${DB_CONFIG.database}" as ${DB_CONFIG.user}@${DB_CONFIG.host}`);
    
    // Create auth_users table for authentication
    try {
      await conn.query(`
        CREATE TABLE IF NOT EXISTS auth_users (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) NOT NULL UNIQUE,
          password_hash VARCHAR(255) NOT NULL,
          role VARCHAR(50) DEFAULT 'officer',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `);
      console.log('✅ Ensured auth_users table exists');
    } catch (authTblErr) {
      console.error('❌ Failed to ensure auth_users table:', authTblErr.message);
    }

    // Create crime table
    try {
      await conn.query(`
        CREATE TABLE IF NOT EXISTS crime (
          CrimeID INT AUTO_INCREMENT PRIMARY KEY,
          Type VARCHAR(255) NOT NULL,
          Date DATE,
          Location VARCHAR(255) NOT NULL,
          Description TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `);
      console.log('✅ Ensured crime table exists');
    } catch (err) {
      console.error('❌ Failed to ensure crime table:', err.message);
    }

    // Create Officer table (capitalized to match controllers)
    // Note: Rank is a reserved keyword in MySQL, so we use backticks
    try {
      // First, try to drop the table if it exists with wrong schema
      try {
        await conn.query('DROP TABLE IF EXISTS Officer');
      } catch (dropErr) {
        // Ignore drop errors
      }
      
      // Create the table with correct syntax
      await conn.query(`
        CREATE TABLE IF NOT EXISTS Officer (
          OfficerID INT AUTO_INCREMENT PRIMARY KEY,
          Name VARCHAR(255) NOT NULL,
          \`Rank\` VARCHAR(100),
          Station VARCHAR(255),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `);
      console.log('✅ Ensured Officer table exists');
    } catch (err) {
      console.error('❌ Failed to ensure Officer table:', err.message);
      // Try to fix it by dropping and recreating
      try {
        console.log('🔄 Attempting to fix Officer table...');
        await conn.query('DROP TABLE IF EXISTS Officer');
        await conn.query(`
          CREATE TABLE Officer (
            OfficerID INT AUTO_INCREMENT PRIMARY KEY,
            Name VARCHAR(255) NOT NULL,
            \`Rank\` VARCHAR(100),
            Station VARCHAR(255),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);
        console.log('✅ Fixed Officer table');
      } catch (fixErr) {
        console.error('❌ Could not fix Officer table:', fixErr.message);
      }
    }

    // Create victim table
    try {
      await conn.query(`
        CREATE TABLE IF NOT EXISTS victim (
          VictimID INT AUTO_INCREMENT PRIMARY KEY,
          Name VARCHAR(255) NOT NULL,
          Gender ENUM('Male', 'Female', 'Other') DEFAULT 'Other',
          Age INT,
          HouseNo VARCHAR(50),
          Street VARCHAR(255),
          City VARCHAR(255) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `);
      console.log('✅ Ensured victim table exists');
    } catch (err) {
      console.error('❌ Failed to ensure victim table:', err.message);
    }

    // Create suspect table
    try {
      await conn.query(`
        CREATE TABLE IF NOT EXISTS suspect (
          SuspectID INT AUTO_INCREMENT PRIMARY KEY,
          Name VARCHAR(255) NOT NULL,
          Gender VARCHAR(50),
          Age INT,
          Status VARCHAR(255) DEFAULT 'Under Investigation',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `);
      console.log('✅ Ensured suspect table exists');
    } catch (err) {
      console.error('❌ Failed to ensure suspect table:', err.message);
    }

    // Create casetable (without foreign keys initially to avoid dependency issues)
    try {
      await conn.query(`
        CREATE TABLE IF NOT EXISTS casetable (
          CaseID INT AUTO_INCREMENT PRIMARY KEY,
          CrimeID INT NOT NULL,
          OfficerID INT NOT NULL,
          Status VARCHAR(100) DEFAULT 'Open',
          Verdict VARCHAR(100) DEFAULT 'Pending',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_crime (CrimeID),
          INDEX idx_officer (OfficerID)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `);
      console.log('✅ Ensured casetable exists');
      
      // Try to add foreign keys if they don't exist (may fail if tables are empty, that's OK)
      try {
        await conn.query(`ALTER TABLE casetable 
          ADD CONSTRAINT fk_case_crime 
          FOREIGN KEY (CrimeID) REFERENCES crime(CrimeID) ON DELETE CASCADE;`);
      } catch (fkErr) {
        // Foreign key may already exist or tables may be empty - that's OK
      }
      try {
        await conn.query(`ALTER TABLE casetable 
          ADD CONSTRAINT fk_case_officer 
          FOREIGN KEY (OfficerID) REFERENCES Officer(OfficerID) ON DELETE CASCADE;`);
      } catch (fkErr) {
        // Foreign key may already exist or tables may be empty - that's OK
      }
    } catch (err) {
      console.error('❌ Failed to ensure casetable:', err.message);
    }

    // Create casevictim junction table
    try {
      await conn.query(`
        CREATE TABLE IF NOT EXISTS casevictim (
          CaseID INT NOT NULL,
          VictimID INT NOT NULL,
          PRIMARY KEY (CaseID, VictimID),
          INDEX idx_case (CaseID),
          INDEX idx_victim (VictimID)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `);
      console.log('✅ Ensured casevictim table exists');
      
      // Try to add foreign keys
      try {
        await conn.query(`ALTER TABLE casevictim 
          ADD CONSTRAINT fk_cv_case 
          FOREIGN KEY (CaseID) REFERENCES casetable(CaseID) ON DELETE CASCADE;`);
      } catch (fkErr) {}
      try {
        await conn.query(`ALTER TABLE casevictim 
          ADD CONSTRAINT fk_cv_victim 
          FOREIGN KEY (VictimID) REFERENCES victim(VictimID) ON DELETE CASCADE;`);
      } catch (fkErr) {}
    } catch (err) {
      console.error('❌ Failed to ensure casevictim table:', err.message);
    }

    // Create casesuspect junction table
    try {
      await conn.query(`
        CREATE TABLE IF NOT EXISTS casesuspect (
          CaseID INT NOT NULL,
          SuspectID INT NOT NULL,
          PRIMARY KEY (CaseID, SuspectID),
          INDEX idx_case (CaseID),
          INDEX idx_suspect (SuspectID)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `);
      console.log('✅ Ensured casesuspect table exists');
      
      // Try to add foreign keys
      try {
        await conn.query(`ALTER TABLE casesuspect 
          ADD CONSTRAINT fk_cs_case 
          FOREIGN KEY (CaseID) REFERENCES casetable(CaseID) ON DELETE CASCADE;`);
      } catch (fkErr) {}
      try {
        await conn.query(`ALTER TABLE casesuspect 
          ADD CONSTRAINT fk_cs_suspect 
          FOREIGN KEY (SuspectID) REFERENCES suspect(SuspectID) ON DELETE CASCADE;`);
      } catch (fkErr) {}
    } catch (err) {
      console.error('❌ Failed to ensure casesuspect table:', err.message);
    }

    conn.release();
    console.log('✅ Database schema initialization complete');
  } catch (err) {
    console.error('❌ Database connection failed!');
    console.error('Error details:', err.message);
    // Don't exit - let the server start and show the error
  }
})();

module.exports = pool;
