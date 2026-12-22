const crypto = require('crypto');

const { sha256 } = require('./auth');
const PasswordReset = require('./models/PasswordReset');

const MAX_AGE = 24 * 60 * 60 * 1000;

const deleteResets = (user) => PasswordReset.deleteMany({ user: user._id });

// Returns a one-time code; older codes of this user stop working.
const createReset = async (user) => {
  await deleteResets(user);
  const code = crypto.randomBytes(16).toString('hex');
  const { expiresAt } = await PasswordReset.create({
    _id: sha256(code),
    user: user._id,
    expiresAt: new Date(Date.now() + MAX_AGE),
  });
  return { code, expiresAt };
};

// Uses the code up and returns the id of its user, or undefined.
const takeReset = async (code) => {
  const reset = await PasswordReset.findOneAndDelete({
    _id: sha256(code),
    expiresAt: { $gt: new Date() },
  });
  return reset?.user;
};

module.exports = { createReset, takeReset, deleteResets };
