import { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { Plus, Edit2, Trash2, Tag, X, Check, Loader2 } from 'lucide-react'

export default function Kategori() {
  const [data, setData]       = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm]       = useState({ name: '', description: '' })
  const [editId, setEditId]   = useState(null)
  const [saving, setSaving]   = useState(false)
  const [showForm, setShowForm] = useState(false)

  const fetch = async () => {
    try {
      const { data: res } = await api.get('/categories')
      setData(res.data || [])
    } catch { toast.error('Gagal memuat kategori.') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [])

  const openCreate = () => { setEditId(null); setForm({ name: '', description: '' }); setShowForm(true) }
  const openEdit = (cat) => { setEditId(cat.id); setForm({ name: cat.name, description: cat.description || '' }); setShowForm(true) }
  const closeForm = () => { setShowForm(false); setEditId(null); setForm({ name: '', description: '' }) }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return toast.error('Nama kategori wajib diisi.')
    setSaving(true)
    try {
      if (editId) {
        await api.put('/categories/' + editId, form)
        toast.success('Kategori diperbarui.')
      } else {
        await api.post('/categories', form)
        toast.success('Kategori ditambahkan.')
      }
      closeForm()
      fetch()
    } catch (err) { toast.error(err.response?.data?.message || 'Gagal menyimpan.') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Yakin hapus kategori ini? Semua laporan terkait mungkin terpengaruh.')) return
    try {
      await api.delete('/categories/' + id)
      toast.success('Kategori dihapus.')
      fetch()
    } catch (err) { toast.error(err.response?.data?.message || 'Gagal menghapus.') }
  }

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6 animate-fade-up">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Kategori Laporan</h1>
          <p className="text-slate-500 text-sm mt-1">{data.length} kategori tersedia</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Tambah
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="card mb-6 border-primary-200 border animate-fade-up">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-slate-900">{editId ? 'Edit Kategori' : 'Tambah Kategori'}</h2>
            <button onClick={closeForm} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Nama Kategori <span className="text-red-400">*</span></label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Contoh: Infrastruktur" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Deskripsi</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Deskripsi singkat kategori ini..." rows={3} className="input-field resize-none" />
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={closeForm} className="btn-ghost flex-1">Batal</button>
              <button type="submit" disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Check className="w-4 h-4" />Simpan</>}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* List */}
      <div className="card animate-fade-up" style={{ animationDelay: '0.1s' }}>
        {loading ? (
          <div className="flex items-center justify-center py-16"><Loader2 className="w-8 h-8 text-primary-400 animate-spin" /></div>
        ) : data.length === 0 ? (
          <div className="text-center py-16">
            <Tag className="w-12 h-12 text-slate-200 mx-auto mb-3" />
            <p className="text-slate-400">Belum ada kategori.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {data.map(cat => (
              <div key={cat.id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Tag className="w-5 h-5 text-[#FF8119]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-800">{cat.name}</p>
                  {cat.description && <p className="text-sm text-slate-400 truncate">{cat.description}</p>}
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(cat)} className="p-2 text-primary-500 hover:bg-primary-50 rounded-lg transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(cat.id)} className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}
