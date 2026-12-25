const express = require('express');
const path = require('path');
require('./db/database'); // initialise DB on startup

const app = express();
const todosRouter = require('./routes/todos');

/* ============================================================
   [REVIEW][MAJOR] No Request Body Size Limit
   File: server.js | Concern: Security / DoS Prevention
   ============================================================
   Without a body-size limit an attacker can send a huge JSON
   payload and exhaust server memory.

   FIX:
     app.use(express.json({ limit: '10kb' }));
   ============================================================ */
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

/* ============================================================
   [REVIEW][BLOCKER] CORS – Security Risk
   File: server.js | Concern: Security / API Design
   ============================================================
   `cors()` with no options allows ALL origins (*).
   This is unacceptable for production — any website can call
   this API and read/write user data (CSRF-like risk).

   FIX: Restrict to known origins:
     app.use(cors({
       origin: process.env.ALLOWED_ORIGIN || 'http://localhost:3000',
       methods: ['GET','POST','PUT','DELETE'],
       allowedHeaders: ['Content-Type']
     }));
   ============================================================ */
// CORS headers for local dev
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

/* ============================================================
   [REVIEW][MINOR] Missing Global Error-Handler Middleware
   File: server.js | Concern: Code Quality / Robustness
   ============================================================
   Express best practice requires a 4-argument error-handling
   middleware registered AFTER all routes so unhandled errors
   don't crash the process or leak stack traces.

   FIX – add after all route registrations:
     app.use((err, req, res, next) => {
       console.error(err.stack);
       res.status(500).json({ error: 'Internal server error' });
     });
   ============================================================ */
app.use('/api/todos', todosRouter);

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

/* ============================================================
   [REVIEW][MAJOR] Hardcoded Port – Configuration
   File: server.js | Concern: Code Quality / Deployment
   ============================================================
   Port is hardcoded. In production/CI environments the port
   must be configurable via environment variable.

   FIX:
     const PORT = process.env.PORT || 3000;
     app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
   ============================================================ */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

module.exports = app;
