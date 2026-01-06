import { createClient } from '@supabase/supabase-js';

// Mengambil kunci dari file .env.local
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Validasi agar tidak error jika lupa isi .env
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase URL dan Anon Key wajib ada di .env.local');
}

// Membuat client untuk dipakai di seluruh aplikasi
export const supabase = createClient(supabaseUrl, supabaseAnonKey);