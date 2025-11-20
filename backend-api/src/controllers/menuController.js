const menuService = require('../services/menuService');

const getMenus = async (req, res) => {
    try {
        const menus = await menuService.getAllMenus();
        res.status(200).json(menus);
    } catch (error) {
        res.status(500).json({ message: 'Gagal mengambil data menu', error: error.message });
    }
};

const createMenu = async (req, res) => {
    try {
        const newMenu = await menuService.createMenu(req.body);
        res.status(201).json(newMenu);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateMenu = async (req, res) => {
    try {
        const { id } = req.params;
        const updatedMenu = await menuService.updateMenu(id, req.body);
        res.json(updatedMenu);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteMenu = async (req, res) => {
    try {
        const { id } = req.params;
        await menuService.deleteMenu(id);
        res.json({ message: 'Menu dihapus' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getMenus,
    createMenu, // <--- Baru
    updateMenu, // <--- Baru
    deleteMenu  // <--- Baru
};