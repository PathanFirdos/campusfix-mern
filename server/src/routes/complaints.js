// Complaint routes: create, list, update status
const express = require('express');
const mongoose = require('mongoose');
const Complaint = require('../models/Complaint');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();
const { CATEGORIES, STATUSES } = Complaint;

// POST /api/complaints - logged-in user creates a complaint
router.post('/', protect, async (req, res, next) => {
  try {
    const { title, description, category, location } = req.body;
    const errors = [];
    if (typeof title !== 'string' || !title.trim()) errors.push({ field: 'title', message: 'Title is required' });
    if (typeof description !== 'string' || !description.trim()) errors.push({ field: 'description', message: 'Description is required' });
    if (!CATEGORIES.includes(category)) errors.push({ field: 'category', message: 'Invalid category' });
    if (typeof location !== 'string' || !location.trim()) errors.push({ field: 'location', message: 'Location is required' });
    if (typeof title === 'string' && title.trim().length > 100) errors.push({ field: 'title', message: 'Title must be at most 100 characters' });
    if (typeof description === 'string' && description.trim().length > 1000) errors.push({ field: 'description', message: 'Description must be at most 1000 characters' });
    if (typeof location === 'string' && location.trim().length > 100) errors.push({ field: 'location', message: 'Location must be at most 100 characters' });
    if (errors.length) return res.status(400).json({ errors });

    const complaint = await Complaint.create({ title, description, category, location, createdBy: req.user.userId });
    res.status(201).json({ complaint });
  } catch (err) {
    next(err);
  }
});

// GET /api/complaints - admin sees all, student sees only own. Optional ?status=Open
router.get('/', protect, async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role !== 'admin') filter.createdBy = req.user.userId;
    if (req.query.status !== undefined) {
      if (!STATUSES.includes(req.query.status)) return res.status(400).json({ error: 'Invalid status filter' });
      filter.status = req.query.status;
    }
    const complaints = await Complaint.find(filter).sort({ createdAt: -1 }).populate('createdBy', 'name email');
    res.json({ complaints });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/complaints/:id/status - admin only
router.patch('/:id/status', protect, adminOnly, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid complaint id' });
    if (!STATUSES.includes(req.body.status)) return res.status(400).json({ error: 'Invalid status' });
    const complaint = await Complaint.findByIdAndUpdate(req.params.id, { status: req.body.status }, { returnDocument: 'after' });
    if (!complaint) return res.status(404).json({ error: 'Complaint not found' });
    res.json({ complaint });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

