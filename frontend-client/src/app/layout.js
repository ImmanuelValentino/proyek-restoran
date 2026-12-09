import "./globals.css";

export const metadata = {
  title: "Restoran Enak - POS Demo",
  description: "Aplikasi Pemesanan & Kasir Restoran (Browser Database)",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
