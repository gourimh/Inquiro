// backend/src/controllers/cases.controller.js
const pool = require('../config/db.js');

// ✅ Get all cases
exports.getAllCases = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        c.CaseID, 
        c.CrimeID, 
        c.OfficerID, 
        c.Status, 
        c.Verdict,
        o.Name AS OfficerName,
        o.\`Rank\` AS OfficerRank,
        cr.Type AS CrimeType,
        cr.Location AS CrimeLocation
      FROM casetable c
      LEFT JOIN Officer o ON c.OfficerID = o.OfficerID
      LEFT JOIN crime cr ON c.CrimeID = cr.CrimeID
      ORDER BY c.CaseID ASC
    `);
    res.status(200).json(rows);
  } catch (err) {
    console.error('❌ Error fetching cases:', err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};

// ✅ Get case by ID
exports.getCaseById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      'SELECT * FROM casetable WHERE CaseID = ?',
      [id]
    );
    if (!rows.length)
      return res.status(404).json({ message: 'Case not found' });

    res.status(200).json(rows[0]);
  } catch (err) {
    console.error('❌ Error fetching case by ID:', err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};

// ✅ Create a new case
exports.createCase = async (req, res) => {
  try {
    const { CrimeID, OfficerID, Status, Verdict } = req.body;

    if (!CrimeID || !OfficerID) {
      return res
        .status(400)
        .json({ message: 'CrimeID and OfficerID are required' });
    }

    const query = `
      INSERT INTO casetable (\`CrimeID\`, \`OfficerID\`, \`Status\`, \`Verdict\`)
      VALUES (?, ?, ?, ?)
    `;
    const [result] = await pool.query(query, [
      CrimeID,
      OfficerID,
      Status || 'Open',
      Verdict || 'Pending',
    ]);

    res.status(201).json({
      message: 'Case created successfully',
      insertId: result.insertId,
    });
  } catch (err) {
    console.error('❌ Error creating case:', err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};

// ✅ Update case
exports.updateCase = async (req, res) => {
  try {
    const { id } = req.params;
    const { CrimeID, OfficerID, Status, Verdict } = req.body;

    const [result] = await pool.query(
      `
      UPDATE casetable
      SET 
        \`CrimeID\` = COALESCE(?, \`CrimeID\`),
        \`OfficerID\` = COALESCE(?, \`OfficerID\`),
        \`Status\` = COALESCE(?, \`Status\`),
        \`Verdict\` = COALESCE(?, \`Verdict\`)
      WHERE CaseID = ?
      `,
      [CrimeID, OfficerID, Status, Verdict, id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Case not found' });

    res.status(200).json({ message: 'Case updated successfully' });
  } catch (err) {
    console.error('❌ Error updating case:', err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};

// ✅ Delete case
exports.deleteCase = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      'DELETE FROM casetable WHERE CaseID = ?',
      [id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Case not found' });

    res.status(200).json({ message: 'Case deleted successfully' });
  } catch (err) {
    console.error('❌ Error deleting case:', err);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};
