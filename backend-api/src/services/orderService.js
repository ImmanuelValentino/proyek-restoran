const supabase = require('../config/db');

const createOrder = async (orderData) => {
    const { meja_id, items } = orderData;

    // 1. Hitung Total Harga secara manual (agar aman)
    // Kita jumlahkan: harga * jumlah untuk setiap item
    const totalHarga = items.reduce((total, item) => {
        return total + (item.harga * item.jumlah);
    }, 0);

    try {
        // 2. Simpan ke tabel 'pesanan'
        const { data: pesananBaru, error: errorPesanan } = await supabase
            .from('pesanan')
            .insert([
                {
                    meja_id: meja_id,
                    total_harga: totalHarga,
                    status_pesanan: 'pending' // Default status
                }
            ])
            .select() // Penting: agar kita dapat balikan ID pesanan yang baru dibuat
            .single();

        if (errorPesanan) throw new Error(errorPesanan.message);

        const pesananId = pesananBaru.pesanan_id;

        // 3. Siapkan data untuk tabel 'detailpesanan'
        // Kita perlu menambahkan 'pesanan_id' ke setiap item
        const detailItems = items.map(item => ({
            pesanan_id: pesananId,
            menu_id: item.menu_id,
            jumlah: item.jumlah,
            harga_saat_pesan: item.harga
        }));

        // 4. Simpan ke tabel 'detailpesanan'
        const { error: errorDetail } = await supabase
            .from('detailpesanan')
            .insert(detailItems);

        if (errorDetail) throw new Error(errorDetail.message);

        // 5. Kembalikan hasil sukses
        return {
            message: 'Order berhasil dibuat',
            order_id: pesananId,
            total: totalHarga
        };

    } catch (error) {
        console.error('Service Error:', error.message);
        throw error;
    }
};

const getAllOrders = async () => {
    try {
        // Kita ambil pesanan beserta detail menu-nya (Nested Select)
        const { data, error } = await supabase
            .from('pesanan')
            .select(`
        pesanan_id,
        meja_id,
        nomor_meja:meja(nomor_meja),
        total_harga,
        status_pesanan,
        waktu_pesanan,
        items:detailpesanan (
           menu_id,
           jumlah,
           harga_saat_pesan,
           menu (nama_menu)
        )
      `)
            .order('waktu_pesanan', { ascending: false }); // Yang terbaru paling atas

        if (error) throw error;
        return data;
    } catch (error) {
        throw error;
    }
};

// FUNGSI BARU: Update status pesanan
const updateOrderStatus = async (pesananId, status) => {
    try {
        const { data, error } = await supabase
            .from('pesanan')
            .update({ status_pesanan: status })
            .eq('pesanan_id', pesananId)
            .select()
            .single();

        if (error) throw error;
        return data;
    } catch (error) {
        throw error;
    }
};

module.exports = {
    createOrder,
    getAllOrders,     // <--- Baru
    updateOrderStatus // <--- Baru
};