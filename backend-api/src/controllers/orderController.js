const orderService = require('../services/orderService');

const createOrder = async (req, res) => {
    try {
        // Data dikirim lewat 'body' (karena ini POST request)
        const orderData = req.body;

        // Validasi sederhana
        if (!orderData.meja_id || !orderData.items || orderData.items.length === 0) {
            return res.status(400).json({ message: 'Data pesanan tidak lengkap' });
        }

        // Panggil service
        const result = await orderService.createOrder(orderData);
        req.io.emit('new_order', result);
        console.log("📢 Notifikasi Realtime dikirim!");

        // Kirim respon sukses (201 = Created)
        res.status(201).json(result);

    } catch (error) {
        res.status(500).json({ message: 'Gagal membuat pesanan', error: error.message });
    }
};
const getOrders = async (req, res) => {
    try {
        const orders = await orderService.getAllOrders();
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Gagal mengambil data pesanan', error: error.message });
    }
};

const updateStatus = async (req, res) => {
    try {
        const { id } = req.params; // Ambil ID dari URL (misal: /api/pesanan/1)
        const { status } = req.body; // Ambil status baru dari body json

        if (!status) {
            return res.status(400).json({ message: 'Status harus diisi' });
        }

        const updatedOrder = await orderService.updateOrderStatus(id, status);
        res.json({ message: 'Status berhasil diupdate', data: updatedOrder });
    } catch (error) {
        res.status(500).json({ message: 'Gagal update status', error: error.message });
    }
};

module.exports = {
    createOrder,
    getOrders,    // <--- Baru
    updateStatus  // <--- Baru
};