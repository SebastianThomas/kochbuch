const express = require('express');
const router = express.Router();

const mongoose = require('mongoose');

const push = require('../../push/push');

// Item Model
const Item = require('../../models/Item');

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
// @access  Public
router.post('/', async (req, res) => {
  const newItem = new Item({
    title: req.body.title,
    ingredients: req.body.ingredients,
    description: req.body.description,
    recipeType: req.body.recipeType,
    username: req.body.username,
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
// @access  Public
router.patch('/:id', async (req, res) => {
  const oldItem = await Item.findById(req.params.id);

  if (req.body.username !== oldItem.username) {
    return res.status(405).json({ success: false, error: 'Not allowed' });
  }

  const updatedDoc = await Item.findByIdAndUpdate(
    req.params.id,
    {
      title: req.body.title,
      ingredients: req.body.ingredients,
      description: req.body.description,
      recipeType: req.body.recipeType,
      username: req.body.username,
      pictures: oldItem.pictures,
    },
    { returnDocument: 'after' },
  );
  res.send(updatedDoc);
});

// @route   DELETE api/items/:id
// @desc    Delete item
// @access  Public
router.delete('/:id', async (req, res) => {
  try {
    const oldItem = await Item.findById(req.params.id);
    if (req.body.username !== oldItem.username) {
      return res.status(405).json({ success: false, error: 'Not allowed' });
    }

    await Item.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true });
  } catch (err) {
    console.log(`ERROR: \n${err}\n`);
    res.status(500).json({ success: false, error: err });
  }
});

router.patch('/addimage/:id', async (req, res) => {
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
  const oldItem = await Item.findById(req.params.id);
  const pictures = (oldItem.pictures || []).concat(imageName);

  const updatedDoc = await Item.findByIdAndUpdate(
    req.params.id,
    { pictures },
    { returnDocument: 'after' },
  );
  res.send(updatedDoc);
});

module.exports = router;
