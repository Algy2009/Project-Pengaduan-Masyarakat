import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Building2, Eye, EyeOff, Lock, KeyRound } from 'lucide-react'
import api from '../utils/api'

export default function ResetPassword() {
  const navigate = useNavigate()
  const { token } = useParams()
  const [form, setForm] = useState({ password: '', confirmPassword: '' })
  const [show, setShow] = useState({ password: false, confirm: false })
  const [loading, setLoading] = useState(false)
  const [validToken, setValidToken] = useState(true)
  const [checking, setChecking] = useState(true)

  // Cek validitas token
  useEffect(() => {
    const verifyToken = async () => {
      try {
        await api.get(`/reset-password/${token}`)
        setValidToken(true)
      } catch {
        setValidToken(false)
        toast.error('Link reset password tidak valid atau sudah kadaluarsa.')
      } finally {
        setChecking(false)
      }
    }
    verifyToken()
  }, [token])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.password || !form.confirmPassword) {
      return toast.error('Semua field wajib diisi.')
    }
    if (form.password.length < 6) {
      return toast.error('Password minimal 6 karakter.')
    }
    if (form.password !== form.confirmPassword) {
      return toast.error('Password tidak cocok.')
    }

    setLoading(true)
    try {
      await api.post(`/reset-password/${token}`, { password: form.password })
      toast.success('Password berhasil direset! Silakan login.')
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal mereset password.')
    } finally {
      setLoading(false)
    }
  }

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[#F07D38] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-slate-500">Memverifikasi link...</p>
        </div>
      </div>
    )
  }

  if (!validToken) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center p-8 bg-white rounded-xl shadow-md max-w-md">
          <KeyRound className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Link Tidak Valid</h2>
          <p className="text-slate-500 mb-6">
            Link reset password sudah kadaluarsa atau tidak valid.
          </p>
          <Link to="/forgot-password" className="bg-[#F07D38] text-white px-6 py-2 rounded-lg hover:bg-[#e06d2e] inline-block">
            Kirim Ulang
          </Link>
        </div>
      </div>
    )
  }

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
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-white text-xl">Aduin</span>
            </div>
          </div>
          
          <div>
            <h1 className="text-5xl font-bold text-white leading-tight mb-6">
              Buat Password Baru<br />
              <span className="text-[#FFDBCA]">Aman & Terpercaya.</span>
            </h1>
            <p className="text-white/80 text-lg leading-relaxed max-w-md">
              Buat password baru yang kuat dan mudah diingat.
            </p>
          </div>
          
          <div className="text-white/40 text-sm">
            © 2024 Aduin — SMK Taruna Bhakti
          </div>
        </div>
      </div>

      {/* RIGHT SIDE - Reset Password Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 bg-[#F07D38] rounded-xl flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-[#F07D38] text-lg">Aduin</span>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Buat Password Baru</h2>
            <p className="text-slate-500">
              Masukkan password baru untuk akun Anda.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Password Baru</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type={show.password ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Minimal 6 karakter"
                  className="w-full pl-10 pr-12 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#F07D38] focus:ring-1 focus:ring-[#F07D38]"
                />
                <button 
                  type="button" 
                  onClick={() => setShow({ ...show, password: !show.password })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {show.password ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Konfirmasi Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type={show.confirm ? 'text' : 'password'}
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Ulangi password baru"
                  className="w-full pl-10 pr-12 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#F07D38] focus:ring-1 focus:ring-[#F07D38]"
                />
                <button 
                  type="button" 
                  onClick={() => setShow({ ...show, confirm: !show.confirm })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {show.confirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {form.confirmPassword && form.password !== form.confirmPassword && (
                <p className="text-xs mt-1 text-red-500 font-medium">Password tidak cocok</p>
              )}
            </div>

            <button 
              type="submit" 
              disabled={loading} 
              className="w-full bg-[#F07D38] text-white font-semibold py-2 rounded-lg hover:bg-[#e06d2e] transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <><KeyRound className="w-5 h-5" />Reset Password</>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <Link to="/login" className="text-sm text-[#F07D38] font-semibold hover:underline">
              Kembali ke Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}