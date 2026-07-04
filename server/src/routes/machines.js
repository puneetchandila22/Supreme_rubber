const express = require('express');
const { Machine, Telemetry } = require('../db');
const { buildSegments, summarize, liveStatus } = require('../services/telemetry');

const router = express.Router();
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Projection that drops the bulky PLC register map from list/series payloads.
const NO_REGISTERS = { 'data.rawRegisters': 0 };

function clampInt(value, def, min, max) {
  const n = parseInt(value, 10);
  if (Number.isNaN(n)) return def;
  return Math.min(max, Math.max(min, n));
}

async function getMachine(machineId) {
  return Machine.findOne({ machineId }).lean();
}

/** GET /api/machines — all machines with their latest telemetry snapshot. */
router.get('/', wrap(async (_req, res) => {
  const machines = await Machine.find({}).sort({ machineId: 1 }).lean();
  const items = await Promise.all(
    machines.map(async (m) => {
      const latest = await Telemetry.findOne({ machineId: m.machineId }, NO_REGISTERS)
        .sort({ serverTs: -1 })
        .lean();
      const status = liveStatus(m, latest);
      return { ...m, latest, status, online: status !== 'offline' };
    })
  );
  res.json({ count: items.length, machines: items });
}));

/** GET /api/machines/:machineId — machine document + full latest telemetry. */
router.get('/:machineId', wrap(async (req, res) => {
  const machine = await getMachine(req.params.machineId);
  if (!machine) return res.status(404).json({ error: `Machine "${req.params.machineId}" not found` });
  const latest = await Telemetry.findOne({ machineId: machine.machineId })
    .sort({ serverTs: -1 })
    .lean();
  const status = liveStatus(machine, latest);
  res.json({ machine, latest, status, online: status !== 'offline' });
}));

/** GET /api/machines/:machineId/telemetry?hours=24&limit=2000 — ascending series for charts. */
router.get('/:machineId/telemetry', wrap(async (req, res) => {
  const machine = await getMachine(req.params.machineId);
  if (!machine) return res.status(404).json({ error: `Machine "${req.params.machineId}" not found` });
  const hours = clampInt(req.query.hours, 24, 1, 24 * 14);
  const limit = clampInt(req.query.limit, 2000, 10, 10000);
  const since = new Date(Date.now() - hours * 3600 * 1000);
  const rows = await Telemetry.find(
    { machineId: machine.machineId, serverTs: { $gte: since } },
    NO_REGISTERS
  )
    .sort({ serverTs: -1 })
    .limit(limit)
    .lean();
  rows.reverse();
  res.json({ count: rows.length, hours, rows });
}));

/** GET /api/machines/:machineId/segments?hours=24 — run/idle/offline timeline + downtime stats. */
router.get('/:machineId/segments', wrap(async (req, res) => {
  const machine = await getMachine(req.params.machineId);
  if (!machine) return res.status(404).json({ error: `Machine "${req.params.machineId}" not found` });
  const hours = clampInt(req.query.hours, 24, 1, 24 * 14);
  const since = new Date(Date.now() - hours * 3600 * 1000);
  const rows = await Telemetry.find(
    { machineId: machine.machineId, serverTs: { $gte: since } },
    { serverTs: 1, 'data.status': 1, 'data.machineRunning': 1 }
  )
    .sort({ serverTs: 1 })
    .limit(50000)
    .lean();
  const segments = buildSegments(rows, machine);
  res.json({ hours, sampleCount: rows.length, ...summarize(segments), segments });
}));

/** GET /api/machines/:machineId/history?limit=50&skip=0 — newest-first payload log. */
router.get('/:machineId/history', wrap(async (req, res) => {
  const machine = await getMachine(req.params.machineId);
  if (!machine) return res.status(404).json({ error: `Machine "${req.params.machineId}" not found` });
  const limit = clampInt(req.query.limit, 50, 1, 500);
  const skip = clampInt(req.query.skip, 0, 0, 1_000_000);
  const [rows, total] = await Promise.all([
    Telemetry.find({ machineId: machine.machineId }, NO_REGISTERS)
      .sort({ serverTs: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Telemetry.countDocuments({ machineId: machine.machineId }),
  ]);
  res.json({ total, skip, limit, rows });
}));

module.exports = router;
