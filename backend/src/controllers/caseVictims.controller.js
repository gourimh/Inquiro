const pool = require('../config/db.js');

// Get all case-victim mappings
exports.getAllCaseVictims = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        cv.CaseID,
        cv.VictimID,
        v.Name AS VictimName,
        v.City AS VictimCity
      FROM casevictim cv
      JOIN victim v ON cv.VictimID = v.VictimID
      ORDER BY cv.CaseID ASC, v.Name ASC;
    `);
    res.status(200).json(rows);
  } catch (err) {
    console.error('Error fetching case-victim mappings:', err.message);
    res.status(500).json({ error: 'Database error' });
  }
};

// Get victims for a specific case
exports.getVictimsByCaseId = async (req, res) => {
  try {
    const { caseId } = req.params;
    const [rows] = await pool.query(`
      SELECT 
        v.VictimID, 
        v.Name, 
        v.City
      FROM casevictim cv
      JOIN victim v ON cv.VictimID = v.VictimID
      WHERE cv.CaseID = ?;
    `, [caseId]);

    res.status(200).json(rows);
  } catch (err) {
    console.error('Error fetching victims for case:', err.message);
    res.status(500).json({ error: 'Database error' });
  }
};

// Assign a victim to a case
exports.assignVictimToCase = async (req, res) => {
  try {
    const { CaseID, VictimID } = req.body;

    if (!CaseID || !VictimID) {
      return res.status(400).json({ message: 'CaseID and VictimID are required' });
    }

    // Prevent duplicate mapping
    const [existing] = await pool.query(
      'SELECT * FROM casevictim WHERE CaseID = ? AND VictimID = ?',
      [CaseID, VictimID]
    );
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Victim already assigned to this case' });
    }

    await pool.query(
      'INSERT INTO casevictim (`CaseID`, `VictimID`) VALUES (?, ?)',
      [CaseID, VictimID]
    );

    res.status(201).json({ message: 'Victim assigned to case successfully' });
  } catch (err) {
    console.error('Error assigning victim to case:', err.message);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};

// Remove a victim from a case
exports.removeVictimFromCase = async (req, res) => {
  try {
    const CaseID = req.params.caseId || req.body.CaseID;
    const VictimID = req.params.victimId || req.body.VictimID;

    if (!CaseID || !VictimID) {
      return res.status(400).json({ message: 'CaseID and VictimID are required' });
    }

    const [result] = await pool.query(
      'DELETE FROM casevictim WHERE CaseID = ? AND VictimID = ?',
      [CaseID, VictimID]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Mapping not found' });

    res.status(200).json({ message: 'Victim removed from case successfully' });
  } catch (err) {
    console.error('Error removing victim from case:', err.message);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};
