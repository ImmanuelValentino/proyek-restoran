const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menuController');

// GET Semua Menu (Untuk Pelanggan & Admin)
router.get('/', menuController.getMenus);

// POST Tambah Menu (Untuk Admin)
router.post('/', menuController.createMenu);

// PUT Edit Menu (Untuk Admin) -> butuh ID di URL
router.put('/:id', menuController.updateMenu);

// DELETE Hapus Menu (Untuk Admin) -> butuh ID di URL
router.delete('/:id', menuController.deleteMenu);

module.exports = router;