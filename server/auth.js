const crypto = require('crypto');

const Session = require('./models/Session');
const User = require('./models/User');

const COOKIE = 'kochbuch_session';
const MAX_AGE = 30 * 24 * 60 * 60 * 1000;

const cookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
  path: '/api',
};

const sha256 = (text) => crypto.createHash('sha256').update(text).digest('hex');

const readToken = (req) =>
  req.headers.cookie?.match(/(?:^|;\s*)kochbuch_session=([\w-]+)/)?.[1];

const startSession = async (res, user) => {
  const token = crypto.randomBytes(32).toString('base64url');
  await Session.create({
    _id: sha256(token),
    user: user._id,
    expiresAt: new Date(Date.now() + MAX_AGE),
  });
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: MAX_AGE });
};

const endSession = async (req, res) => {
  const token = readToken(req);
  if (token) await Session.findByIdAndDelete(sha256(token));
  res.clearCookie(COOKIE, cookieOptions);
};

const endAllSessions = (user) => Session.deleteMany({ user: user._id });

// Sets req.user, or answers 401.
const requireLogin = async (req, res, next) => {
  const token = readToken(req);
  const session =
    token &&
    (await Session.findOne({
      _id: sha256(token),
      expiresAt: { $gt: new Date() },
    }));
  const user = session && (await User.findById(session.user));
  if (!user) {
    return res.status(401).json({ success: false, error: 'Login required' });
  }

  req.user = user;
  return next();
};

const requireAdmin = [
  requireLogin,
  (req, res, next) =>
    req.user.admin
      ? next()
      : res.status(403).json({ success: false, error: 'Not allowed' }),
];

module.exports = {
  sha256,
  startSession,
  endSession,
  endAllSessions,
  requireLogin,
  requireAdmin,
};
