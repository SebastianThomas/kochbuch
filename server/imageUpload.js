const multer = require('multer');

const MAX_MB = 15;

// Recognized by content: the name and type sent by the browser prove nothing.
// SVG is left out on purpose, it can carry scripts.
const IMAGE_TYPES = [
  { type: 'image/jpeg', ext: '.jpg', magic: /^\xff\xd8\xff/ },
  { type: 'image/png', ext: '.png', magic: /^\x89PNG\r\n\x1a\n/ },
  { type: 'image/gif', ext: '.gif', magic: /^GIF8[79]a/ },
  { type: 'image/webp', ext: '.webp', magic: /^RIFF[^]{4}WEBP/ },
  { type: 'image/avif', ext: '.avif', magic: /^[^]{4}ftypavi[fs]/ },
];

const detectImage = (buffer) => {
  const head = buffer.toString('latin1', 0, 12);
  return IMAGE_TYPES.find(({ magic }) => magic.test(head));
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_MB * 1024 * 1024, files: 1 },
}).single('file');

// Accepts one image in the field `file`. `allowed` narrows the types further.
// Sets req.file.mimetype and req.file.ext from the content.
const imageUpload = (allowed = IMAGE_TYPES.map(({ type }) => type)) =>
  (req, res, next) =>
    upload(req, res, (err) => {
      if (err?.code === 'LIMIT_FILE_SIZE') {
        return res
          .status(413)
          .json({ error: `File is too large (max. ${MAX_MB} MB)` });
      }
      if (err || !req.file) {
        return res.status(400).json({ error: 'No valid upload' });
      }

      const image = detectImage(req.file.buffer);
      if (!image || !allowed.includes(image.type)) {
        return res.status(415).json({ error: 'File type is not allowed' });
      }

      req.file.mimetype = image.type;
      req.file.ext = image.ext;
      return next();
    });

module.exports = imageUpload;
