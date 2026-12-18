// One-time script: creates an admin user (register API cannot create admins)
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');

async function seed() {
  connectDB();
  await mongoose.connection.asPromise();
  const email = 'admin@campusfix.com';
  const existing = await User.findOne({ email });
  if (existing) {
    console.log('Admin already exists:', email);
  } else {
    await User.create({ name: 'Admin', email, password: process.env.ADMIN_PASSWORD || 'Admin@123', role: 'admin' });
    console.log('Admin created:', email);
  }
  await mongoose.disconnect();
}

seed().catch((err) => { console.error(err.message); process.exit(1); });
