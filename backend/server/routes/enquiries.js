const express = require('express');
const Enquiry = require('../../../database/models/Enquiry');
const requireAdmin = require('../middleware/auth');
const router = express.Router();

// Public enquiry submission
router.post('/', async (req, res, next) => {
  try {
    const { name, email, phone = '', service = '', message } = req.body;
    if (!name?.trim() || !email?.trim() || !message?.trim()) return res.status(400).json({ message: 'Name, email and project details are required.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: 'Please enter a valid email address.' });
    const enquiry = await Enquiry.create({ name, email, phone, service, message });
    res.status(201).json({ message: 'Thank you. Your enquiry has been submitted successfully.', id: enquiry.id });
  } catch (error) { next(error); }
});

// Admin-only enquiry management
router.get('/', requireAdmin, async (req, res, next) => {
  try {
    const { status, q = '', page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status && ['New', 'In Progress', 'Completed', 'Closed'].includes(status)) filter.status = status;
    if (q.trim()) filter.$or = ['name', 'email', 'phone', 'message'].map(key => ({ [key]: { $regex: q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }));
    const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
    const currentPage = Math.max(Number(page) || 1, 1);
    const [items, total] = await Promise.all([
      Enquiry.find(filter).sort({ createdAt: -1 }).skip((currentPage - 1) * safeLimit).limit(safeLimit),
      Enquiry.countDocuments(filter)
    ]);
    res.json({ items, total, page: currentPage, pages: Math.ceil(total / safeLimit) });
  } catch (error) { next(error); }
});
router.patch('/:id', requireAdmin, async (req, res, next) => {
  try {
    const allowed = {};
    if (req.body.status !== undefined) {
      if (!['New', 'In Progress', 'Completed', 'Closed'].includes(req.body.status)) return res.status(400).json({ message: 'Invalid enquiry status.' });
      allowed.status = req.body.status;
    }
    if (req.body.adminNote !== undefined) allowed.adminNote = String(req.body.adminNote).slice(0, 2000);
    const item = await Enquiry.findByIdAndUpdate(req.params.id, allowed, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: 'Enquiry not found.' });
    res.json({ message: 'Enquiry updated.', item });
  } catch (error) { next(error); }
});
router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const item = await Enquiry.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Enquiry not found.' });
    res.json({ message: 'Enquiry deleted.' });
  } catch (error) { next(error); }
});
router.get('/stats/summary', requireAdmin, async (req, res, next) => {
  try {
    const [total, fresh, progress, completed] = await Promise.all([
      Enquiry.countDocuments(), Enquiry.countDocuments({ status: 'New' }),
      Enquiry.countDocuments({ status: 'In Progress' }), Enquiry.countDocuments({ status: 'Completed' })
    ]);
    res.json({ total, fresh, progress, completed });
  } catch (error) { next(error); }
});
module.exports = router;
