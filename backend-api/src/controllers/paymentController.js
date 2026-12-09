const supabase = require('../config/db');
const midtransClient = require('midtrans-client');
require('dotenv').config();

// Init Core API untuk validasi notifikasi
const apiClient = new midtransClient.CoreApi({
    isProduction: false,
    serverKey: process.env.MIDTRANS_SERVER_KEY,
    clientKey: process.env.MIDTRANS_CLIENT_KEY
});

const handleWebhook = async (req, res) => {
    try {
        const notification = req.body;
        
        // 1. Cek status transaksi dari Midtrans
        const statusResponse = await apiClient.transaction.notification(notification);
        
        const orderId = statusResponse.order_id;
        const transactionStatus = statusResponse.transaction_status;
        const fraudStatus = statusResponse.fraud_status;

        console.log(`📩 Webhook masuk: Order ${orderId} statusnya ${transactionStatus}`);

        // 2. Tentukan status pembayaran internal kita
        let paymentStatus = 'pending';

        if (transactionStatus == 'capture') {
            if (fraudStatus == 'challenge') {
                paymentStatus = 'challenge';
            } else if (fraudStatus == 'accept') {
                paymentStatus = 'success';
            }
        } else if (transactionStatus == 'settlement') {
            paymentStatus = 'success'; // LUNAS (BCA VA, Gopay, dll masuk sini)
        } else if (transactionStatus == 'cancel' || transactionStatus == 'deny' || transactionStatus == 'expire') {
            paymentStatus = 'failed';
        } else if (transactionStatus == 'pending') {
            paymentStatus = 'pending';
        }

        // 3. Update Database Supabase
        // Kita perlu ambil ID angka saja dari string "ORDER-123-9999"
        const realOrderId = orderId.split('-')[1]; // Ambil angka di tengah

        if (paymentStatus === 'success') {
            // Update Status Pembayaran jadi 'success' (LUNAS)
            // Dan Status Pesanan jadi 'confirmed' (Langsung masuk dapur)
            const { data, error } = await supabase
                .from('pesanan')
                .update({ 
                    status_pembayaran: 'success',
                    status_pesanan: 'confirmed' // Opsional: Kalau bayar, otomatis confirmed
                }) 
                .eq('pesanan_id', realOrderId)
                .select();

            if (error) throw error;

            // 4. Notifikasi Realtime ke Kasir (Bunyi TING!)
            if (req.io) {
                req.io.emit('payment_update', { 
                    order_id: realOrderId, 
                    status: 'success',
                    message: `💰 Pembayaran Lunas untuk Meja!`
                });
            }
        }

        // Wajib balas 200 OK ke Midtrans
        res.status(200).send('OK');

    } catch (error) {
        console.error("Webhook Error:", error.message);
        res.status(500).send('Error');
    }
};

module.exports = { handleWebhook };