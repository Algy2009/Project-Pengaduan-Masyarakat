import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Building2,
  FileText,
  Zap,
  Users,
  ArrowRight,
  BarChart2,
  MessageCircle,
  Clock,
  ChevronDown
} from 'lucide-react'
import api from '../utils/api'

const features = [
  {
    icon: FileText,
    title: 'Lapor Mudah',
    desc: 'Kirim laporan pengaduan dengan foto dan lokasi hanya dalam beberapa langkah.'
  },
  {
    icon: Clock,
    title: 'Pantau Real-time',
    desc: 'Lacak status laporan kamu dari pending hingga selesai dengan timeline lengkap.'
  },
  {
    icon: MessageCircle,
    title: 'Komunikasi Dua Arah',
    desc: 'Komentari laporan dan diskusikan langsung dengan admin terkait.'
  },
  {
    icon: BarChart2,
    title: 'Statistik Terbuka',
    desc: 'Data pengaduan tersaji dalam grafik yang informatif dan transparan.'
  },
  {
    icon: Zap,
    title: 'Penanganan Cepat',
    desc: 'Laporan ditinjau dan ditindaklanjuti oleh admin dalam 1x24 jam.'
  },
  {
    icon: Users,
    title: 'Komunitas Aktif',
    desc: 'Bergabung bersama ribuan warga yang peduli lingkungan sekitar.'
  },
]

const steps = [
  {
    num: '01',
    title: 'Daftar Akun',
    desc: 'Buat akun gratis dengan email kamu.'
  },
  {
    num: '02',
    title: 'Buat Laporan',
    desc: 'Isi form laporan dengan lengkap dengan foto dan lokasi yang jelas.'
  },
  {
    num: '03',
    title: 'Pantau Status',
    desc: 'Ikuti perkembangan laporan lewat timeline.'
  },
  {
    num: '04',
    title: 'Masalah Selesai',
    desc: 'Admin menindaklanjuti dan laporan terselesaikan.'
  },
]

export default function LandingPage() {
  const [stats, setStats] = useState({ total: 0, resolved: 0, users: 0 })
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/stats')
        const s = response.data.data?.summary

        if (s) {
          setStats({
            total: s.total,
            resolved: s.resolved,
            users: s.total_users
          })
        }
      } catch (error) {
        console.log('Stats fetch error:', error)

        setStats({
          total: 50,
          resolved: 30,
          users: 20
        })
      }
    }

    fetchStats()

    const onScroll = () => setScrolled(window.scrollY > 20)

    window.addEventListener('scroll', onScroll)

    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">

      {/* Navbar */}
      <nav
        className={
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300 ' +
          (scrolled
            ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-100'
            : 'bg-transparent')
        }
      >
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">

          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-[#F07D38] rounded-xl flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>

            <span className="font-bold text-[#F07D38] text-lg">
              AduIn
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="bg-[#F07D38] text-white rounded-lg font-semibold hover:bg-[#e06d2e] transition-colors text-sm py-2 px-5"
            >
              Masuk
            </Link>

            <Link
              to="/register"
              className="bg-[#F07D38] text-white rounded-lg font-semibold hover:bg-[#e06d2e] transition-colors text-sm py-2 px-5"
            >
              Daftar Gratis
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">

        {/* Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('/image/screen.png')"
          }}
        />

        {/* Overlay */}
        <div className="absolute inset-0 bg-black/50" />

        {/* Bottom Gradient */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent" />

        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">

          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2 mb-8">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />

            <span className="text-white/80 text-sm font-medium">
              Sistem Aktif — SMK Taruna Bhakti 2025/2026
            </span>
          </div>

          <h1 className="text-5xl lg:text-7xl font-bold text-white leading-tight mb-6">
            Warga Bicara,
            <br />
            <span className="text-[#FFDBCA]">
              Sistem Bergerak.
            </span>
          </h1>

          <p className="text-[#FFDBCA] text-lg lg:text-xl leading-relaxed max-w-2xl mx-auto mb-10">
            Platform untuk Jembatan aspirasi dan wujudkan perubahan nyata.
            Cepat, terbuka, dan bisa dipercaya.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">

            <Link
              to="/register"
              className="bg-white text-[#F07D38] font-bold px-8 py-4 rounded-xl hover:bg-gray-100 transition-all shadow-xl hover:shadow-2xl flex items-center justify-center gap-2 text-lg"
            >
              Lapor Sekarang
              <ArrowRight className="w-5 h-5" />
            </Link>

            <Link
              to="/login"
              className="border-2 border-white/30 text-white font-semibold px-8 py-4 rounded-xl hover:bg-white/10 transition-all flex items-center justify-center gap-2"
            >
              Sudah Punya Akun
            </Link>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap justify-center gap-12 mt-16">

            <div className="text-center">
              <div className="text-4xl font-bold text-white">
                {stats.total}
              </div>

              <div className="text-[#f47439] text-sm mt-1">
                Total Laporan
              </div>
            </div>

            <div className="text-center">
              <div className="text-4xl font-bold text-white">
                {stats.resolved}
              </div>

              <div className="text-[#f47439] text-sm mt-1">
                Terselesaikan
              </div>
            </div>

            <div className="text-center">
              <div className="text-4xl font-bold text-white">
                {stats.users}
              </div>

              <div className="text-[#f47439] text-sm mt-1">
                Warga Aktif
              </div>
            </div>

          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <ChevronDown className="w-6 h-6 text-white/50" />
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6 bg-white">
        <div className="max-w-6xl mx-auto">

          <div className="text-center mb-16">
            <p className="text-[#F07D38] font-semibold text-sm uppercase tracking-widest mb-3">
              Fitur Unggulan
            </p>

            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Semua yang kamu butuhkan
            </h2>

            <p className="text-slate-500 text-lg max-w-xl mx-auto">
              Platform yang lengkap untuk menyampaikan dan memantau pengaduan masyarakat.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div
                key={i}
                className="group p-6 rounded-2xl border border-slate-100 hover:border-[#F07D38] hover:shadow-lg hover:-translate-y-1 transition-all duration-300 bg-white"
              >
                <div className="w-12 h-12 bg-[#FFF7ED] group-hover:bg-[#F07D38] rounded-2xl flex items-center justify-center mb-4 transition-all duration-300">
                  <f.icon className="w-6 h-6 text-[#F07D38] group-hover:text-white transition-colors duration-300" />
                </div>

                <h3 className="font-bold text-slate-900 text-lg mb-2">
                  {f.title}
                </h3>

                <p className="text-slate-500 text-sm leading-relaxed">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-6 bg-white">
        <div className="max-w-5xl mx-auto">

          <div className="text-center mb-16">
            <p className="text-[#F07D38] font-semibold text-sm uppercase tracking-widest mb-3">
              Cara Kerja
            </p>

            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Dalam 4 Langkah Mudah
            </h2>

            <p className="text-slate-500 text-lg max-w-xl mx-auto">
              Proses sederhana untuk menyampaikan aspirasi Anda
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-6 border border-[#FEE3D5] shadow-sm hover:shadow-md hover:border-[#F07D38] transition-all duration-300 group"
              >
                <div className="text-3xl font-bold text-[#FEE3D5] group-hover:text-[#F07D38] transition-colors mb-3">
                  {s.num}
                </div>

                <h3 className="font-bold text-slate-900 mb-2">
                  {s.title}
                </h3>

                <p className="text-slate-500 text-sm">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

        {/* CTA */}
        <section className="py-24 px-6">
          <div className="max-w-5xl mx-auto text-center">

            <div className="relative rounded-3xl p-16 overflow-hidden">

              <div className="absolute inset-0">
                <img
                  src="/image/screen.png"
                  alt="CTA background"
                  className="w-full h-full object-cover"
                />

                <div className="absolute inset-0 bg-black/60" />
              </div>

              <div className="relative z-10">

                <h2 className="text-5xl lg:text-6xl font-bold text-white mb-6">
                  Siap membuat perubahan?
                </h2>

                <p className="text-white/80 text-xl mb-10 max-w-2xl mx-auto">
                  Satu laporan anda bisa menyelamatkan lingkungan, meningkatkan pelayanan publik, dan membangun bangsa yang lebih transparan.
                </p>

                <Link
                  to="/register"
                  className="inline-flex items-center gap-3 font-bold px-10 py-5 rounded-xl transition-all shadow-lg text-xl"
                  style={{
                    backgroundColor: '#F07D38',
                    color: 'white'
                  }}
                >
                  Daftar Gratis Sekarang
                  <ArrowRight className="w-6 h-6" />
                </Link>

              </div>
            </div>
          </div>
        </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-slate-100">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">

          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-[#F07D38] rounded-lg flex items-center justify-center">
              <Building2 className="w-4 h-4 text-white" />
            </div>

            <span className="font-bold text-[#F07D38]">
              AduIn
            </span>
          </div>

          <p className="text-slate-400 text-sm text-center">
            © 2026 AduIn — SMK Taruna Bhakti. Uji Kompetensi RPL 2025/2026.
          </p>

          <div className="flex gap-4 text-sm">
            <Link
              to="/login"
              className="text-black hover:text-[#F07D38] transition-colors"
            >
              Masuk
            </Link>

            <Link
              to="/register"
              className="text-slate-400 hover:text-[#F07D38] transition-colors"
            >
              Daftar
            </Link>
          </div>

        </div>
      </footer>

    </div>
  )
}