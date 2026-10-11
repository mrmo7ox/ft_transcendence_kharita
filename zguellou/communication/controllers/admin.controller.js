const pool = require('../db');

async function getAdminCounts(req, res) {
  try {
    const [uniRes, progRes, repRes] = await Promise.all([
      pool.query(`SELECT COUNT(*)::int AS n FROM universities WHERE is_approved = false`),
      pool.query(`SELECT COUNT(*)::int AS n FROM programs WHERE is_approved = false`),
      pool.query(`SELECT COUNT(*)::int AS n FROM reports WHERE status IN ('new','in_progress')`),
    ]);

    res.json({
      universities: uniRes.rows[0].n,
      programs: progRes.rows[0].n,
      reports: repRes.rows[0].n,
    });
  } catch (err) {
    res.status(500).json({ error: 'counts failed' });
  }
}

module.exports = { getAdminCounts };