const mongoose = require('mongoose');

let connected = false;

/** Opens a mongoose connection. Safe to call multiple times — connects only once. */
const connect = async () => {
  if (connected) return;
  await mongoose.connect(process.env.MONGODB_URI);
  connected = true;
};

module.exports = { connect };
