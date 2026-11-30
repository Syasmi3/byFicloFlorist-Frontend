export const FEATURES = {
  quickAdd: false,
  // Tombol "Sign in with Google": aktifkan setelah OAuth Google tersedia di backend.
  googleAuth: false,
}

// true  = pakai data & auth tiruan di browser (untuk develop tanpa backend)
// false = panggil REST API di VITE_API_BASE_URL
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'