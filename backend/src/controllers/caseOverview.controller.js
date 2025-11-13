const pool = require('../config/db.js');

exports.getCaseOverview = async (req, res) => {
  try {
    // 🟩 Get all cases with joined officer + crime info
    const [cases] = await pool.query(`
      SELECT 
        c.CaseID,
        c.OfficerID,
        c.CrimeID,
        c.Status,
        c.Verdict,
        o.Name AS Officer,
        o.\`Rank\` AS OfficerRank,
        cr.Type AS CrimeType,
        cr.Location AS CrimeLocation
      FROM casetable c
      LEFT JOIN Officer o ON c.OfficerID = o.OfficerID
      LEFT JOIN crime cr ON c.CrimeID = cr.CrimeID
      ORDER BY c.CaseID;
    `);

    // 🟩 If no cases, return empty array early
    if (!cases.length) {
      return res.json([]);
    }

    // 🟩 Get victims for all cases
    const [victims] = await pool.query(`
      SELECT cv.CaseID, v.Name AS VictimName
      FROM casevictim cv
      LEFT JOIN victim v ON cv.VictimID = v.VictimID;
    `);

    // 🟩 Get suspects for all cases
    const [suspects] = await pool.query(`
      SELECT cs.CaseID, s.Name AS SuspectName
      FROM casesuspect cs
      LEFT JOIN suspect s ON cs.SuspectID = s.SuspectID;
    `);

    // 🟩 Map everything neatly
    const overview = cases.map(c => ({
      CaseID: c.CaseID,
      OfficerID: c.OfficerID,
      CrimeID: c.CrimeID,
      Status: c.Status || 'Unknown',
      Verdict: c.Verdict || 'Pending',
      Officer: c.Officer || 'Not Assigned',
      OfficerRank: c.OfficerRank || '-',
      CrimeType: c.CrimeType || 'Not Linked',
      CrimeLocation: c.CrimeLocation || '-',
      Victims: victims.filter(v => v.CaseID === c.CaseID).map(v => v.VictimName),
      Suspects: suspects.filter(s => s.CaseID === c.CaseID).map(s => s.SuspectName),
    }));

    res.json(overview);
  } catch (err) {
    console.error('❌ Error fetching case overview:', err);
    res.status(500).json({ error: 'Database error' });
  }
};
