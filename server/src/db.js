const mongoose = require('mongoose');

// This API is strictly READ-ONLY against live production data.
// Never let mongoose create collections or indexes on the cluster.
mongoose.set('autoCreate', false);
mongoose.set('autoIndex', false);

const DB_NAME = process.env.DB_NAME || 'sanmati';

const machineSchema = new mongoose.Schema({}, { strict: false, collection: 'machines' });
// "telemetries" is a MongoDB time-series collection — accessed for reads only.
const telemetrySchema = new mongoose.Schema({}, { strict: false, collection: 'telemetries' });

const Machine = mongoose.model('Machine', machineSchema);
const Telemetry = mongoose.model('Telemetry', telemetrySchema);

async function connectDb() {
  await mongoose.connect(process.env.MONGO_URI, { dbName: DB_NAME });
  console.log(`[db] connected to database "${mongoose.connection.name}" (read-only usage)`);
}

module.exports = { connectDb, Machine, Telemetry };
