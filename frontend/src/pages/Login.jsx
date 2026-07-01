import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { Eye, EyeOff, LogIn, Building2 } from 'lucide-react'

export default function Login() {
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [show, setShow] = useState(false)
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
    if (!form.email || !form.password) return toast.error('Email dan password wajib diisi.')
    setLoading(true)
    try {
      const loggedUser = await login(form.email, form.password)
      toast.success('Selamat datang, ' + loggedUser.name + '!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login gagal.')
    } finally {
      setLoading(false)
    }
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
          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-white text-xl">AduIn</span>
            </div>
          </div>
          
          <div className="relative z-10">
            <h1 className="text-5xl font-bold text-white leading-tight mb-6">
              Suara Rakyat,<br />
              <span className="text-[#FFDBCA]">Aksi Nyata.</span>
            </h1>
            <p className="text-white/80 text-lg leading-relaxed max-w-md">
              Platform pengaduan masyarakat yang menghubungkan warga dengan pemerintah secara transparan dan akuntabel.
            </p>
          </div>
          
          <div className="relative z-10 text-white/40 text-sm">
            © 2024 AduIn — SMK Taruna Bhakti
          </div>
        </div>
      </div>

      {/* RIGHT SIDE - Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 bg-[#F07D38] rounded-xl flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-[#F07D38] text-lg">AduIn</span>
          </div>

          {/* Header */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Masuk ke Akun</h2>
            <p className="text-slate-500">Belum punya akun?{' '}
              <Link to="/register" className="text-[#F07D38] font-semibold hover:underline">Daftar sekarang</Link>
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="nama@email.com"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#F07D38] focus:ring-1 focus:ring-[#F07D38]"
                autoComplete="email"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Masukkan password"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#F07D38] focus:ring-1 focus:ring-[#F07D38] pr-12"
                />
                <button 
                  type="button" 
                  onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Forgot Password & Login Button - DIUBAH */}
            <div className="flex items-center justify-between">
              <Link 
                to="/forgot-password" 
                className="text-sm text-[#F07D38] font-semibold hover:underline"
              >
                Lupa password?
              </Link>
              <button 
                type="submit" 
                disabled={loading} 
                className="bg-[#F07D38] text-white font-semibold px-6 py-2 rounded-lg hover:bg-[#e06d2e] transition-colors flex items-center gap-2"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <><LogIn className="w-5 h-5" />Masuk</>
                )}
              </button>
            </div>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-sm text-slate-400">ATAU AKSES CEPAT</span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          {/* Demo Accounts */}
          <div className="space-y-4">
            <div className="p-4 bg-[#FFF7ED] rounded-xl border border-[#FEE3D5]">
              <p className="text-xs font-semibold text-[#F07D38] mb-3">Akun Demo:</p>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="font-medium text-slate-700">User:</span>
                  <span className="text-slate-500 ml-2">supri@gmail.com / 123456</span>
                </div>
                <div>
                  <span className="font-medium text-slate-700">Admin:</span>
                  <span className="text-slate-500 ml-2">adminn@pengaduan.id / admin123</span>
                </div>
                <div>
                  <span className="font-medium text-slate-700">Super Admin:</span>
                  <span className="text-slate-500 ml-2">superadminn@pengaduan.id / superadmin123</span>
                </div>
              </div>
            </div>
          </div>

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