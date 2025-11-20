const supabase = require('../config/db');

const getAllMenus = async () => {
    try {
        // Syntax Supabase: .from('tabel').select('kolom, tabelRelasi(kolom)')
        const { data, error } = await supabase
            .from('menu')
            .select(`
        menu_id,
        nama_menu,
        deskripsi,
        harga,
        ketersediaan,
        gambar_url,
        kategorimenu (
            nama_kategori
        )
    `)
            .eq('ketersediaan', true); // Filter hanya yang tersedia

        if (error) {
            throw error;
        }

        return data;
    } catch (error) {
        console.error('Error fetching menus:', error.message);
        throw error;
    }
};

const createMenu = async (menuData) => {
    const { nama_menu, deskripsi, harga, kategori_id, gambar_url } = menuData;
    try {
        const { data, error } = await supabase
            .from('menu')
            .insert([{
                nama_menu,
                deskripsi,
                harga,
                kategori_id,
                gambar_url,
                ketersediaan: true // Default tersedia
            }])
            .select()
            .single();

        if (error) throw error;
        return data;
    } catch (error) {
        throw error;
    }
};

// 2. EDIT MENU
const updateMenu = async (id, menuData) => {
    try {
        const { data, error } = await supabase
            .from('menu')
            .update(menuData) // Supabase otomatis update kolom yang dikirim saja
            .eq('menu_id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    } catch (error) {
        throw error;
    }
};

// 3. HAPUS MENU
const deleteMenu = async (id) => {
    try {
        const { error } = await supabase
            .from('menu')
            .delete()
            .eq('menu_id', id);

        if (error) throw error;
        return { message: "Menu berhasil dihapus" };
    } catch (error) {
        throw error;
    }
};

// JANGAN LUPA EXPORT
module.exports = {
    getAllMenus,
    createMenu, // <--- Baru
    updateMenu, // <--- Baru
    deleteMenu  // <--- Baru
};