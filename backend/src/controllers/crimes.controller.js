const pool = require('../config/db.js');

// ✅ Get all crimes
exports.getAllCrimes = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM crime ORDER BY CrimeID ASC');
    res.json(rows);
  } catch (err) {
    console.error('❌ Error fetching crimes:', err.message);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};

// ✅ Get crime by ID
exports.getCrimeById = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM crime WHERE CrimeID = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Crime not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error('❌ Error fetching crime:', err.message);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};

// ✅ Create new crime
exports.createCrime = async (req, res) => {
  try {
    const { Type, Location } = req.body;

    if (!Type || !Location) {
      return res.status(400).json({ message: 'Type and Location are required' });
    }

    // ✅ Set Date to today automatically (your table needs a `Date` column)
    const currentDate = new Date().toISOString().split('T')[0];

    const [result] = await pool.query(
      'INSERT INTO crime (Type, Date, Location, Description) VALUES (?, ?, ?, ?)',
      [Type, currentDate, Location, req.body.Description || '']
    );

    res.status(201).json({
      message: 'Crime added successfully',
      insertId: result.insertId,
    });
  } catch (err) {
    console.error('❌ SQL Error while creating crime:', err.message);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};

// ✅ Update crime
exports.updateCrime = async (req, res) => {
  try {
    const { id } = req.params;
    const { Type, Date, Location, Description } = req.body;

    const [result] = await pool.query(
      'UPDATE crime SET Type = COALESCE(?, Type), Date = COALESCE(?, Date), Location = COALESCE(?, Location), Description = COALESCE(?, Description) WHERE CrimeID = ?',
      [Type, Date, Location, Description, id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Crime not found' });

    res.json({ message: 'Crime updated successfully' });
  } catch (err) {
    console.error('❌ Error updating crime:', err.message);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};

// ✅ Delete crime
exports.deleteCrime = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query('DELETE FROM crime WHERE CrimeID = ?', [id]);
    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Crime not found' });

    res.json({ message: 'Crime deleted successfully' });
  } catch (err) {
    console.error('❌ Error deleting crime:', err.message);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};
