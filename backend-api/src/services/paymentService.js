const midtransClient = require('midtrans-client');
require('dotenv').config();

// Setup Core API
const snap = new midtransClient.Snap({
    // Mode Sandbox (Mainan)
    isProduction: false,

    // PERHATIKAN:
    // Gunakan operator || (dua garis) BUKAN | (satu garis).
    // Dan pastikan kuncinya berawalan 'SB-' untuk Sandbox.

    serverKey: process.env.MIDTRANS_SERVER_KEY || "",
    clientKey: process.env.MIDTRANS_CLIENT_KEY || ""
});

const createTransactionToken = async (orderData) => {
    // orderData harus berisi: order_id, gross_amount
    const parameter = {
        transaction_details: {
            order_id: `ORDER-${orderData.order_id}-${Date.now()}`,
            gross_amount: orderData.total_harga
        },
        credit_card: {
            secure: true
        }
    };

    try {
        const transaction = await snap.createTransaction(parameter);
        return transaction.token;
    } catch (error) {
        // Log dulu baru throw error, supaya terbaca di terminal
        console.error("Midtrans Error Detail:", error.message);
        throw new Error('Gagal request ke Midtrans: ' + error.message);
    }
};

module.exports = { createTransactionToken };