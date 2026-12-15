import ProfileEditor from '../components/profile/ProfileEditor'

// Profil pelanggan: ganti foto profil, nama pengguna, dan nomor HP.
export default function ProfilePage() {
  return (
    <main className="bg-ivory px-4 py-10 sm:px-8 lg:py-14">
      <div className="mx-auto max-w-4xl">
        <h1 className="font-display text-4xl font-bold italic text-raspberry sm:text-5xl">Profil Saya</h1>
        <p className="mt-2 text-base text-spring-green">Atur foto dan nama yang tampil di akun by.ficlo-mu.</p>
        <section className="mt-8 rounded-3xl border border-[#F3E2E6] bg-white px-6 py-8 shadow-sm sm:px-10">
          <ProfileEditor showPhone />
        </section>
      </div>
    </main>
  )
}
