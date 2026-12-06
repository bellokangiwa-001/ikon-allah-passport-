const express = require('express');
const multer = require('multer');

const {
  removeBackground,
} = require('../controllers/removeBgController');
const router = express.Router();
// Store uploaded images temporarily in RAM.
// No customer photograph is saved to disk.
const storage = multer.memoryStorage();

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 15 * 1024 * 1024,
  },
  fileFilter: (req, file, callback) => {
console.log('UPLOADED FILE:', file.originalname);
console.log('UPLOADED MIME TYPE:', file.mimetype);
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];
    if (allowedTypes.includes(file.mimetype)) {
      callback(null, true);
    } else {
      callback(
        new Error('Only JPG, PNG and WEBP images are allowed.')
      );
    }
  },
});

// POST /api/remove-background
router.post(
  '/remove-background',
  upload.single('image'),
  removeBackground
);

module.exports = router;