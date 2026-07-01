import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Layout from '../components/Layout'
import StatusBadge from '../components/StatusBadge'
import api from '../utils/api'
import toast from 'react-hot-toast'
import {
  ArrowLeft, MapPin, Calendar, User, Tag, Send,
  Loader2, Edit2, CheckCircle, Clock, CheckCheck,
  XCircle, AlertCircle, ThumbsUp, Download,
} from 'lucide-react'

const STATUS_OPTIONS = ['pending','approved','in_progress','resolved','rejected']
const STATUS_LABELS  = { pending:'Menunggu', approved:'Diterima', in_progress:'Diproses', resolved:'Selesai', rejected:'Ditolak' }

const timelineIcon = {
  pending:     { icon: Clock,       color: 'bg-yellow-400' },
  approved:    { icon: ThumbsUp,    color: 'bg-blue-500' },
  in_progress: { icon: AlertCircle, color: 'bg-purple-500' },
  resolved:    { icon: CheckCheck,  color: 'bg-green-500' },
  rejected:    { icon: XCircle,     color: 'bg-red-400' },
}



export default function LaporanDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const isAdmin = ['admin','super_admin'].includes(user?.role)

  const [laporan, setLaporan]   = useState(null)
  const [timeline, setTimeline] = useState([])
  const [loading, setLoading]   = useState(true)
  const [comment, setComment]   = useState('')
  const [sending, setSending]   = useState(false)
  const [statusForm, setStatusForm] = useState({ status: '', admin_note: '' })
  const [updating, setUpdating] = useState(false)
  const [showStatusForm, setShowStatusForm] = useState(false)

const fetchData = useCallback(async () => {
  try {
    const [laporanRes, timelineRes] = await Promise.all([
      api.get('/laporan/' + id),
      api.get('/laporan/' + id + '/timeline'),
    ])

    setLaporan(laporanRes.data.data)

    setStatusForm({
      status: laporanRes.data.data.status,
      admin_note: laporanRes.data.data.admin_note || ''
    })

    setTimeline(timelineRes.data.data || [])
  } catch {
    toast.error('Laporan tidak ditemukan.')
    navigate('/laporan')
  } finally {
    setLoading(false)
  }
}, [id, navigate])

useEffect(() => {
  const loadData = async () => {
    await fetchData()
  }

  loadData()
}, [fetchData])


  const sendComment = async (e) => {
    e.preventDefault()
    if (!comment.trim()) return
    setSending(true)
    try {
      await api.post('/laporan/' + id + '/comments', { content: comment })
      setComment('')
      toast.success('Komentar dikirim.')
      fetchData()
    } catch { toast.error('Gagal mengirim komentar.') }
    finally { setSending(false) }
  }

  const deleteComment = async (cid) => {
    if (!confirm('Hapus komentar ini?')) return
    try {
      await api.delete('/comments/' + cid)
      toast.success('Komentar dihapus.')
      fetchData()
    } catch { toast.error('Gagal menghapus.') }
  }

  const updateStatus = async (e) => {
    e.preventDefault()
    setUpdating(true)
    try {
      await api.patch('/laporan/' + id + '/status', statusForm)
      toast.success('Status berhasil diperbarui.')
      setShowStatusForm(false)
      fetchData()
    } catch { toast.error('Gagal update status.') }
    finally { setUpdating(false) }
  }

  if (loading) return (
    <Layout>
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
      </div>
    </Layout>
  )

  if (!laporan) return null

  const downloadPdf = async () => {
  try {
    const response = await api.get(
      '/laporan/' + laporan.id + '/pdf',
      {
        responseType: 'blob'
      }
    )

    const url = window.URL.createObjectURL(
      new Blob([response.data])
    )

    const link = document.createElement('a')
    link.href = url
    link.setAttribute(
      'download',
      `laporan-${laporan.id}.pdf`
    )

    document.body.appendChild(link)
    link.click()
    link.remove()

    window.URL.revokeObjectURL(url)
} catch {
  toast.error('Gagal download PDF.')
}
}

  return (
    <Layout>
      <div className="max-w-3xl mx-auto animate-fade-up">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-slate-700 mb-6 text-sm font-medium">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </button>

        {/* Main card */}
        <div className="card mb-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <h1 className="font-display text-xl font-bold text-slate-900 leading-tight">{laporan.title}</h1>
            <StatusBadge status={laporan.status} />
          </div>

          <div className="flex flex-wrap gap-4 text-sm text-slate-500 mb-5">
            <span className="flex items-center gap-1.5"><User className="w-4 h-4" />{laporan.user_name}</span>
            <span className="flex items-center gap-1.5"><Tag className="w-4 h-4" />{laporan.category_name}</span>
            {laporan.location && <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" />{laporan.location}</span>}
            <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" />{new Date(laporan.created_at).toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric' })}</span>
          </div>

          <img
            src={`http://localhost:3000/uploads/images/${laporan.image}`}
            alt="bukti"
            className="w-full max-h-72 object-cover rounded-xl mb-5 border border-slate-100"
          />

          <p className="text-slate-700 leading-relaxed whitespace-pre-line">{laporan.description}</p>

          {laporan.admin_note && (
            <div className="mt-5 p-4 bg-blue-50 border border-blue-100 rounded-xl">
              <p className="text-xs font-semibold text-blue-700 mb-1">Catatan Admin</p>
              <p className="text-sm text-blue-800">{laporan.admin_note}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-2 mt-5 pt-5 border-t border-slate-100">
            {laporan.user_id === user?.id && laporan.status === 'pending' && (
              <Link to={'/laporan/' + id + '/edit'} className="btn-ghost flex items-center gap-2 text-sm py-2">
                <Edit2 className="w-4 h-4" /> Edit Laporan
              </Link>
            )}
            {isAdmin && (
              <button onClick={() => setShowStatusForm(!showStatusForm)}
                className="btn-primary flex items-center gap-2 text-sm py-2">
                <CheckCircle className="w-4 h-4" /> Update Status
              </button>
            )}

            <button
  onClick={downloadPdf}
  className="btn-ghost flex items-center gap-2 text-sm py-2"
>
  <Download className="w-4 h-4" />
  Download PDF
</button>
          </div>

          {isAdmin && showStatusForm && (
            <form onSubmit={updateStatus} className="mt-4 p-4 bg-slate-50 rounded-xl space-y-3 border border-slate-200">
              <p className="font-semibold text-sm text-slate-700">Update Status Laporan</p>
              <select value={statusForm.status} onChange={e => setStatusForm({ ...statusForm, status: e.target.value })}
                className="input-field">
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
              </select>
              <textarea value={statusForm.admin_note} onChange={e => setStatusForm({ ...statusForm, admin_note: e.target.value })}
                placeholder="Catatan admin (opsional)..." rows={3} className="input-field resize-none" />
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowStatusForm(false)} className="btn-ghost text-sm py-2 flex-1">Batal</button>
                <button type="submit" disabled={updating} className="btn-primary text-sm py-2 flex-1 flex items-center justify-center gap-2">
                  {updating ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Simpan'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Timeline */}
        <div className="card mb-6">
          <div className="flex items-center gap-2 mb-6">
            <Clock className="w-5 h-5 text-primary-600" />
            <h2 className="font-display font-bold text-slate-900">Riwayat Status</h2>
          </div>

          {timeline.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="w-10 h-10 text-slate-200 mx-auto mb-2" />
              <p className="text-slate-400 text-sm">Belum ada perubahan status.</p>
            </div>
          ) : (
            <div className="relative">
              {/* Vertical line */}
              <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-slate-100" />

              <div className="space-y-6">
                {/* Initial pending */}
                <div className="flex gap-4 relative">
                  <div className="w-10 h-10 rounded-full bg-yellow-400 flex items-center justify-center flex-shrink-0 z-10 shadow-sm">
                    <Clock className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 pt-1.5">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-semibold text-sm text-slate-800">Laporan Dibuat</span>
                      <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-medium">Menunggu</span>
                    </div>
                    <p className="text-xs text-slate-400">{new Date(laporan.created_at).toLocaleString('id-ID')}</p>
                    <p className="text-sm text-slate-500 mt-1">Laporan berhasil dikirim dan menunggu review admin.</p>
                  </div>
                </div>

                {timeline.map((t) => {
                  const cfg = timelineIcon[t.status] || { icon: Clock, color: 'bg-slate-400' }
                  const IconComp = cfg.icon
                  return (
                    <div key={t.id} className="flex gap-4 relative">
                      <div className={'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 z-10 shadow-sm ' + cfg.color}>
                        <IconComp className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 pt-1.5">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="font-semibold text-sm text-slate-800">{STATUS_LABELS[t.status]}</span>
                          <span className="text-xs text-slate-400">oleh {t.user_name}</span>
                          {t.user_role !== 'user' && (
                            <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">Admin</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mb-1">{new Date(t.created_at).toLocaleString('id-ID')}</p>
                        {t.note && <p className="text-sm text-slate-600 bg-slate-50 rounded-lg px-3 py-2">{t.note}</p>}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Comments */}
        <div className="card">
          <h2 className="font-display font-bold text-slate-900 mb-5">
            Komentar ({laporan.comments?.length || 0})
          </h2>

          <div className="space-y-4 mb-6">
            {laporan.comments?.length === 0 && (
              <p className="text-slate-400 text-sm text-center py-6">Belum ada komentar.</p>
            )}
            {laporan.comments?.map(c => (
              <div key={c.id} className="flex gap-3">
                <div className={'w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0 ' +
                  (c.user_role === 'user' ? 'bg-primary-500' : 'bg-amber-500')}>
                  {c.user_name?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-sm text-slate-800">{c.user_name}</span>
                    {c.user_role !== 'user' && (
                      <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">Admin</span>
                    )}
                    <span className="text-xs text-slate-400">{new Date(c.created_at).toLocaleDateString('id-ID')}</span>
                  </div>
                  <p className="text-sm text-slate-700 bg-slate-50 rounded-xl px-4 py-3">{c.content}</p>
                  {(c.user_id === user?.id || isAdmin) && (
                    <button onClick={() => deleteComment(c.id)} className="text-xs text-red-400 hover:text-red-600 mt-1 ml-1">Hapus</button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={sendComment} className="flex gap-3">
            <div className="w-9 h-9 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 flex gap-2">
              <input value={comment} onChange={e => setComment(e.target.value)}
                placeholder="Tulis komentar..." className="input-field flex-1" />
              <button type="submit" disabled={sending || !comment.trim()}
                className="btn-primary px-4 flex items-center gap-2">
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  )
}
