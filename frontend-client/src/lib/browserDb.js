"use client";

const DB_NAME = "proyek_restoran_db";
const DB_VERSION = 1;
const SEED_FLAG_KEY = "pos_db_seeded_v1";
const CHANNEL_NAME = "pos_restoran_sync";

function makeFoodSvg(emoji, bgColor, label) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240" viewBox="0 0 320 240">
    <rect width="320" height="240" fill="${bgColor}" rx="16"/>
    <text x="160" y="120" font-size="76" text-anchor="middle" dominant-baseline="middle">${emoji}</text>
    <text x="160" y="198" font-family="sans-serif" font-size="18" font-weight="bold" fill="#374151" text-anchor="middle">${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const DEFAULT_MENUS = [
  {
    nama_menu: "Nasi Goreng Spesial",
    deskripsi: "Nasi goreng dengan telur mata sapi, ayam suwir, kerupuk, dan acar segar.",
    harga: 25000,
    kategori_id: 1,
    ketersediaan: true,
    gambar_url: makeFoodSvg("🍛", "#FEF3C7", "Nasi Goreng"),
    kategorimenu: { nama_kategori: "Makanan" },
  },
  {
    nama_menu: "Mie Ayam Bakso",
    deskripsi: "Mie kenyal dengan topping ayam kecap, bakso sapi, pangsit goreng, dan sawi.",
    harga: 22000,
    kategori_id: 1,
    ketersediaan: true,
    gambar_url: makeFoodSvg("🍜", "#FFEDD5", "Mie Ayam"),
    kategorimenu: { nama_kategori: "Makanan" },
  },
  {
    nama_menu: "Ayam Geprek Sambal Matah",
    deskripsi: "Ayam krispi geprek disajikan dengan nasi hangat dan sambal matah Bali.",
    harga: 28000,
    kategori_id: 1,
    ketersediaan: true,
    gambar_url: makeFoodSvg("🍗", "#FEE2E2", "Ayam Geprek"),
    kategorimenu: { nama_kategori: "Makanan" },
  },
  {
    nama_menu: "Es Teh Manis",
    deskripsi: "Teh melati seduh segar dengan gula asli dan es batu kristal.",
    harga: 6000,
    kategori_id: 2,
    ketersediaan: true,
    gambar_url: makeFoodSvg("🧋", "#DCFCE7", "Es Teh Manis"),
    kategorimenu: { nama_kategori: "Minuman" },
  },
  {
    nama_menu: "Es Jeruk Segar",
    deskripsi: "Perasan jeruk pontianak asli yang manis dan menyegarkan.",
    harga: 10000,
    kategori_id: 2,
    ketersediaan: true,
    gambar_url: makeFoodSvg("🍊", "#FEF9C3", "Es Jeruk"),
    kategorimenu: { nama_kategori: "Minuman" },
  },
];

const DEFAULT_USERS = [
  { user_id: 1, username: "admin", password: "rahasia123", role: "admin" },
  { user_id: 2, username: "kasir", password: "kasir123", role: "kasir" },
];

let dbPromise = null;

function openDatabase() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("IndexedDB hanya tersedia di browser"));
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains("menus")) {
        db.createObjectStore("menus", { keyPath: "menu_id", autoIncrement: true });
      }
      if (!db.objectStoreNames.contains("orders")) {
        db.createObjectStore("orders", { keyPath: "pesanan_id", autoIncrement: true });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error || new Error("Gagal membuka IndexedDB"));
    };
  });

  return dbPromise;
}

function runTransaction(storeName, mode, operation) {
  return openDatabase().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        const req = operation(store);

        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      })
  );
}

async function ensureSeeded() {
  if (typeof window === "undefined") return;
  if (localStorage.getItem(SEED_FLAG_KEY) === "true") return;

  const existing = await runTransaction("menus", "readonly", (store) => store.getAll());
  if (existing.length === 0) {
    const db = await openDatabase();
    await new Promise((resolve, reject) => {
      const tx = db.transaction("menus", "readwrite");
      const store = tx.objectStore("menus");
      DEFAULT_MENUS.forEach((item) => store.add(item));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
  localStorage.setItem(SEED_FLAG_KEY, "true");
}

export function broadcastEvent(type, payload = {}) {
  if (typeof window === "undefined") return;
  try {
    if ("BroadcastChannel" in window) {
      const channel = new BroadcastChannel(CHANNEL_NAME);
      channel.postMessage({ type, payload, timestamp: Date.now() });
      channel.close();
    }
    // Fallback trigger untuk tab lain via storage event
    localStorage.setItem(
      "pos_last_event",
      JSON.stringify({ type, payload, timestamp: Date.now() })
    );
  } catch (err) {
    console.warn("Broadcast error:", err);
  }
}

export function subscribePosEvents(onEvent) {
  if (typeof window === "undefined") return () => {};

  let channel = null;
  if ("BroadcastChannel" in window) {
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = (event) => {
      if (event?.data?.type) {
        onEvent(event.data);
      }
    };
  }

  const handleStorage = (event) => {
    if (event.key === "pos_last_event" && event.newValue) {
      try {
        const parsed = JSON.parse(event.newValue);
        if (parsed?.type) onEvent(parsed);
      } catch {
        // abaikan JSON invalid
      }
    }
  };
  window.addEventListener("storage", handleStorage);

  return () => {
    if (channel) channel.close();
    window.removeEventListener("storage", handleStorage);
  };
}

export async function login(username, password) {
  const found = DEFAULT_USERS.find(
    (u) => u.username === username.trim() && u.password === password
  );
  if (!found) {
    throw new Error("Username atau Password salah!");
  }

  const tokenPayload = btoa(
    JSON.stringify({
      id: found.user_id,
      username: found.username,
      role: found.role,
      exp: Date.now() + 12 * 60 * 60 * 1000,
    })
  );

  return {
    message: "Login berhasil",
    token: `browser-pos.${tokenPayload}`,
    user: { username: found.username, role: found.role },
  };
}

export async function getMenus() {
  await ensureSeeded();
  const menus = await runTransaction("menus", "readonly", (store) => store.getAll());
  return menus
    .filter((m) => m.ketersediaan !== false)
    .sort((a, b) => a.menu_id - b.menu_id);
}

export async function createMenu(menuData) {
  await ensureSeeded();
  const newMenu = {
    nama_menu: menuData.nama_menu,
    deskripsi: menuData.deskripsi || "",
    harga: Number(menuData.harga) || 0,
    kategori_id: Number(menuData.kategori_id) || 1,
    gambar_url: menuData.gambar_url || "",
    ketersediaan: true,
    kategorimenu: {
      nama_kategori: Number(menuData.kategori_id) === 2 ? "Minuman" : "Makanan",
    },
  };
  const id = await runTransaction("menus", "readwrite", (store) => store.add(newMenu));
  const created = { ...newMenu, menu_id: id };
  broadcastEvent("menu_updated", { menu_id: id });
  return created;
}

export async function updateMenu(id, menuData) {
  await ensureSeeded();
  const numericId = Number(id);
  const existing = await runTransaction("menus", "readonly", (store) => store.get(numericId));
  if (!existing) {
    throw new Error("Menu tidak ditemukan");
  }

  const updated = {
    ...existing,
    ...menuData,
    menu_id: numericId,
    harga: Number(menuData.harga ?? existing.harga),
    kategori_id: Number(menuData.kategori_id ?? existing.kategori_id),
  };
  await runTransaction("menus", "readwrite", (store) => store.put(updated));
  broadcastEvent("menu_updated", { menu_id: numericId });
  return updated;
}

export async function deleteMenu(id) {
  await ensureSeeded();
  const numericId = Number(id);
  await runTransaction("menus", "readwrite", (store) => store.delete(numericId));
  broadcastEvent("menu_updated", { menu_id: numericId });
  return { message: "Menu berhasil dihapus" };
}

export async function createOrder({
  meja_id,
  items,
  status_pembayaran = "success",
  metode_pembayaran = "Simulasi QRIS",
}) {
  if (!meja_id || !items || items.length === 0) {
    throw new Error("Data pesanan tidak lengkap");
  }

  const totalHarga = items.reduce(
    (total, item) => total + Number(item.harga) * Number(item.jumlah),
    0
  );

  const newOrder = {
    meja_id: Number(meja_id),
    nomor_meja: { nomor_meja: Number(meja_id) },
    total_harga: totalHarga,
    status_pesanan: "pending",
    status_pembayaran,
    metode_pembayaran,
    waktu_pesanan: new Date().toISOString(),
    items: items.map((item) => ({
      menu_id: item.menu_id,
      jumlah: Number(item.jumlah),
      harga_saat_pesan: Number(item.harga),
      menu: { nama_menu: item.nama_menu || `Menu #${item.menu_id}` },
    })),
  };

  const pesananId = await runTransaction("orders", "readwrite", (store) =>
    store.add(newOrder)
  );
  const savedOrder = { ...newOrder, pesanan_id: pesananId };

  broadcastEvent("new_order", {
    order_id: pesananId,
    meja_id: savedOrder.meja_id,
    total: totalHarga,
  });

  return {
    message: "Order berhasil dibuat",
    order_id: pesananId,
    total: totalHarga,
    order: savedOrder,
  };
}

export async function getOrders() {
  const orders = await runTransaction("orders", "readonly", (store) => store.getAll());
  return orders.sort(
    (a, b) => new Date(b.waktu_pesanan).getTime() - new Date(a.waktu_pesanan).getTime()
  );
}

export async function updateOrderStatus(pesananId, status) {
  const numericId = Number(pesananId);
  const existing = await runTransaction("orders", "readonly", (store) => store.get(numericId));
  if (!existing) {
    throw new Error("Pesanan tidak ditemukan");
  }

  const updated = {
    ...existing,
    status_pesanan: status,
    ...(status === "completed" ? { status_pembayaran: "success" } : {}),
  };

  await runTransaction("orders", "readwrite", (store) => store.put(updated));
  broadcastEvent("order_updated", { order_id: numericId, status });
  return updated;
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Gagal membaca file gambar"));
    reader.readAsDataURL(file);
  });
}

export async function resetDemoData() {
  const db = await openDatabase();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(["menus", "orders"], "readwrite");
    tx.objectStore("menus").clear();
    tx.objectStore("orders").clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  localStorage.removeItem(SEED_FLAG_KEY);
  await ensureSeeded();
  broadcastEvent("menu_updated", {});
  broadcastEvent("order_updated", {});
}
