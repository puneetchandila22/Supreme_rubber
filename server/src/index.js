const path = require('path');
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
