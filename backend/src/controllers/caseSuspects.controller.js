const pool = require('../config/db.js');

// Get all case-suspect mappings
exports.getAllCaseSuspects = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        cs.CaseID,
        cs.SuspectID,
        s.Name AS SuspectName,
        s.Gender AS SuspectGender,
        s.Age AS SuspectAge,
        s.Status AS SuspectStatus
      FROM casesuspect cs
      JOIN suspect s ON cs.SuspectID = s.SuspectID
      ORDER BY cs.CaseID ASC, s.Name ASC;
    `);
    res.status(200).json(rows);
  } catch (err) {
    console.error('Error fetching case-suspect mappings:', err.message);
    res.status(500).json({ error: 'Database error' });
  }
};

// Get suspects for a specific case
exports.getSuspectsByCaseId = async (req, res) => {
  try {
    const { caseId } = req.params;
    const [rows] = await pool.query(`
      SELECT 
        s.SuspectID, 
        s.Name, 
        s.Gender, 
        s.Age, 
        s.Status
      FROM casesuspect cs
      JOIN suspect s ON cs.SuspectID = s.SuspectID
      WHERE cs.CaseID = ?;
    `, [caseId]);

    res.status(200).json(rows);
  } catch (err) {
    console.error('Error fetching suspects for case:', err.message);
    res.status(500).json({ error: 'Database error' });
  }
};

// Assign a suspect to a case
exports.assignSuspectToCase = async (req, res) => {
  try {
    const { CaseID, SuspectID } = req.body;

    if (!CaseID || !SuspectID) {
      return res.status(400).json({ message: 'CaseID and SuspectID are required' });
    }

    // Prevent duplicate mapping
    const [existing] = await pool.query(
      'SELECT * FROM casesuspect WHERE CaseID = ? AND SuspectID = ?',
      [CaseID, SuspectID]
    );
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Suspect already assigned to this case' });
    }

    await pool.query(
      'INSERT INTO casesuspect (`CaseID`, `SuspectID`) VALUES (?, ?)',
      [CaseID, SuspectID]
    );

    res.status(201).json({ message: 'Suspect assigned to case successfully' });
  } catch (err) {
    console.error('Error assigning suspect to case:', err.message);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};

// Remove a suspect from a case
exports.removeSuspectFromCase = async (req, res) => {
  try {
    const CaseID = req.params.caseId || req.body.CaseID;
    const SuspectID = req.params.suspectId || req.body.SuspectID;

    if (!CaseID || !SuspectID) {
      return res.status(400).json({ message: 'CaseID and SuspectID are required' });
    }

    const [result] = await pool.query(
      'DELETE FROM casesuspect WHERE CaseID = ? AND SuspectID = ?',
      [CaseID, SuspectID]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Mapping not found' });

    res.status(200).json({ message: 'Suspect removed from case successfully' });
  } catch (err) {
    console.error('Error removing suspect from case:', err.message);
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};
