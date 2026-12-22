const crypto = require('crypto');

const express = require('express');
const router = express.Router();

const { requireAdmin, sha256 } = require('../../auth');

const Invite = require('../../models/Invite');
const User = require('../../models/User');

const MAX_AGE = 7 * 24 * 60 * 60 * 1000;

// @route   GET api/invites/network
// @desc    Who invited whom
// @access  Admin
router.get('/network', requireAdmin, async (req, res) => {
  res.json(await User.find().select('username invited_by admin').sort({ _id: 1 }));
});

// @route   POST api/invites
// @desc    Create an invite code for one new user
// @access  Admin
router.post('/', requireAdmin, async (req, res) => {
  const code = crypto.randomBytes(8).toString('hex');
  const { expiresAt } = await Invite.create({
    _id: sha256(code),
    invited_by: req.user._id,
    expiresAt: new Date(Date.now() + MAX_AGE),
  });
  res.status(201).json({ code, expiresAt });
});

module.exports = router;
