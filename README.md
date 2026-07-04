# Supreme Rubber Industries — Machine Monitor

Live machine-monitoring dashboard for Supreme Rubber (React + Node/Express + MongoDB).
Currently shows the **Rubber Molding Press** (`RUBBERMOLDING01`) with live telemetry,
history, downtime analysis and all machine values.

## Data source

MongoDB Atlas (`sanmati` database) — **accessed strictly read-only**:

- `machines` — one document per registered machine (id, lastSeenAt, payloadCount, metricsSeen…)
- `telemetries` — time-series collection of IoT payloads (`serverTs`, `deviceTs`, `machineId`, `data.*`)

The API only ever issues `find` / `countDocuments` queries. Mongoose `autoCreate`/`autoIndex`
are disabled so nothing is written or altered on the cluster.

## Structure

```
server/   Express 5 + Mongoose read-only API (port 5000)
client/   Vite + React 19 + Tailwind 4 + Recharts dashboard (port 5173, proxies /api → 5000)
```

## Run

```bash
# terminal 1 — API
cd server
npm install
npm run dev        # http://localhost:5000/api/health

# terminal 2 — dashboard
cd client
npm install
npm run dev        # http://localhost:5173
```

`server/.env` holds `MONGO_URI` (and optional `PORT`, `DB_NAME` — defaults to `sanmati`).

## API

| Endpoint | Purpose |
| --- | --- |
| `GET /api/machines` | All machines + latest telemetry snapshot + live status |
| `GET /api/machines/:machineId` | Machine document + full latest payload (incl. raw PLC registers) |
| `GET /api/machines/:machineId/telemetry?hours=24&limit=2000` | Ascending series for charts |
| `GET /api/machines/:machineId/segments?hours=24` | Derived run/idle/offline timeline, availability %, downtime events |
| `GET /api/machines/:machineId/history?limit=50&skip=0` | Newest-first payload log (paginated) |

## Notes

- **Status logic**: `running` when `data.machineRunning` is true, otherwise `data.status`;
  a machine is shown **offline** when no payload has arrived for 90 s (also derived inside
  the timeline for gaps between payloads).
- **Units**: pressure is displayed as `kg/cm²` and times in seconds — assumption, change in
  `client/src/lib/format.js` (`PRESSURE_UNIT`) if the plant uses different units.
- Authentication is intentionally skipped for now.
- New machines appear on the dashboard automatically once they exist in the `machines` collection.
