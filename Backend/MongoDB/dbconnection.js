const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

function dBConn() {
  const DB_URL = process.env.MONGO_URI;
  if (!DB_URL) {
    console.error('MONGO_URI is not defined in .env');
    process.exit(1);
  }
  mongoose.connect(DB_URL);
  const db = mongoose.connection;
  db.on('error', console.error.bind(console, 'connection Error'));
  db.once('open', function () {
    console.log('Connection Successful...');
  });
}

dBConn();

module.exports = dBConn;
