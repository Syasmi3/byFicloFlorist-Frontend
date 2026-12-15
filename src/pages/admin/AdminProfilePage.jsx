import adminAvatar from '../../assets/admin/8e1a4.png'
import { AdminCard, AdminPageTitle } from '../../components/admin/AdminOrderUI'
import ProfileEditor from '../../components/profile/ProfileEditor'

// Profil admin: ganti foto profil dan nama yang tampil di header admin.
export default function AdminProfilePage() {
  return (
    <div className="space-y-6 pb-16">
      <header>
        <AdminPageTitle>Profil Admin</AdminPageTitle>
        <p className="mt-1 text-lg text-neutral-600">Foto dan nama ini tampil di pojok kanan atas panel admin.</p>
      </header>
      <AdminCard className="max-w-4xl">
        <ProfileEditor fallbackAvatar={adminAvatar} />
      </AdminCard>
    </div>
  )
}
