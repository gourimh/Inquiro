// backend/src/controllers/suspects.controller.js
const pool = require('../config/db.js');

// ✅ Get all suspects
exports.getAllSuspects = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM suspect ORDER BY SuspectID ASC');
    res.status(200).json(rows);
  } catch (err) {
    console.error('❌ Error fetching suspects:', err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};

// ✅ Get suspect by ID
exports.getSuspectById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM suspect WHERE SuspectID = ?', [id]);

    if (!rows.length)
      return res.status(404).json({ message: 'Suspect not found' });

    res.status(200).json(rows[0]);
  } catch (err) {
    console.error('❌ Error fetching suspect:', err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};

// ✅ Create new suspect
exports.createSuspect = async (req, res) => {
  try {
    const { Name, Gender, Age, Status } = req.body;

    if (!Name || !Gender || !Age) {
      return res.status(400).json({ message: 'Name, Gender, and Age are required' });
    }

    const query = 'INSERT INTO suspect (`Name`, `Gender`, `Age`, `Status`) VALUES (?, ?, ?, ?)';
    const [result] = await pool.query(query, [Name, Gender, Age, Status || 'Under Investigation']);

    res.status(201).json({
      message: 'Suspect added successfully',
      insertId: result.insertId,
    });
  } catch (err) {
    console.error('❌ SQL Error while creating suspect:', err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};

// ✅ Update suspect
exports.updateSuspect = async (req, res) => {
  try {
    const { id } = req.params;
    const { Name, Gender, Age, Status } = req.body;

    const [result] = await pool.query(
      'UPDATE suspect SET `Name` = COALESCE(?, `Name`), `Gender` = COALESCE(?, `Gender`), `Age` = COALESCE(?, `Age`), `Status` = COALESCE(?, `Status`) WHERE SuspectID = ?',
      [Name, Gender, Age, Status, id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Suspect not found' });

    res.status(200).json({ message: 'Suspect updated successfully' });
  } catch (err) {
    console.error('❌ Error updating suspect:', err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};

// ✅ Delete suspect
exports.deleteSuspect = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM suspect WHERE SuspectID = ?', [id]);

    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Suspect not found' });

    res.status(200).json({ message: 'Suspect deleted successfully' });
  } catch (err) {
    console.error('❌ Error deleting suspect:', err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};
