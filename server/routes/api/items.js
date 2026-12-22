const express = require('express');
const router = express.Router();

const mongoose = require('mongoose');

const { requireLogin } = require('../../auth');
const push = require('../../push/push');

// Item Model
const Item = require('../../models/Item');
const User = require('../../models/User');

// Your own recipe; for admins also the recipes of deleted users.
const mayChange = async (user, item) =>
  item.username === user.username ||
  (user.admin && !(await User.exists({ username: item.username })));

// Sets req.item, or answers 404 / 403.
const changeableItem = [
  requireLogin,
  async (req, res, next) => {
    req.item = await Item.findById(req.params.id);
    if (!req.item) {
      return res.status(404).json({ success: false, error: 'No such recipe' });
    }
    if (!(await mayChange(req.user, req.item))) {
      return res.status(403).json({ success: false, error: 'Not allowed' });
    }
    return next();
  },
];

// @route   GET api/items
// @desc    Get All Items
// @access  Public
router.get('/', async (req, res) => {
  const items = await Item.find().sort({ date: 1 }); // Oldest at the top
  res.json(items);
});

// @route   GET api/items/:id
// @desc    Get one Item
// @access  Public
router.get('/:id', async (req, res) => {
  const item = await Item.findById(req.params.id);
  res.json(item);
});

// @route   POST api/items
// @desc    Create new Item
// @access  Logged in
router.post('/', requireLogin, async (req, res) => {
  const newItem = new Item({
    title: req.body.title,
    ingredients: req.body.ingredients,
    description: req.body.description,
    recipeType: req.body.recipeType,
    username: req.user.username,
    pictures: [],
  });

  const item = await newItem.save();
  console.log('Item added; sending push');
  push.sendPushForEachToRecipe(
    `Ein neues Rezept (id: ${item._id}) wurde von ${item.username} erstellt. `,
    item._id,
  );
  res.json(item);
});

// @route   Patch/Update one item
// @desc    Update an item
// @access  Own recipe, admins: also recipes of deleted users
router.patch('/:id', changeableItem, async (req, res) => {
  const updatedDoc = await Item.findByIdAndUpdate(
    req.params.id,
    {
      title: req.body.title,
      ingredients: req.body.ingredients,
      description: req.body.description,
      recipeType: req.body.recipeType,
    },
    { returnDocument: 'after' },
  );
  res.send(updatedDoc);
});

// @route   DELETE api/items/:id
// @desc    Delete item
// @access  Own recipe, admins: also recipes of deleted users
router.delete('/:id', changeableItem, async (req, res) => {
  await Item.findByIdAndDelete(req.params.id);
  res.status(200).json({ success: true });
});

// @route   PATCH api/items/addimage/:id
// @desc    Add an uploaded picture to any recipe
// @access  Logged in
router.patch('/addimage/:id', requireLogin, async (req, res) => {
  const { imageName } = req.body;
  const exists =
    typeof imageName === 'string' &&
    (await mongoose.connection.db
      .collection('images.files')
      .findOne({ filename: imageName }));
  if (!exists) {
    return res
      .status(400)
      .json({ success: false, error: 'No such image' });
  }

  console.log('Patching addimage/:id');
  const updatedDoc = await Item.findByIdAndUpdate(
    req.params.id,
    { $push: { pictures: imageName } },
    { returnDocument: 'after' },
  );
  res.send(updatedDoc);
});

module.exports = router;
