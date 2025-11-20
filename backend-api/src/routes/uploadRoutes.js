const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/uploadController');
const multer = require('multer');

// Setup Multer (Simpan file di memori sementara/RAM sebelum ke Supabase)
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Endpoint: POST /api/upload
// 'image' adalah nama field form-data yang dikirim frontend
router.post('/', upload.single('image'), uploadController.uploadImage);

module.exports = router;