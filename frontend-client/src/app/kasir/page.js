"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    getOrders,
    updateOrderStatus,
    subscribePosEvents,
} from "@/lib/browserDb";

export default function KasirDashboard() {
    const router = useRouter();
    const [orders, setOrders] = useState([]);
    const [isConnected, setIsConnected] = useState(true);
    const [newOrderToast, setNewOrderToast] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem("pos_token");
        if (!token) {
            router.push("/login");
        }
    }, [router]);

    const fetchOrders = async () => {
        try {
            const data = await getOrders();
            setOrders(data);
        } catch (error) {
            console.error("Gagal ambil order:", error);
        }
    };

    useEffect(() => {
        let active = true;
        getOrders()
            .then((data) => {
                if (active) setOrders(data);
            })
            .catch((error) => console.error("Gagal ambil order:", error));

        const unsubscribe = subscribePosEvents((event) => {
            if (event.type === "new_order") {
                const audio = new Audio("https://www.soundjay.com/buttons/sounds/button-3.mp3");
                audio.play().catch(() => {});

                setNewOrderToast(
                    `🔔 PESANAN BARU! Meja ${event.payload?.meja_id || "-"} (Order #${event.payload?.order_id || "-"})`
                );
                fetchOrders();
            } else if (event.type === "order_updated") {
                fetchOrders();
            }
        });

        return () => {
            active = false;
            setIsConnected(false);
            unsubscribe();
        };
    }, []);

    const handleUpdateStatus = async (orderId, newStatus) => {
        try {
            await updateOrderStatus(orderId, newStatus);
            fetchOrders();
        } catch (error) {
            alert("Gagal update status");
            console.error(error);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "pending": return "bg-yellow-100 text-yellow-800";
            case "confirmed": return "bg-blue-100 text-blue-800";
            case "serving": return "bg-purple-100 text-purple-800";
            case "completed": return "bg-green-100 text-green-800";
            case "cancelled": return "bg-red-100 text-red-800";
            default: return "bg-gray-100 text-gray-800";
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("pos_token");
        router.push("/login");
    };

    return (
        <div className="min-h-screen bg-gray-100 p-4 md:p-8">
            <div className="max-w-6xl mx-auto">
                <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">👨‍🍳 Dashboard Dapur & Kasir</h1>
                        <p className="text-xs text-gray-500 mt-1">
                            Sinkronisasi antar tab aktif (Browser IndexedDB + BroadcastChannel)
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <div className={`px-4 py-2 rounded-full text-xs font-bold ${isConnected ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}>
                            {isConnected ? "● LIVE BROWSER SYNC" : "○ DISCONNECTED"}
                        </div>
                        <Link
                            href="/admin/menu"
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-bold text-sm transition"
                        >
                            🛠️ Kelola Menu
                        </Link>
                        <Link
                            href="/"
                            className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded font-bold text-sm transition"
                        >
                            🍽️ Menu Pelanggan
                        </Link>
                        <button
                            onClick={handleLogout}
                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded font-bold text-sm transition"
                        >
                            KELUAR 🚪
                        </button>
                    </div>
                </div>

                {newOrderToast && (
                    <div className="mb-6 bg-orange-600 text-white px-4 py-3 rounded-xl shadow-md flex justify-between items-center">
                        <span className="font-bold text-sm">{newOrderToast}</span>
                        <button
                            onClick={() => setNewOrderToast(null)}
                            className="text-xs font-bold bg-white/20 hover:bg-white/30 px-2 py-1 rounded"
                        >
                            Tutup
                        </button>
                    </div>
                )}

                <div className="grid gap-6">
                    {orders.map((order) => (
                        <div key={order.pesanan_id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                            <div className="bg-gray-50 p-4 border-b flex flex-wrap justify-between items-center gap-2">
                                <div>
                                    <span className="font-bold text-lg text-gray-800">
                                        Meja {order.nomor_meja?.nomor_meja || order.meja_id}
                                    </span>
                                    <span className="text-gray-500 text-sm ml-3">ID: #{order.pesanan_id}</span>
                                    <p className="text-xs text-gray-400">
                                        {new Date(order.waktu_pesanan).toLocaleString("id-ID")}
                                        {order.metode_pembayaran ? ` • ${order.metode_pembayaran}` : ""}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    {order.status_pembayaran && (
                                        <span
                                            className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                                                order.status_pembayaran === "success"
                                                    ? "bg-emerald-100 text-emerald-700"
                                                    : "bg-amber-100 text-amber-700"
                                            }`}
                                        >
                                            {order.status_pembayaran === "success" ? "LUNAS" : "BELUM BAYAR"}
                                        </span>
                                    )}
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getStatusColor(order.status_pesanan)}`}>
                                        {order.status_pesanan}
                                    </span>
                                </div>
                            </div>

                            <div className="p-4">
                                <ul className="space-y-2 mb-4">
                                    {order.items && order.items.map((item, idx) => (
                                        <li key={idx} className="flex justify-between text-sm text-gray-700 border-b border-dashed pb-2 last:border-0">
                                            <span>
                                                <span className="font-bold mr-2">{item.jumlah}x</span>
                                                {item.menu?.nama_menu || "Menu Dihapus"}
                                            </span>
                                            <span>Rp {(item.harga_saat_pesan * item.jumlah).toLocaleString("id-ID")}</span>
                                        </li>
                                    ))}
                                </ul>

                                <div className="flex flex-wrap justify-between items-center gap-3 border-t pt-4">
                                    <span className="font-bold text-lg text-gray-900">
                                        Total: Rp {parseInt(order.total_harga, 10).toLocaleString("id-ID")}
                                    </span>

                                    <div className="space-x-2">
                                        {order.status_pesanan === "pending" && (
                                            <>
                                                <button
                                                    onClick={() => handleUpdateStatus(order.pesanan_id, "cancelled")}
                                                    className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 font-medium text-sm"
                                                >
                                                    Tolak
                                                </button>
                                                <button
                                                    onClick={() => handleUpdateStatus(order.pesanan_id, "confirmed")}
                                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-bold text-sm"
                                                >
                                                    Terima Pesanan (Masak)
                                                </button>
                                            </>
                                        )}

                                        {order.status_pesanan === "confirmed" && (
                                            <button
                                                onClick={() => handleUpdateStatus(order.pesanan_id, "serving")}
                                                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-bold text-sm"
                                            >
                                                Sajikan ke Meja
                                            </button>
                                        )}

                                        {order.status_pesanan === "serving" && (
                                            <button
                                                onClick={() => handleUpdateStatus(order.pesanan_id, "completed")}
                                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-bold text-sm"
                                            >
                                                Selesai & Bayar
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}

                    {orders.length === 0 && (
                        <div className="text-center py-20 text-gray-400">
                            Belum ada pesanan masuk hari ini. Coba buat pesanan dari halaman{" "}
                            <Link href="/" className="text-blue-600 hover:underline">
                                Menu Pelanggan
                            </Link>
                            .
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
