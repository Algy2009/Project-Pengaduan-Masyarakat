import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Layout from '../components/Layout'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { Send, Upload, X, ArrowLeft, Loader2 } from 'lucide-react'

export default function LaporanForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id

  const [form, setForm]         = useState({ title: '', description: '', category_id: '', location: '' })
  const [image, setImage]       = useState(null)
  const [preview, setPreview]   = useState(null)
  const [existingImg, setExistingImg] = useState(null)
  const [categories, setCategories]   = useState([])
  const [loading, setLoading]   = useState(false)
  const [fetching, setFetching] = useState(isEdit)

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data.data || []))
    if (isEdit) {
      api.get('/laporan/' + id).then(r => {
        const l = r.data.data
        setForm({ title: l.title, description: l.description, category_id: l.category_id, location: l.location || '' })
        if (l.image) setExistingImg('http://localhost:3001/uploads/images/' + l.image)
      }).catch(() => toast.error('Laporan tidak ditemukan.')).finally(() => setFetching(false))
    }
  }, [id])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleImage = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) return toast.error('Ukuran file maksimal 5MB.')
    setImage(file)
    setPreview(URL.createObjectURL(file))
  }

  const removeImage = () => { setImage(null); setPreview(null); setExistingImg(null) }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title || !form.description || !form.category_id) {
      return toast.error('Judul, deskripsi, dan kategori wajib diisi.')
    }
    setLoading(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      if (image) fd.append('image', image)

      if (isEdit) {
        await api.put('/laporan/' + id, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success('Laporan berhasil diperbarui.')
      } else {
        await api.post('/laporan', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success('Laporan berhasil dikirim!')
      }
      navigate('/laporan')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan laporan.')
    } finally {
      setLoading(false)
    }
  }

  if (fetching) return (
    <Layout>
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
      </div>
    </Layout>
  )

  return (
    <Layout>
      <div className="max-w-2xl mx-auto animate-fade-up">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-slate-700 mb-6 text-sm font-medium">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </button>

        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {isEdit ? 'Edit Laporan' : 'Buat Laporan Baru'}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            {isEdit ? 'Perbarui informasi laporan kamu.' : 'Sampaikan pengaduan kamu dengan detail yang jelas.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Judul Laporan <span className="text-red-400">*</span></label>
            <input name="title" value={form.title} onChange={handleChange}
              placeholder="Contoh: Jalan rusak di depan sekolah"
              className="input-field" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Kategori <span className="text-red-400">*</span></label>
            <select name="category_id" value={form.category_id} onChange={handleChange} className="input-field">
              <option value="">-- Pilih Kategori --</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Lokasi</label>
            <input name="location" value={form.location} onChange={handleChange}
              placeholder="Contoh: Jl. Merdeka No. 10, Jakarta"
              className="input-field" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Deskripsi <span className="text-red-400">*</span></label>
            <textarea name="description" value={form.description} onChange={handleChange}
              placeholder="Jelaskan masalah secara lengkap dan jelas..."
              rows={5} className="input-field resize-none" />
          </div>

          {/* Image upload */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Foto Bukti</label>
            {(preview || existingImg) ? (
              <div className="relative rounded-xl overflow-hidden border border-slate-200">
                <img src={preview || existingImg} alt="preview" className="w-full h-52 object-cover" />
                <button type="button" onClick={removeImage}
                  className="absolute top-2 right-2 w-8 h-8 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-black/80 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer hover:border-primary-400 hover:bg-primary-50 transition-all">
                <Upload className="w-8 h-8 text-slate-300 mb-2" />
                <span className="text-sm text-slate-400 font-medium">Klik untuk upload foto</span>
                <span className="text-xs text-slate-300 mt-1">JPG, PNG, WEBP — maks 5MB</span>
                <input type="file" accept="image/*" onChange={handleImage} className="hidden" />
              </label>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate(-1)} className="btn-ghost flex-1">
              Batal
            </button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {loading
                ? <Loader2 className="w-5 h-5 animate-spin" />
                : <><Send className="w-4 h-4" />{isEdit ? 'Simpan Perubahan' : 'Kirim Laporan'}</>}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  )
}
