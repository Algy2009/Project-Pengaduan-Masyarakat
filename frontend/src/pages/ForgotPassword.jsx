import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Building2, Mail, ArrowLeft, Send } from 'lucide-react'
import api from '../utils/api'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email) return toast.error('Email wajib diisi.')
    
    setLoading(true)
    try {
      // Panggil API forgot password
      await api.post('/forgot-password', { email })
      setSubmitted(true)
      toast.success('Link reset password telah dikirim ke email Anda!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Email tidak ditemukan.')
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
              <span className="font-bold text-white text-xl">Aduin</span>
            </div>
          </div>
          
          <div className="relative z-10">
            <h1 className="text-5xl font-bold text-white leading-tight mb-6">
              Lupa Password?<br />
              <span className="text-[#FFDBCA]">Tenang, Kami Bantu.</span>
            </h1>
            <p className="text-white/80 text-lg leading-relaxed max-w-md">
              Masukkan email Anda, kami akan mengirimkan link untuk mereset password.
            </p>
          </div>
          
          <div className="relative z-10 text-white/40 text-sm">
            © 2024 Aduin — SMK Taruna Bhakti
          </div>
        </div>
      </div>

      {/* RIGHT SIDE - Forgot Password Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 bg-[#F07D38] rounded-xl flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-[#F07D38] text-lg">Aduin</span>
          </div>

          {/* Back to Login */}
          <Link 
            to="/login" 
            className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-[#F07D38] transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Login
          </Link>

          {/* Header */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Lupa Password?</h2>
            <p className="text-slate-500">
              Masukkan email terdaftar Anda, kami akan mengirimkan instruksi reset password.
            </p>
          </div>

          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-[#F07D38] focus:ring-1 focus:ring-[#F07D38]"
                    autoComplete="email"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading} 
                className="w-full bg-[#F07D38] text-white font-semibold py-2 rounded-lg hover:bg-[#e06d2e] transition-colors flex items-center justify-center gap-2"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <><Send className="w-5 h-5" />Kirim Instruksi</>
                )}
              </button>
            </form>
          ) : (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <Mail className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Cek Email Anda!</h3>
              <p className="text-slate-500">
                Kami telah mengirimkan link reset password ke <br />
                <span className="font-semibold text-[#F07D38]">{email}</span>
              </p>
              <button
                onClick={() => navigate('/login')}
                className="mt-4 bg-[#F07D38] text-white font-semibold px-6 py-2 rounded-lg hover:bg-[#e06d2e] transition-colors"
              >
                Kembali ke Login
              </button>
            </div>
          )}

          {/* Help Text */}
          <div className="mt-8 p-4 bg-[#FFF7ED] rounded-xl border border-[#FEE3D5]">
            <p className="text-xs text-slate-600 text-center">
              Tidak menerima email? Periksa folder Spam atau{' '}
              <Link to="/forgot-password" className="text-[#F07D38] font-semibold hover:underline">
                kirim ulang
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}