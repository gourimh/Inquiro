// backend/src/controllers/victims.controller.js
const pool = require('../config/db.js');

// ✅ Get all victims
exports.getAllVictims = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM victim ORDER BY VictimID ASC');
    res.status(200).json(rows);
  } catch (err) {
    console.error('❌ Error fetching victims:', err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};

// ✅ Get victim by ID
exports.getVictimById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM victim WHERE VictimID = ?', [id]);

    if (!rows.length) return res.status(404).json({ message: 'Victim not found' });

    res.status(200).json(rows[0]);
  } catch (err) {
    console.error('❌ Error fetching victim:', err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};

// ✅ Create new victim
exports.createVictim = async (req, res) => {
  try {
    const { Name, Gender, Age, HouseNo, Street, City } = req.body;

    if (!Name || !Gender || !Age || !City) {
      return res.status(400).json({ message: 'Name, Gender, Age, and City are required' });
    }

    // Normalize short gender codes to match DB enum('Male','Female','Other')
    let GenderVal = null;
    if (Gender) {
      const g = String(Gender).trim().toLowerCase();
      if (g === 'm' || g === 'male') GenderVal = 'Male';
      else if (g === 'f' || g === 'female') GenderVal = 'Female';
      else GenderVal = 'Other';
    }

    const query = `
      INSERT INTO victim (\`Name\`, \`Gender\`, \`Age\`, \`HouseNo\`, \`Street\`, \`City\`)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [result] = await pool.query(query, [Name, GenderVal, Age, HouseNo || null, Street || null, City]);

    res.status(201).json({
      message: 'Victim added successfully',
      insertId: result.insertId,
    });
  } catch (err) {
    console.error('❌ SQL Error while creating victim:', err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};

// ✅ Update victim
exports.updateVictim = async (req, res) => {
  try {
    const { id } = req.params;
    const { Name, Gender, Age, HouseNo, Street, City } = req.body;

    // Normalize Gender for update as well
    let GenderVal = undefined;
    if (Gender !== undefined) {
      const g = String(Gender || '').trim().toLowerCase();
      if (g === 'm' || g === 'male') GenderVal = 'Male';
      else if (g === 'f' || g === 'female') GenderVal = 'Female';
      else GenderVal = 'Other';
    }

    const [result] = await pool.query(
      `
      UPDATE victim
      SET \`Name\` = COALESCE(?, \`Name\`),
          \`Gender\` = COALESCE(?, \`Gender\`),
          \`Age\` = COALESCE(?, \`Age\`),
          \`HouseNo\` = COALESCE(?, \`HouseNo\`),
          \`Street\` = COALESCE(?, \`Street\`),
          \`City\` = COALESCE(?, \`City\`)
      WHERE VictimID = ?
      `,
      [Name, GenderVal !== undefined ? GenderVal : Gender, Age, HouseNo, Street, City, id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Victim not found' });

    res.status(200).json({ message: 'Victim updated successfully' });
  } catch (err) {
    console.error('❌ Error updating victim:', err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};

// ✅ Delete victim
exports.deleteVictim = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query('DELETE FROM victim WHERE VictimID = ?', [id]);

    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Victim not found' });

    res.status(200).json({ message: 'Victim deleted successfully' });
  } catch (err) {
    console.error('❌ Error deleting victim:', err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};
