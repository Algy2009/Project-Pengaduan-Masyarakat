import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Layout from '../components/Layout'
import StatusBadge from '../components/StatusBadge'
import api from '../utils/api'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend
} from 'recharts'

import {
  NotebookText,
  Clock,
  CheckCircle,
  Users,
  TrendingUp,
  Plus,
  ArrowRight,
  Loader2,
  BarChart2
} from 'lucide-react'

const COLORS = ['#F97316', '#FB923C', '#FDBA74', '#FED7AA', '#FFEDD5']

const STATUS_LABELS = {
  pending: 'Menunggu',
  approved: 'Diterima',
  in_progress: 'Diproses',
  resolved: 'Selesai',
  rejected: 'Ditolak',
}

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300">

    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-5 ${color}`}>
      <Icon className="w-7 h-7 text-white" />
    </div>

    <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
      {label}
    </p>

    <h2 className="text-4xl font-bold text-slate-900 mt-2">
      {value ?? 0}
    </h2>
  </div>
)

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-orange-100 shadow-xl rounded-2xl px-4 py-3">
        <p className="text-sm font-semibold text-slate-700 mb-1">
          {label}
        </p>

        <p className="text-orange-500 font-bold text-sm">
          {payload[0].value} laporan
        </p>
      </div>
    )
  }

  return null
}

export default function Dashboard() {
  const { user } = useAuth()

  const isAdmin = ['admin', 'super_admin'].includes(user?.role)

  const [stats, setStats] = useState(null)
  const [laporan, setLaporan] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [statsRes, laporanRes] = await Promise.all([
          api.get('/stats'),
          api.get('/laporan?limit=5'),
        ])

        setStats(statsRes.data.data)
        setLaporan(laporanRes.data.data || [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchAll()
  }, [])

  const pieData =
    stats?.byStatus?.map((s) => ({
      name: STATUS_LABELS[s.status] || s.status,
      value: parseInt(s.total),
    })) || []

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-40">
          <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="min-h-screen bg-[#F5F7FB] p-6 lg:p-8">



        {/* WELCOME */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-slate-900">
            Selamat datang, {user?.name?.split(' ')[0]}! 👋
          </h1>

          <p className="text-slate-500 mt-2 text-lg">
            Kelola dan pantau semua laporan masyarakat secara real-time.
          </p>
        </div>

        {/* STAT */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">

          <StatCard
            icon={NotebookText}
            label="Total Laporan"
            value={stats?.summary?.total}
            color="bg-orange-500"
          />

          <StatCard
            icon={Clock}
            label="Menunggu"
            value={stats?.summary?.pending}
            color="bg-amber-500"
          />

          <StatCard
            icon={CheckCircle}
            label="Selesai"
            value={stats?.summary?.resolved}
            color="bg-green-500"
          />

          <StatCard
            icon={Users}
            label="Total Warga"
            value={stats?.summary?.total_users}
            color="bg-slate-500"
          />
        </div>

        {/* CHARTS */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">

          {/* BAR */}
          <div className="xl:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm p-6">

            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center">
                <BarChart2 className="w-6 h-6 text-orange-500" />
              </div>

              <div>
                <h2 className="font-bold text-slate-900 text-lg">
                  Laporan per Kategori
                </h2>

                <p className="text-sm text-slate-400">
                  Statistik kategori laporan masyarakat
                </p>
              </div>
            </div>

            {stats?.byCategory?.length > 0 ? (
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={stats.byCategory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />

                  <XAxis
                    dataKey="category"
                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                  />

                  <Tooltip content={<CustomTooltip />} />

                  <Bar
                    dataKey="total"
                    radius={[10, 10, 0, 0]}
                  >
                    {stats.byCategory.map((_, i) => (
                      <Cell
                        key={i}
                        fill={COLORS[i % COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[320px] flex items-center justify-center text-slate-300">
                Belum ada data
              </div>
            )}
          </div>

          {/* PIE */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">

            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-orange-500" />
              </div>

              <div>
                <h2 className="font-bold text-slate-900 text-lg">
                  Distribusi Status
                </h2>

                <p className="text-sm text-slate-400">
                  Persentase status laporan
                </p>
              </div>
            </div>

            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>

                  <Pie
                    data={pieData}
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((_, i) => (
                      <Cell
                        key={i}
                        fill={COLORS[i % COLORS.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />

                  <Legend
                    iconType="circle"
                    formatter={(value) => (
                      <span className="text-sm text-slate-600">
                        {value}
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[320px] flex items-center justify-center text-slate-300">
                Belum ada data
              </div>
            )}
          </div>
        </div>

        {/* LINE CHART */}
        {isAdmin && (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 mb-8">

            <div className="flex items-center gap-3 mb-6">

              <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-orange-500" />
              </div>

              <div>
                <h2 className="font-bold text-slate-900 text-lg">
                  Tren Laporan 6 Bulan Terakhir
                </h2>

                <p className="text-sm text-slate-400">
                  Grafik perkembangan laporan masyarakat
                </p>
              </div>
            </div>

            {stats?.byMonth?.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={stats.byMonth}>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#F1F5F9"
                  />

                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                  />

                  <Tooltip content={<CustomTooltip />} />

                  <Line
                    type="monotone"
                    dataKey="total"
                    stroke="#F97316"
                    strokeWidth={4}
                    dot={{
                      fill: '#F97316',
                      r: 5,
                    }}
                    activeDot={{
                      r: 8,
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-slate-300">
                Belum ada data
              </div>
            )}
          </div>
        )}

        {/* LAPORAN */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">

          <div className="flex items-center justify-between mb-6">

            <div className="flex items-center gap-3">

              <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center">
                <NotebookText className="w-6 h-6 text-orange-500" />
              </div>

              <div>
                <h2 className="font-bold text-slate-900 text-lg">
                  Laporan Terbaru
                </h2>

                <p className="text-sm text-slate-400">
                  Daftar laporan terbaru masyarakat
                </p>
              </div>
            </div>

            <Link
              to="/laporan"
              className="text-orange-500 font-semibold flex items-center gap-1 hover:underline"
            >
              Lihat semua
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {laporan.length === 0 ? (
            <div className="py-20 text-center text-slate-300">
              Belum ada laporan
            </div>
          ) : (
            <div className="overflow-x-auto">

              <table className="w-full">

                <thead>
                  <tr className="border-b border-slate-100">

                    <th className="text-left py-4 text-sm text-slate-400">
                      Judul
                    </th>

                    <th className="text-left py-4 text-sm text-slate-400">
                      Kategori
                    </th>

                    {isAdmin && (
                      <th className="text-left py-4 text-sm text-slate-400">
                        Pelapor
                      </th>
                    )}

                    <th className="text-left py-4 text-sm text-slate-400">
                      Status
                    </th>

                    <th className="text-left py-4 text-sm text-slate-400">
                      Tanggal
                    </th>

                    <th />
                  </tr>
                </thead>

                <tbody>

                  {laporan.map((l) => (
                    <tr
                      key={l.id}
                      className="border-b border-slate-50 hover:bg-orange-50 transition-colors"
                    >

                      <td className="py-5 font-semibold text-slate-800">
                        {l.title}
                      </td>

                      <td className="py-5 text-slate-500">
                        {l.category_name}
                      </td>

                      {isAdmin && (
                        <td className="py-5 text-slate-500">
                          {l.user_name}
                        </td>
                      )}

                      <td className="py-5">
                        <StatusBadge status={l.status} />
                      </td>

                      <td className="py-5 text-slate-400">
                        {new Date(l.created_at).toLocaleDateString('id-ID')}
                      </td>

                      <td className="py-5">
                        <Link
                          to={`/laporan/${l.id}`}
                          className="text-orange-500 font-semibold hover:underline"
                        >
                          Detail
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* FLOAT BUTTON */}
        {!isAdmin && (
          <Link
            to="/laporan/buat"
            className="fixed bottom-8 right-8 w-16 h-16 rounded-full bg-orange-500 shadow-2xl text-white flex items-center justify-center hover:scale-105 transition-all z-50"
          >
            <Plus className="w-8 h-8" />
          </Link>
        )}
      </div>
    </Layout>
  )
}