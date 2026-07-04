const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

const express = require('express');
const cors = require('cors');
const { connectDb } = require('./db');
const machinesRouter = require('./routes/machines');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'supreme-rubber-api', ts: new Date().toISOString() });
});

app.use('/api/machines', machinesRouter);

// Serve the built React client when it exists (single-service deployment on Render)
const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  // SPA fallback: any non-API GET renders index.html so client routes survive refresh
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error('[api] error:', err.message);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

const port = process.env.PORT || 5000;
connectDb()
  .then(() => {
    app.listen(port, () => console.log(`[api] listening on http://localhost:${port}`));
  })
  .catch((err) => {
    console.error('[api] failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
