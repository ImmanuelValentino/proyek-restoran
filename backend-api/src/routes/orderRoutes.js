const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

// Endpoint: POST /api/pesanan (Buat Order) - SUDAH ADA
router.post('/', orderController.createOrder);

// Endpoint: GET /api/pesanan (Lihat Semua Order - Untuk Kasir)
router.get('/', orderController.getOrders);

// Endpoint: PUT /api/pesanan/:id/status (Update Status - Untuk Kasir)
// Contoh penggunaan: PUT /api/pesanan/1/status
router.put('/:id/status', orderController.updateStatus);

module.exports = router;