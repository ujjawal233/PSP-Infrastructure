require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('../../database/models/Admin');
(async () => {
  try {
    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD || !process.env.ADMIN_NAME) throw new Error('Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in .env first.');
    if (process.env.ADMIN_PASSWORD.length < 12) throw new Error('Admin password must be at least 12 characters.');
    await mongoose.connect(process.env.MONGODB_URI);
    const email = process.env.ADMIN_EMAIL.toLowerCase().trim();
    const existing = await Admin.findOne({ email });
    if (existing) throw new Error(`An admin with ${email} already exists. No duplicate account was created.`);
    await Admin.create({ name: process.env.ADMIN_NAME, email, password: process.env.ADMIN_PASSWORD });
    console.log(`Admin account created: ${email}`);
  } catch (error) { console.error(error.message); process.exitCode = 1; }
  finally { await mongoose.disconnect(); }
})();
