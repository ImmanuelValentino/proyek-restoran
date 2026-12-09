"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { login } from "@/lib/browserDb";

export default function LoginPage() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const router = useRouter();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");

        try {
            const response = await login(username, password);
            localStorage.setItem("pos_token", response.token);
            router.push("/kasir");
        } catch (err) {
            setError(err.message || "Login Gagal: Cek username/password");
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
            <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-sm">
                <h1 className="text-2xl font-bold text-center mb-2 text-gray-800">🔐 Login Kasir</h1>
                <p className="text-xs text-center text-gray-500 mb-6">Mode Browser Database (Demo Vercel)</p>

                {error && <div className="bg-red-100 text-red-600 p-3 rounded mb-4 text-sm text-center">{error}</div>}

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Username</label>
                        <input
                            type="text"
                            className="w-full border p-2 rounded mt-1 text-gray-900"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="admin"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Password</label>
                        <input
                            type="password"
                            className="w-full border p-2 rounded mt-1 text-gray-900"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="rahasia123"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700 transition"
                    >
                        MASUK
                    </button>
                </form>
                <p className="text-xs text-center mt-4 text-gray-500">
                    Gunakan: <span className="font-mono font-semibold">admin / rahasia123</span> atau{" "}
                    <span className="font-mono font-semibold">kasir / kasir123</span>
                </p>
                <div className="mt-4 text-center">
                    <Link href="/" className="text-xs text-blue-600 hover:underline">
                        ← Kembali ke Halaman Menu Pelanggan
                    </Link>
                </div>
            </div>
        </div>
    );
}
