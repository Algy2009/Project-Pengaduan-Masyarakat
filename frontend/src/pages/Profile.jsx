import { useState, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import Layout from '../components/Layout'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { Camera, Save, Lock, Loader2, Eye, EyeOff } from 'lucide-react'

export default function Profile() {
  const { user, updateUser } = useAuth()  // ✅ TAMBAHKAN updateUser

  const [name, setName] = useState(user?.name || '')
  const [avatar, setAvatar] = useState(null)
  const [preview, setPreview] = useState(null)
  const [saving, setSaving] = useState(false)
  const fileRef = useRef()

  const [pwForm, setPwForm] = useState({ old_password: '', new_password: '', confirm: '' })
  const [showPw, setShowPw] = useState({ old: false, new: false, confirm: false })
  const [savingPw, setSavingPw] = useState(false)

  const avatarUrl = preview ||
    (user?.avatar
      ? `http://localhost:3000/uploads/avatar/${user.avatar}`
      : null)

  const handleAvatar = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) return toast.error('Ukuran file maksimal 5MB.')
    setAvatar(file)
    setPreview(URL.createObjectURL(file))
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    if (!name.trim()) return toast.error('Nama tidak boleh kosong.')
    setSaving(true)
    try {
      const fd = new FormData()
      fd.append('name', name)
      if (avatar) fd.append('avatar', avatar)

      const { data } = await api.put('/auth/profile', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      
      // ✅ PANGGIL updateUser (GANTI localStorage setItem dan reload)
      await updateUser({
        name: name,
        avatar: data.data?.avatar || user?.avatar
      })
      
      toast.success('Profil berhasil diperbarui!')
      
      // ✅ HAPUS setTimeout reload
      // setTimeout(() => window.location.reload(), 1000)  // ← HAPUS INI
      
      // Reset avatar state
      setAvatar(null)
      setPreview(null)
      
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan profil.')
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (!pwForm.old_password || !pwForm.new_password || !pwForm.confirm) {
      return toast.error('Semua field wajib diisi.')
    }
    if (pwForm.new_password.length < 6) return toast.error('Password baru minimal 6 karakter.')
    if (pwForm.new_password !== pwForm.confirm) return toast.error('Konfirmasi password tidak cocok.')
    setSavingPw(true)
    try {
      await api.put('/auth/change-password', {
        old_password: pwForm.old_password,
        new_password: pwForm.new_password,
      })
      toast.success('Password berhasil diubah!')
      setPwForm({ old_password: '', new_password: '', confirm: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal mengubah password.')
    } finally {
      setSavingPw(false)
    }
  }

  const roleLabel = { user: 'Warga', admin: 'Admin', super_admin: 'Super Admin' }
  const roleBadge = { user: 'bg-[#FFDBCA] text-[#F07D38]', admin: 'bg-purple-100 text-purple-700', super_admin: 'bg-amber-100 text-amber-700' }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto animate-fade-up">
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold text-slate-900">Profil Saya</h1>
          <p className="text-slate-500 text-sm mt-1">Kelola informasi akun kamu.</p>
        </div>

        {/* Profile Card */}
        <div className="card mb-6">
          <form onSubmit={handleSaveProfile}>
            {/* Avatar */}
            <div className="flex flex-col items-center mb-8">
              <div className="relative mb-3">
                <div className="w-24 h-24 rounded-full overflow-hidden bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="avatar" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-white font-bold text-3xl font-display">
                      {user?.name?.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <button type="button" onClick={() => fileRef.current?.click()}
                  className="absolute bottom-0 right-0 w-8 h-8 bg-[#F07D38] rounded-full flex items-center justify-center text-white shadow-lg hover:bg-primary-700 transition-colors">
                  <Camera className="w-4 h-4" />
                </button>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleAvatar} className="hidden" />
              </div>
              <span className={'text-xs font-semibold px-3 py-1 rounded-full ' + (roleBadge[user?.role] || '')}>
                {roleLabel[user?.role]}
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Nama Lengkap</label>
                <input value={name} onChange={e => setName(e.target.value)}
                  className="input-field" placeholder="Nama lengkap" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Email</label>
                <input value={user?.email} disabled
                  className="input-field bg-slate-50 text-slate-400 cursor-not-allowed" />
                <p className="text-xs text-slate-400 mt-1">Email tidak dapat diubah.</p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Bergabung Sejak</label>
                <input value={new Date(user?.created_at).toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric' })} disabled
                  className="input-field bg-slate-50 text-slate-400 cursor-not-allowed" />
              </div>

              <button type="submit" disabled={saving} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-4 h-4" />Simpan Profil</>}
              </button>
            </div>
          </form>
        </div>

        {/* Change Password Card */}
        <div className="card">
          <div className="flex items-center gap-2 mb-5">
            <Lock className="w-5 h-5 text-[#F07D38]" />
            <h2 className="font-display font-bold text-slate-900">Ganti Password</h2>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4">
            {[
              { key: 'old_password', label: 'Password Lama', showKey: 'old' },
              { key: 'new_password', label: 'Password Baru', showKey: 'new' },
              { key: 'confirm',      label: 'Konfirmasi Password Baru', showKey: 'confirm' },
            ].map(({ key, label, showKey }) => (
              <div key={key}>
                <label className="block text-sm font-semibold text-slate-700 mb-2">{label}</label>
                <div className="relative">
                  <input
                    type={showPw[showKey] ? 'text' : 'password'}
                    value={pwForm[key]}
                    onChange={e => setPwForm({ ...pwForm, [key]: e.target.value })}
                    placeholder="••••••••"
                    className="input-field pr-12"
                  />
                  <button type="button"
                    onClick={() => setShowPw({ ...showPw, [showKey]: !showPw[showKey] })}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showPw[showKey] ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            ))}

            {pwForm.confirm && pwForm.new_password !== pwForm.confirm && (
              <p className="text-xs text-red-500 font-medium">Password tidak cocok</p>
            )}

            <button type="submit" disabled={savingPw} className="btn-primary w-full flex items-center justify-center gap-2">
              {savingPw ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Lock className="w-4 h-4" />Ganti Password</>}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  )
}