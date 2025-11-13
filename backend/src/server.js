require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 4000;

// ✅ Connect to MySQL
const pool = require('./config/db.js');

// ✅ Middleware setup
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ Diagnostic Route Loader
function safeImportRoute(path, name) {
  try {
    const route = require(path);
    if (typeof route !== 'function' && typeof route.use !== 'function') {
      console.error(`❌ ${name} route file is invalid. It must export an Express router.`);
      process.exit(1);
    }
    console.log(`✅ ${name} routes loaded`);
    return route;
  } catch (err) {
    console.error(`❌ Failed to import ${name} routes:`, err.message);
    process.exit(1);
  }
}

// ✅ Import all route modules safely
const crimeRoutes = safeImportRoute('./routes/crimes.routes.js', 'Crime');
const officersRoutes = safeImportRoute('./routes/officers.routes.js', 'Officer');
const victimsRoutes = safeImportRoute('./routes/victims.routes.js', 'Victim');
const suspectsRoutes = safeImportRoute('./routes/suspects.routes.js', 'Suspect');
const casesRoutes = safeImportRoute('./routes/cases.routes.js', 'Case');
const caseSuspectsRoutes = safeImportRoute('./routes/caseSuspects.routes.js', 'Case-Suspects');
const caseVictimsRoutes = safeImportRoute('./routes/caseVictims.routes.js', 'Case-Victims');
const caseOverviewRoutes = safeImportRoute('./routes/caseOverview.routes.js', 'Case-Overview');
const authRoutes = safeImportRoute('./routes/auth.routes.js', 'Auth');

// ✅ Mount all routes
app.use('/api/crimes', crimeRoutes);
app.use('/api/officers', officersRoutes);
app.use('/api/victims', victimsRoutes);
app.use('/api/suspects', suspectsRoutes);
app.use('/api/cases', casesRoutes);
app.use('/api/case-suspects', caseSuspectsRoutes);
app.use('/api/case-victims', caseVictimsRoutes);
app.use('/api/case-overview', caseOverviewRoutes);
app.use('/api/auth', authRoutes);

// ✅ Base route (for health check)
app.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT NOW() AS server_time');
    res.status(200).json({
      message: 'Inquiro API is running and connected to MySQL successfully.',
      server_time: rows[0].server_time,
      version: '2.0 - All authorization fixes applied',
      endpoints: [
        '/api/crimes',
        '/api/officers',
        '/api/victims',
        '/api/suspects',
        '/api/cases',
        '/api/case-overview',
      ],
    });
  } catch (err) {
    console.error('Database connection check failed:', err.message);
    res.status(500).json({ error: 'Database not reachable' });
  }
});

// ✅ Test endpoint to verify authentication works
app.get('/api/test-auth', require('./controllers/auth.controller.js').authenticate, (req, res) => {
  res.json({ 
    message: 'Authentication working!', 
    user: req.user,
    note: 'If you see this, authentication is working correctly for all CRUD operations'
  });
});

// ✅ Fallback for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found', path: req.originalUrl });
});

// ✅ Global error handler
app.use((err, req, res, next) => {
  console.error('❌ Unhandled server error:', err.stack || err.message);
  res.status(500).json({ error: 'Internal server error' });
});

// ✅ Start server
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
