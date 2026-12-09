const orderService = require('../services/orderService');
const paymentService = require('../services/paymentService'); // <--- INI YANG TADI KETINGGALAN/ERROR

const createOrder = async (req, res) => {
    try {
        const orderData = req.body;

        // Validasi input
        if (!orderData.meja_id || !orderData.items || orderData.items.length === 0) {
            return res.status(400).json({ message: 'Data pesanan tidak lengkap' });
        }

        // 1. Simpan ke Database (Pakai logic lama)
        const result = await orderService.createOrder(orderData);

        // 2. Minta Token Midtrans (Pakai logic baru)
        // Di sinilah tadi errornya karena paymentService belum di-import
        const midtransToken = await paymentService.createTransactionToken({
            order_id: result.order_id,
            total_harga: result.total
        });

        // 3. Gabungkan hasil order dengan token
        const finalResult = {
            ...result,
            token: midtransToken // Token ini yang dipakai frontend buat buka popup
        };

        // 4. Notifikasi Realtime ke Kasir (Socket.io)
        req.io.emit('new_order', result);

        // 5. Kirim respon sukses ke Frontend
        res.status(201).json(finalResult);

    } catch (error) {
        console.error("Controller Error:", error); // Log error biar jelas di terminal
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
        const { id } = req.params;
        const { status } = req.body;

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
    getOrders,
    updateStatus
};