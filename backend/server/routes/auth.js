const express = require('express');
const jwt = require('jsonwebtoken');
const Admin = require('../../../database/models/Admin');
const requireAdmin = require('../middleware/auth');
const router = express.Router();

router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' });
    const admin = await Admin.findOne({ email }).select('+password');
    if (!admin || !(await admin.comparePassword(password))) return res.status(401).json({ message: 'Invalid email or password.' });
    const token = jwt.sign({ sub: admin.id, role: admin.role, name: admin.name }, process.env.JWT_SECRET, { expiresIn: '8h' });
    res.cookie('psp_admin_token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict', maxAge: 8 * 60 * 60 * 1000 });
    res.json({ message: 'Login successful.', admin: { name: admin.name, email: admin.email } });
  } catch (error) { next(error); }
});
router.get('/me', requireAdmin, (req, res) => res.json({ admin: { name: req.admin.name, email: req.admin.email } }));
router.post('/logout', (req, res) => { res.clearCookie('psp_admin_token', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict' }); res.json({ message: 'Logged out.' }); });
module.exports = router;
