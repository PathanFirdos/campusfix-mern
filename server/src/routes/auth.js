// Auth routes: register, login, and get logged-in user
const express = require('express');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { protect } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/register
// Validates name, email format, password min 6 chars.
// Always creates role "student" (ignores role in body).
// Returns 201 with JWT and user (without password), or 409 if email exists.
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Validate: name present, email format, password >= 6 chars
    if (!name || typeof name !== 'string') return res.status(400).json({ errors: [{ field: 'name', message: 'Name is required' }] });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '')) return res.status(400).json({ errors: [{ field: 'email', message: 'Invalid email format' }] });
    if (typeof password !== 'string' || password.length < 6) return res.status(400).json({ errors: [{ field: 'password', message: 'Password must be at least 6 characters' }] });

    // Check existing email
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ error: 'Email already registered' });

    // Create user, always role "student" (never from body)
    const user = new User({ name, email, password, role: 'student' });
    await user.save();

    // JWT (expires in 1 day)
    const token = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

    // Return user without password
    const userObj = user.toObject();
    delete userObj.password;

    res.status(201).json({ user: userObj, token });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
// Checks email + password. Returns same message "Invalid email or password" for wrong email or password.
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
  return res.status(400).json({ error: 'Email and password are required' });
}
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // JWT (expires in 1 day)
    const token = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

    const userObj = user.toObject();
    delete userObj.password;

    res.json({ user: userObj, token });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me — protected; returns logged-in user
router.get('/me', protect, async (req, res, next) => {
  try {
    // req.user holds the decoded token payload { userId, role }
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const userObj = user.toObject();
    delete userObj.password;

    res.json({ user: userObj });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
