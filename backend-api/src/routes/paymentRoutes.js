const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

// Endpoint yang akan ditembak oleh Midtrans
router.post('/notification', paymentController.handleWebhook);

module.exports = router;