require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

// Cek keamanan
if (!supabaseUrl || !supabaseKey) {
    console.error("❌ FATAL: URL atau KEY Supabase belum diset di .env");
}

// Buat koneksi client
const supabase = createClient(supabaseUrl, supabaseKey);

console.log("✅ Supabase Client siap terhubung ke:", supabaseUrl);

module.exports = supabase;