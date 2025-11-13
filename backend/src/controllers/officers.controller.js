// backend/src/controllers/officers.controller.js
const pool = require('../config/db.js');

// Get all officers
exports.getAllOfficers = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM `Officer` ORDER BY OfficerID ASC');
    res.status(200).json(rows);
  } catch (err) {
    console.error('❌ Error fetching officers:', err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};

// Get officer by ID
exports.getOfficerById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM `Officer` WHERE OfficerID = ?', [id]);
    if (!rows.length) return res.status(404).json({ message: 'Officer not found' });
    res.status(200).json(rows[0]);
  } catch (err) {
    console.error('❌ Error fetching officer:', err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};

// Create new officer
exports.createOfficer = async (req, res) => {
  try {
    const { Name, Rank, Station } = req.body;

    if (!Name || !Rank || !Station) {
      return res.status(400).json({ message: 'Name, Rank, and Station are required' });
    }

    // Backtick column names in case of reserved words like Rank
    const query = 'INSERT INTO `Officer` (`Name`, `Rank`, `Station`) VALUES (?, ?, ?)';
    const [result] = await pool.query(query, [Name, Rank, Station]);

    res.status(201).json({
      message: 'Officer added successfully',
      insertId: result.insertId,
    });
  } catch (err) {
    console.error('❌ SQL Error while creating officer:', err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};

// Update officer
exports.updateOfficer = async (req, res) => {
  try {
    const { id } = req.params;
    const { Name, Rank, Station } = req.body;

    const [result] = await pool.query(
      'UPDATE `Officer` SET `Name` = COALESCE(?, `Name`), `Rank` = COALESCE(?, `Rank`), `Station` = COALESCE(?, `Station`) WHERE OfficerID = ?',
      [Name, Rank, Station, id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ message: 'Officer not found' });

    res.status(200).json({ message: 'Officer updated successfully' });
  } catch (err) {
    console.error('❌ Error updating officer:', err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};

// Delete officer
exports.deleteOfficer = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM `Officer` WHERE OfficerID = ?', [id]);

    if (result.affectedRows === 0) return res.status(404).json({ message: 'Officer not found' });

    res.status(200).json({ message: 'Officer deleted successfully' });
  } catch (err) {
    console.error('❌ Error deleting officer:', err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};
