const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');

const {
  sha256,
  startSession,
  endSession,
  endAllSessions,
  requireLogin,
  requireAdmin,
} = require('../../auth');
const { createReset, takeReset, deleteResets } = require('../../passwordReset');
const push = require('../../push/push');
const rateLimit = require('../../rateLimit');

const Invite = require('../../models/Invite');
const Item = require('../../models/Item');

// User Model
const User = require('../../models/User');

const PUBLIC_FIELDS = 'username description';

const loginLimit = rateLimit(10, 15 * 60 * 1000);

const hashPassword = (password) => bcrypt.hash(password, 10);

// The two password fields, for registering and for changing the password.
const newPassword = [
  body('password1').isString().notEmpty().withMessage('Password1 is required!'),
  body('password2')
    .custom((value, { req }) => value === req.body.password1)
    .withMessage('Passwords do not match!'),
];

const validate = (req, res, next) => {
  // Messages only: the full errors carry the typed password, also into the log.
  const errors = validationResult(req)
    .formatWith(({ msg }) => msg)
    .array({ onlyFirstError: true });
  if (errors.length) {
    console.log(errors);
    return res.status(400).json({ success: false, errors });
  }
  return next();
};

// For routes with a user id in the path: only your own.
const ownAccount = [
  requireLogin,
  (req, res, next) =>
    req.params.id === req.user.id
      ? next()
      : res.status(403).json({ success: false, error: 'Not allowed' }),
];

const updateUser = (user, patch) =>
  User.findByIdAndUpdate(user._id, patch, { returnDocument: 'after' });

// Sets the password and ends every session and reset link of the user.
const setPassword = async (id, password) => {
  const user = await User.findByIdAndUpdate(
    id,
    { password: await hashPassword(password) },
    { returnDocument: 'after' },
  );
  if (user) {
    await endAllSessions(user);
    await deleteResets(user);
  }
  return user;
};

// @route   GET api/users
// @desc    Get All Users, without private data
// @access  Public
router.get('/', async (req, res) => {
  const users = await User.find().select(PUBLIC_FIELDS).sort({ _id: 1 }); // Oldest at the top
  res.json(users);
});

// @route   GET api/users/me
// @desc    Get the logged-in User
// @access  Logged in
router.get('/me', requireLogin, (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json(req.user);
});

// @route   GET api/users/:id
// @desc    Get one User, without private data
// @access  Public
router.get('/:id', async (req, res) => {
  const user = await User.findById(req.params.id).select(PUBLIC_FIELDS);
  res.json(user);
});

// @route   POST api/users/login
// @desc    Check username/password, start a session and return the user
// @access  Public
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (typeof username !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Username and password required' });
  }

  const user = await User.findOne({ username });
  if (user && !loginLimit.take(user.id)) {
    console.log(`Login for ${user.username} blocked, too many tries`);
    return res.status(429).json({ message: 'Too many tries' });
  }
  if (!user || !(await bcrypt.compare(password, user.password))) {
    console.log('Login try failed');
    return res.status(401).json({ message: 'No user found' });
  }

  loginLimit.reset(user.id);
  await startSession(res, user);
  console.log(`Login of ${user.username} successful`);
  return res.status(200).json(user);
});

// @route   POST api/users/logout
// @desc    End the session
// @access  Public
router.post('/logout', async (req, res) => {
  await endSession(req, res);
  res.status(200).json({ success: true });
});

// @route   POST api/users
// @desc    Create new User
// @access  With an invite code
router.post(
  '/',
  body('username')
    .isString()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Username is required (max. 50 characters)!'),
  body('description').optional().isString().withMessage('Invalid description'),
  body('inviteCode').isString().withMessage('Invite code is required!'),
  newPassword,
  validate,
  async (req, res) => {
    const { username, password1, description, inviteCode } = req.body;

    // Recipes of a deleted user stay: their name must not get a new owner.
    if ((await User.exists({ username })) || (await Item.exists({ username }))) {
      return res.status(409).json({
        success: false,
        errors: [`There is already a user with the username ${username}; please try an other one!`],
      });
    }

    // Deleting it here means a code works only once, even for parallel tries.
    const invite = await Invite.findOneAndDelete({
      _id: sha256(inviteCode.trim().toLowerCase()),
      expiresAt: { $gt: new Date() },
    });
    if (!invite) {
      return res.status(403).json({ success: false, errors: ['Wrong invite code'] });
    }

    const user = await User.create({
      username,
      password: await hashPassword(password1),
      description,
      favorites: [],
      invited_by: invite.invited_by,
    });
    push.sendPushForEachToUser(
      `Der Benutzer ${user.username} hat sich registriert! Herzlich Willkommen!`,
      user.username,
    );
    return res.status(201).json(user);
  },
);

// @route   PATCH api/users/:id/password
// @desc    Change the password and log out every other device
// @access  Own account
router.patch('/:id/password', ownAccount, newPassword, validate, async (req, res) => {
  const user = await setPassword(req.user._id, req.body.password1);
  await startSession(res, user);
  res.status(200).json(user);
});

// @route   POST api/users/:id/reset
// @desc    Create a one-time code to set a new password
// @access  Admin
router.post('/:id/reset', requireAdmin, async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, error: 'No such user' });
  }
  return res.status(201).json(await createReset(user));
});

// @route   POST api/users/reset
// @desc    Set a new password and log in
// @access  With a reset code
router.post(
  '/reset',
  body('code').isString().withMessage('Code is required!'),
  newPassword,
  validate,
  async (req, res) => {
    const id = await takeReset(req.body.code);
    const user = id && (await setPassword(id, req.body.password1));
    if (!user) {
      return res.status(403).json({ success: false, errors: ['Wrong reset code'] });
    }

    loginLimit.reset(user.id);
    await startSession(res, user);
    return res.status(200).json(user);
  },
);

// @route   PATCH api/users/:id/description
// @desc    Change the description
// @access  Own account
router.patch(
  '/:id/description',
  ownAccount,
  body('description').isString().withMessage('Invalid description'),
  validate,
  async (req, res) => {
    const { description } = req.body;
    res.status(200).json(await updateUser(req.user, { description }));
  },
);

const recipeId = body('recipeId').isString().bail().isMongoId().withMessage('Invalid recipe');

// @route   PATCH api/users/favorite/:id
// @desc    Add a recipe to the favorites
// @access  Own account
router.patch('/favorite/:id', ownAccount, recipeId, validate, async (req, res) => {
  const user = await updateUser(req.user, {
    $addToSet: { favorites: req.body.recipeId },
  });
  res.status(200).json({ success: true, user });
});

// @route   PATCH api/users/removeFavorite/:id
// @desc    Remove a recipe from the favorites
// @access  Own account
router.patch('/removeFavorite/:id', ownAccount, recipeId, validate, async (req, res) => {
  const user = await updateUser(req.user, {
    $pull: { favorites: req.body.recipeId },
  });
  res.status(200).json({ success: true, user });
});

// @route   DELETE api/users/:id
// @desc    Delete user; the recipes stay
// @access  Own account, admins: everyone but admins
router.delete('/:id', requireLogin, async (req, res) => {
  const isOwn = req.params.id === req.user.id;
  if (!isOwn && !req.user.admin) {
    return res.status(403).json({ success: false, error: 'Not allowed' });
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, error: 'No such user' });
  }
  if (user.admin) {
    return res.status(403).json({ success: false, error: 'Admins cannot be deleted' });
  }

  // Keeps the network connected.
  await User.updateMany(
    { invited_by: user._id },
    { invited_by: user.invited_by },
  );
  await User.findByIdAndDelete(user._id);
  await endAllSessions(user);
  await deleteResets(user);
  await Invite.deleteMany({ invited_by: user._id });
  if (isOwn) await endSession(req, res);
  console.log(`User ${user.username} deleted by ${req.user.username}`);
  return res.status(200).json({ success: true });
});

module.exports = router;
