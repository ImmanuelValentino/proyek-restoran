"use client";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";

function MenuContent() {
  const searchParams = useSearchParams();
  const mejaId = searchParams.get("meja") || "1";

  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [isOrdering, setIsOrdering] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // State Simulasi Pembayaran
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("QRIS");
  const [orderFeedback, setOrderFeedback] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .get("/api/menu")
      .then((response) => {
        if (active) {
          setMenus(response.data);
          setErrorMessage("");
        }
      })
      .catch((error) => {
        console.error("Gagal ambil menu:", error);
        if (active) {
          setErrorMessage("Gagal mengambil data menu dari backend.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const addToCart = (menu) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.menu_id === menu.menu_id);
      if (existingItem) {
        return prevCart.map((item) =>
          item.menu_id === menu.menu_id ? { ...item, jumlah: item.jumlah + 1 } : item
        );
      }
      return [...prevCart, { ...menu, jumlah: 1 }];
    });
  };

  const decreaseFromCart = (menuId) => {
    setCart((prevCart) =>
      prevCart
        .map((item) =>
          item.menu_id === menuId ? { ...item, jumlah: item.jumlah - 1 } : item
        )
        .filter((item) => item.jumlah > 0)
    );
  };

  const totalHarga = cart.reduce((total, item) => total + item.harga * item.jumlah, 0);
  const totalItem = cart.reduce((total, item) => total + item.jumlah, 0);

  const handleOpenPayment = () => {
    if (cart.length === 0) return;
    setOrderFeedback(null);
    setShowPaymentModal(true);
  };

  const handleSimulatePayment = async (paymentStatus) => {
    setIsOrdering(true);

    const payload = {
      meja_id: parseInt(mejaId, 10) || 1,
      items: cart.map((item) => ({
        menu_id: item.menu_id,
        jumlah: item.jumlah,
        harga: item.harga,
      })),
    };

    try {
      const response = await api.post("/api/pesanan", payload);
      const { order_id, total } = response.data;

      setCart([]);
      setShowPaymentModal(false);
      setOrderFeedback({
        type: paymentStatus === "success" ? "success" : "pending",
        orderId: order_id,
        total: total ?? totalHarga,
        method: paymentMethod,
      });
    } catch (error) {
      console.error("Gagal pesan:", error);
      alert(
        error?.response?.data?.error ||
          error?.response?.data?.message ||
          "Gagal membuat pesanan ke backend. Cek console."
      );
    } finally {
      setIsOrdering(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      <div className="max-w-md mx-auto bg-white min-h-screen shadow-xl relative">
        <div className="bg-white p-4 sticky top-0 z-10 shadow-sm border-b flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-gray-800">Restoran Enak 🍝</h1>
            <p className="text-xs text-gray-500">
              Silakan pilih menu favoritmu •{" "}
              <Link href="/kasir" className="text-blue-600 hover:underline font-medium">
                Buka Kasir →
              </Link>
            </p>
          </div>
          <div className="bg-orange-100 border border-orange-200 px-3 py-1 rounded-lg text-center">
            <p className="text-[10px] text-orange-600 font-bold uppercase">Meja Anda</p>
            <p className="text-xl font-extrabold text-orange-700 leading-none">{mejaId}</p>
          </div>
        </div>

        {orderFeedback && (
          <div
            className={`m-4 p-4 rounded-xl border ${
              orderFeedback.type === "success"
                ? "bg-green-50 border-green-200 text-green-800"
                : "bg-yellow-50 border-yellow-200 text-yellow-800"
            }`}
          >
            <div className="flex justify-between items-start gap-2">
              <div>
                <p className="font-bold text-sm">
                  {orderFeedback.type === "success"
                    ? `✅ Pembayaran Berhasil! (Order #${orderFeedback.orderId})`
                    : `⏳ Pesanan Masuk - Menunggu Bayar (Order #${orderFeedback.orderId})`}
                </p>
                <p className="text-xs mt-1">
                  Metode: Simulasi {orderFeedback.method} • Total Rp{" "}
                  {Number(orderFeedback.total).toLocaleString("id-ID")}
                </p>
              </div>
              <button
                onClick={() => setOrderFeedback(null)}
                className="text-xs font-bold opacity-60 hover:opacity-100"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="m-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
            {errorMessage}
          </div>
        )}

        <div className="p-4">
          {loading ? (
            <p className="text-center p-4 text-gray-500">Loading...</p>
          ) : menus.length === 0 ? (
            <p className="text-center p-8 text-gray-400 text-sm">
              Belum ada menu tersedia.
            </p>
          ) : (
            <div className="space-y-4">
              {menus.map((item) => {
                const inCart = cart.find((c) => c.menu_id === item.menu_id);
                return (
                  <div
                    key={item.menu_id}
                    className="flex border rounded-xl overflow-hidden shadow-sm bg-white"
                  >
                    <img
                      src={item.gambar_url || "https://placehold.co/150"}
                      alt={item.nama_menu}
                      className="w-28 h-28 object-cover bg-gray-100 shrink-0"
                    />
                    <div className="p-3 flex-1 flex flex-col justify-between">
                      <div>
                        <h2 className="font-bold text-gray-800 text-sm">{item.nama_menu}</h2>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                          {item.deskripsi}
                        </p>
                      </div>
                      <div className="flex justify-between items-end mt-2">
                        <span className="text-orange-600 font-bold text-base">
                          Rp {parseInt(item.harga, 10).toLocaleString("id-ID")}
                        </span>
                        {inCart ? (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => decreaseFromCart(item.menu_id)}
                              className="bg-gray-200 hover:bg-gray-300 text-gray-800 w-7 h-7 rounded-lg font-bold text-sm"
                            >
                              -
                            </button>
                            <span className="text-sm font-bold text-gray-800 w-4 text-center">
                              {inCart.jumlah}
                            </span>
                            <button
                              onClick={() => addToCart(item)}
                              className="bg-green-600 hover:bg-green-700 text-white w-7 h-7 rounded-lg font-bold text-sm"
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => addToCart(item)}
                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-1.5 rounded-lg text-xs font-bold shadow"
                          >
                            TAMBAH +
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="fixed bottom-0 left-0 right-0 z-40 p-4">
            <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
              <div className="p-4 flex justify-between items-center">
                <div>
                  <p className="text-gray-500 text-xs font-medium mb-1">{totalItem} Item</p>
                  <p className="text-xl font-extrabold text-gray-900 leading-none">
                    Rp {totalHarga.toLocaleString("id-ID")}
                  </p>
                </div>
                <button
                  onClick={handleOpenPayment}
                  disabled={isOrdering}
                  className="bg-orange-600 px-6 py-3 rounded-lg font-bold shadow-md text-white hover:bg-orange-700 disabled:bg-gray-400"
                >
                  {isOrdering ? "Memproses..." : "BAYAR SEKARANG ➤"}
                </button>
              </div>
            </div>
          </div>
        )}

        {showPaymentModal && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
              <div className="bg-orange-600 text-white p-4 flex justify-between items-center">
                <div>
                  <h2 className="font-bold text-lg">💳 Simulasi Pembayaran</h2>
                  <p className="text-xs opacity-90">Meja {mejaId}</p>
                </div>
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="text-white/80 hover:text-white font-bold text-lg"
                >
                  ✕
                </button>
              </div>

              <div className="p-4 space-y-4">
                <div className="bg-gray-50 rounded-xl p-3 border text-sm space-y-1.5 max-h-40 overflow-y-auto">
                  {cart.map((item) => (
                    <div key={item.menu_id} className="flex justify-between text-gray-700">
                      <span>
                        {item.jumlah}x {item.nama_menu}
                      </span>
                      <span className="font-medium">
                        Rp {(item.harga * item.jumlah).toLocaleString("id-ID")}
                      </span>
                    </div>
                  ))}
                  <div className="border-t pt-2 mt-2 flex justify-between font-bold text-gray-900">
                    <span>Total Bayar</span>
                    <span className="text-orange-600">
                      Rp {totalHarga.toLocaleString("id-ID")}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-2">
                    Pilih Metode Pembayaran
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {["QRIS", "Transfer VA", "Tunai"].map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`py-2 px-2 rounded-lg text-xs font-bold border transition ${
                          paymentMethod === method
                            ? "bg-orange-50 border-orange-500 text-orange-700"
                            : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <button
                    onClick={() => handleSimulatePayment("success")}
                    disabled={isOrdering}
                    className="w-full py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold text-sm shadow transition disabled:bg-gray-400"
                  >
                    {isOrdering ? "Mengirim..." : "✅ Simulasi Bayar Sukses"}
                  </button>
                  <button
                    onClick={() => handleSimulatePayment("pending")}
                    disabled={isOrdering}
                    className="w-full py-2.5 bg-yellow-100 hover:bg-yellow-200 text-yellow-800 rounded-xl font-bold text-sm transition disabled:opacity-50"
                  >
                    ⏳ Simulasi Pending (Bayar Nanti)
                  </button>
                  <button
                    onClick={() => setShowPaymentModal(false)}
                    disabled={isOrdering}
                    className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl font-medium text-xs transition"
                  >
                    ❌ Batal / Simulasi Gagal
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
      <MenuContent />
    </Suspense>
  );
}
