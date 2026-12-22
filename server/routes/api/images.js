const crypto = require('crypto');

const express = require('express');
const router = express.Router();

const mongoose = require('mongoose');

const { requireLogin } = require('../../auth');
const imageUpload = require('../../imageUpload');
const push = require('../../push/push');

const BUCKET_NAME = 'images';
const bucket = () =>
  new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: BUCKET_NAME,
  });

// Files stored before MongoDB driver 7 have a top-level contentType instead.
const contentTypeOf = (file) =>
  file.metadata?.contentType || file.contentType || '';

const streamToBucket = (file) =>
  new Promise((resolve, reject) => {
    const filename = crypto.randomBytes(16).toString('hex') + file.ext;
    const uploadStream = bucket().openUploadStream(filename, {
      metadata: { contentType: file.mimetype },
    });
    uploadStream.on('error', reject);
    uploadStream.on('finish', () => resolve({ filename }));
    uploadStream.end(file.buffer);
  });

// @route   GET api/images
// @desc    Get All Images
// @access  Public
router.get('/', async (req, res) => {
  const files = await bucket().find().toArray();
  res.status(200).send(files);
});

// @route   GET api/images/image/:id
// @desc    Get one Image
// @access  Public
router.get('/image/:id', async (req, res) => {
  let objectId;
  try {
    objectId = new mongoose.Types.ObjectId(req.params.id);
  } catch (err) {
    return res.status(400).json({ error: 'Invalid id' });
  }

  const [file] = await bucket().find({ _id: objectId }).toArray();
  if (!file) {
    return res.status(404).json({ error: 'File not found' });
  }
  if (!/image|img/.test(contentTypeOf(file))) {
    return res.status(400).json({ error: 'File is not an image!' });
  }

  res.set('Content-Type', contentTypeOf(file));
  res.set('X-Content-Type-Options', 'nosniff');
  bucket()
    .openDownloadStream(objectId)
    .on('error', () => res.status(500).end())
    .pipe(res);
});

// @route   GET api/images/image/name/:filename
// @desc    Get one Image
// @access  Public
router.get('/image/name/:filename', async (req, res) => {
  const [file] = await bucket().find({ filename: req.params.filename }).toArray();
  if (!file) {
    return res.status(404).json({ error: 'File not found' });
  }
  if (!/image|img/.test(contentTypeOf(file))) {
    return res.status(400).json({ error: 'File is not an image!' });
  }

  res.set('Content-Type', contentTypeOf(file));
  res.set('X-Content-Type-Options', 'nosniff');
  bucket()
    .openDownloadStreamByName(req.params.filename)
    .on('error', () => res.status(500).end())
    .pipe(res);
});

router.post('/', requireLogin, imageUpload(), async (req, res) => {
  const file = await streamToBucket(req.file);
  push.sendPushForEachToImage(
    `Ein neues Bild (Name: ${file.filename}) wurde hochgeladen. `,
    file.filename,
  );
  res.json({ file });
});

module.exports = router;
