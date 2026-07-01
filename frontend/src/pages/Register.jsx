import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { Eye, EyeOff, UserPlus, Building2, CheckCircle } from 'lucide-react'

export default function Register() {
  const { register, user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [show, setShow] = useState({ password: false, confirm: false })
  const [loading, setLoading] = useState(false)

  // Redirect jika sudah login
  useEffect(() => {
    if (user) {
      navigate('/dashboard')
    }
  }, [user, navigate])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password || !form.confirm) {
      return toast.error('Semua field wajib diisi.')
    }
    if (form.password.length < 6) return toast.error('Password minimal 6 karakter.')
    if (form.password !== form.confirm) return toast.error('Password tidak cocok.')

    setLoading(true)
    try {
      await register(form.name, form.email, form.password)
      toast.success('Akun berhasil dibuat! Silakan login.')
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registrasi gagal.')
    } finally {
      setLoading(false)
    }
  }

  const strength = form.password.length >= 8 && /[A-Z]/.test(form.password) && /[0-9]/.test(form.password)
    ? 'Kuat' : form.password.length >= 6 ? 'Sedang' : form.password.length > 0 ? 'Lemah' : ''

  const strengthColor = { 'Kuat': 'text-green-600', 'Sedang': 'text-yellow-600', 'Lemah': 'text-red-500' }

  return (
    <div className="min-h-screen flex">
      {/* LEFT SIDE - Background Image */}
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/image/screen.png')" }}
        />
        <div className="absolute inset-0 bg-black/60" />
        
        <div className="relative z-10 h-full flex flex-col justify-between p-12">
          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-white text-xl">Aduin</span>
            </div>
          </div>
          
          <div className="relative z-10">
            <h1 className="text-5xl font-bold text-white leading-tight mb-6">
              Bergabung &<br />
              <span className="text-[#FFDBCA]">Buat Perubahan.</span>
            </h1>
            <p className="text-white/80 text-lg leading-relaxed max-w-md mb-8">
              Daftarkan diri Anda dan mulai berkontribusi untuk lingkungan yang lebih baik.
            </p>
            <div className="space-y-3">
              {['Laporan diproses dalam 1x24 jam', 'Notifikasi status laporan real-time', 'Privasi data terjamin'].map(f => (
                <div key={f} className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-[#FFDBCA] flex-shrink-0" />
                  <span className="text-white/80">{f}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="relative z-10 text-white/40 text-sm">
            © 2024 Aduin — SMK Taruna Bhakti
          </div>
        </div>
      </div>

      {/* RIGHT SIDE - Register Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 bg-[#F07D38] rounded-xl flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-[#F07D38] text-lg">Aduin</span>
          </div>

          {/* Header */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Buat Akun Baru</h2>
            <p className="text-slate-500">Sudah punya akun?{' '}
              <Link to="/login" className="text-[#F07D38] font-semibold hover:underline">Masuk di sini</Link>
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Nama Lengkap</label>
              <input
                type="text" 
                name="name" 
                value={form.name} 
                onChange={handleChange}
                placeholder="Nama lengkap kamu" 
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#F07D38] focus:ring-1 focus:ring-[#F07D38]"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Email</label>
              <input
                type="email" 
                name="email" 
                value={form.email} 
                onChange={handleChange}
                placeholder="nama@email.com" 
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#F07D38] focus:ring-1 focus:ring-[#F07D38]"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
              <div className="relative">
                <input
                  type={show.password ? 'text' : 'password'}
                  name="password" 
                  value={form.password} 
                  onChange={handleChange}
                  placeholder="Minimal 6 karakter" 
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#F07D38] focus:ring-1 focus:ring-[#F07D38] pr-12"
                />
                <button 
                  type="button" 
                  onClick={() => setShow({ ...show, password: !show.password })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {show.password ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {strength && (
                <p className={'text-xs mt-1 font-medium ' + (strengthColor[strength] || '')}>
                  Kekuatan password: {strength}
                </p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Konfirmasi Password</label>
              <div className="relative">
                <input
                  type={show.confirm ? 'text' : 'password'}
                  name="confirm" 
                  value={form.confirm} 
                  onChange={handleChange}
                  placeholder="Ulangi password" 
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#F07D38] focus:ring-1 focus:ring-[#F07D38] pr-12"
                />
                <button 
                  type="button" 
                  onClick={() => setShow({ ...show, confirm: !show.confirm })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {show.confirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {form.confirm && form.password !== form.confirm && (
                <p className="text-xs mt-1 text-red-500 font-medium">Password tidak cocok</p>
              )}
            </div>

            {/* Register Button */}
            <button 
              type="submit" 
              disabled={loading} 
              className="w-full bg-[#F07D38] text-white font-semibold py-2 rounded-lg hover:bg-[#e06d2e] transition-colors flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <><UserPlus className="w-5 h-5" />Daftar Sekarang</>
              )}
            </button>
          </form>

          {/* Terms & Conditions */}
          <p className="text-xs text-slate-400 text-center mt-6">
            Dengan mendaftar, kamu menyetujui syarat dan ketentuan layanan Aduin.
          </p>

          {/* Footer Links */}
          <div className="mt-8 text-center">
            <div className="flex justify-center gap-4 text-xs text-slate-400">
              <Link to="/privacy" className="hover:text-[#F07D38] transition-colors">Privasi</Link>
              <span>•</span>
              <Link to="/terms" className="hover:text-[#F07D38] transition-colors">Syarat & Ketentuan</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}