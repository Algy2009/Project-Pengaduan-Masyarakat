import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Layout from '../components/Layout'
import StatusBadge from '../components/StatusBadge'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { FileText, PlusCircle, Search, Filter, Loader2, ChevronLeft, ChevronRight, Trash2, Eye } from 'lucide-react'

const STATUS_OPTIONS = ['', 'pending', 'approved', 'in_progress', 'resolved', 'rejected']
const STATUS_LABELS  = { '': 'Semua Status', pending: 'Menunggu', approved: 'Diterima', in_progress: 'Diproses', resolved: 'Selesai', rejected: 'Ditolak' }

export default function LaporanList() {
  const { user } = useAuth()
  const isAdmin = ['admin', 'super_admin'].includes(user?.role)

  const [data, setData]         = useState([])
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [status, setStatus]     = useState('')
  const [page, setPage]         = useState(1)
  const [pagination, setPagination] = useState({})
  const [categories, setCategories] = useState([])
  const [catId, setCatId]       = useState('')

  const fetchData = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page, limit: 10 })
      if (search) params.append('search', search)
      if (status) params.append('status', status)
      if (catId)  params.append('category_id', catId)
      const { data: res } = await api.get('/laporan?' + params.toString())
      setData(res.data || [])
      setPagination(res.pagination || {})
    } catch { toast.error('Gagal memuat laporan.') }
    finally { setLoading(false) }
  }

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data.data || []))
  }, [])

  useEffect(() => { fetchData() }, [page, status, catId])

  const handleSearch = (e) => { e.preventDefault(); setPage(1); fetchData() }

  const handleDelete = async (id) => {
    if (!confirm('Yakin hapus laporan ini?')) return
    try {
      await api.delete('/laporan/' + id)
      toast.success('Laporan dihapus.')
      fetchData()
    } catch (err) { toast.error(err.response?.data?.message || 'Gagal menghapus.') }
  }

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6 animate-fade-up">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {isAdmin ? 'Semua Laporan' : 'Laporan Saya'}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            {pagination.total || 0} laporan ditemukan
          </p>
        </div>
        {!isAdmin && (
          <Link to="/laporan/buat" className="btn-primary flex items-center gap-2">
            <PlusCircle className="w-4 h-4" /> Buat Laporan
          </Link>
        )}
      </div>

      {/* Filter */}
      <div className="card mb-6 animate-fade-up" style={{ animationDelay: '0.1s' }}>
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Cari judul laporan..."
              className="input-field pl-10"
            />
          </div>
          <select value={status} onChange={e => { setStatus(e.target.value); setPage(1) }}
            className="input-field sm:w-44">
            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select>
          <select value={catId} onChange={e => { setCatId(e.target.value); setPage(1) }}
            className="input-field sm:w-44">
            <option value="">Semua Kategori</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button type="submit" className="btn-primary flex items-center gap-2 justify-center">
            <Filter className="w-4 h-4" /> Filter
          </button>
        </form>
      </div>

      {/* Table */}
      <div className="card animate-fade-up" style={{ animationDelay: '0.2s' }}>
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
          </div>
        ) : data.length === 0 ? (
          <div className="text-center py-16">
            <FileText className="w-14 h-14 text-slate-200 mx-auto mb-3" />
            <p className="text-slate-400 font-medium">Tidak ada laporan</p>
          </div>
        ) : (
          <>
            {/* Desktop */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left py-3 px-4 font-semibold text-slate-500">#</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-500">Judul</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-500">Kategori</th>
                    {isAdmin && <th className="text-left py-3 px-4 font-semibold text-slate-500">Pelapor</th>}
                    <th className="text-left py-3 px-4 font-semibold text-slate-500">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-500">Tanggal</th>
                    <th className="py-3 px-4" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {data.map((l, i) => (
                    <tr key={l.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 text-slate-400">{(page - 1) * 10 + i + 1}</td>
                      <td className="py-3 px-4 font-medium text-slate-800 max-w-[200px]">
                        <p className="truncate">{l.title}</p>
                        {l.location && <p className="text-xs text-slate-400 truncate">{l.location}</p>}
                      </td>
                      <td className="py-3 px-4 text-slate-500">{l.category_name}</td>
                      {isAdmin && <td className="py-3 px-4 text-slate-500">{l.user_name}</td>}
                      <td className="py-3 px-4"><StatusBadge status={l.status} /></td>
                      <td className="py-3 px-4 text-slate-400 text-xs">{new Date(l.created_at).toLocaleDateString('id-ID')}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <Link to={'/laporan/' + l.id}
                            className="p-1.5 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                            <Eye className="w-4 h-4" />
                          </Link>
                          {(l.user_id === user?.id || isAdmin) && l.status === 'pending' && (
                            <button onClick={() => handleDelete(l.id)}
                              className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile */}
            <div className="md:hidden space-y-3">
              {data.map(l => (
                <div key={l.id} className="p-4 bg-slate-50 rounded-xl">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className="font-semibold text-slate-800 text-sm line-clamp-1">{l.title}</p>
                    <StatusBadge status={l.status} />
                  </div>
                  <p className="text-xs text-slate-400 mb-3">{l.category_name} • {new Date(l.created_at).toLocaleDateString('id-ID')}</p>
                  <div className="flex gap-2">
                    <Link to={'/laporan/' + l.id} className="text-xs btn-ghost py-1.5 px-3">Lihat Detail</Link>
                    {(l.user_id === user?.id || isAdmin) && l.status === 'pending' && (
                      <button onClick={() => handleDelete(l.id)} className="text-xs text-red-500 hover:bg-red-50 py-1.5 px-3 rounded-lg">Hapus</button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-4">
                <p className="text-sm text-slate-400">Halaman {page} dari {pagination.totalPages}</p>
                <div className="flex gap-2">
                  <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                    className="p-2 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 transition-colors">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button disabled={page >= pagination.totalPages} onClick={() => setPage(p => p + 1)}
                    className="p-2 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 transition-colors">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {!isAdmin && (
        <Link to="/laporan/buat"
          className="sm:hidden fixed bottom-6 right-6 w-14 h-14 bg-primary-600 rounded-full shadow-lg flex items-center justify-center text-white z-20">
          <PlusCircle className="w-7 h-7" />
        </Link>
      )}
    </Layout>
  )
}
