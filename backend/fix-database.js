// Script to fix the Officer table if it has syntax errors
const mysql = require('mysql2/promise');
require('dotenv').config();

const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'inquiro',
};

async function fixDatabase() {
  let conn;
  try {
    conn = await mysql.createConnection(DB_CONFIG);
    console.log('✅ Connected to database');

    // Drop and recreate Officer table with correct syntax
    console.log('🔄 Fixing Officer table...');
    
    // Disable foreign key checks temporarily
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    
    try {
      await conn.query('DROP TABLE IF EXISTS Officer');
      console.log('✅ Dropped old Officer table');
    } catch (err) {
      console.log('⚠️  Could not drop Officer table (may not exist):', err.message);
    }

    // Create Officer table with backticks around Rank (reserved keyword)
    await conn.query(`
      CREATE TABLE Officer (
        OfficerID INT AUTO_INCREMENT PRIMARY KEY,
        Name VARCHAR(255) NOT NULL,
        \`Rank\` VARCHAR(100),
        Station VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log('✅ Created Officer table with correct syntax');

    // Re-enable foreign key checks
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');
    
    console.log('✅ Database fix complete!');
  } catch (err) {
    console.error('❌ Error fixing database:', err.message);
    // Try to re-enable foreign key checks even on error
    try {
      if (conn) await conn.query('SET FOREIGN_KEY_CHECKS = 1');
    } catch (e) {}
    process.exit(1);
  } finally {
    if (conn) await conn.end();
  }
}

fixDatabase();

