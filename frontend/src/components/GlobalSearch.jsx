import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, FileText, X, Loader2 } from 'lucide-react'
import api from '../utils/api'
import StatusBadge from './StatusBadge'

export default function GlobalSearch() {
  const [query, setQuery]     = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen]       = useState(false)
  const [focused, setFocused] = useState(false)
  const navigate              = useNavigate()
  const inputRef              = useRef()
  const wrapperRef            = useRef()
  const debounceRef           = useRef()

  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false); setFocused(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault(); inputRef.current?.focus(); setOpen(true)
      }
      if (e.key === 'Escape') { setOpen(false); setQuery(''); inputRef.current?.blur() }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])

  useEffect(() => {
    if (!query.trim()) { setResults([]); setOpen(false); return }
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      setLoading(true); setOpen(true)
      try {
        const { data } = await api.get('/laporan?search=' + encodeURIComponent(query) + '&limit=6')
        setResults(data.data || [])
      } catch { setResults([]) }
      finally { setLoading(false) }
    }, 350)
    return () => clearTimeout(debounceRef.current)
  }, [query])

  const handleSelect = (id) => {
    navigate('/laporan/' + id); setOpen(false); setQuery(''); inputRef.current?.blur()
  }

  return (
    <div className="relative" ref={wrapperRef}>
      <div className={
        'flex items-center gap-2 px-3 py-2 rounded-xl border transition-all duration-200 bg-white ' +
        (focused ? 'border-primary-400 ring-2 ring-primary-100 w-72' : 'border-slate-200 w-52 hover:border-slate-300')
      }>
        {loading
          ? <Loader2 className="w-4 h-4 text-slate-400 animate-spin flex-shrink-0" />
          : <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />}
        <input
          ref={inputRef}
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => { setFocused(true); if (query) setOpen(true) }}
          placeholder="Cari laporan..."
          className="flex-1 text-sm text-slate-700 placeholder-slate-400 outline-none bg-transparent min-w-0"
        />
        {query ? (
          <button onClick={() => { setQuery(''); setResults([]); setOpen(false); inputRef.current?.focus() }}
            className="text-slate-400 hover:text-slate-600 flex-shrink-0">
            <X className="w-4 h-4" />
          </button>
        ) : (
          <kbd className="hidden sm:inline text-xs text-slate-300 font-mono flex-shrink-0">⌘K</kbd>
        )}
      </div>

      {open && (
        <div className="absolute right-0 top-12 w-96 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 overflow-hidden animate-fade-in">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-500">
              {loading ? 'Mencari...' : results.length + ' hasil untuk "' + query + '"'}
            </p>
            {!loading && results.length > 0 && (
              <button
                onClick={() => { navigate('/laporan?search=' + query); setOpen(false); setQuery('') }}
                className="text-xs text-primary-600 font-semibold hover:underline">
                Lihat semua →
              </button>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-6 h-6 text-primary-400 animate-spin" />
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-10">
              <FileText className="w-10 h-10 text-slate-200 mx-auto mb-2" />
              <p className="text-slate-400 text-sm">Tidak ada laporan ditemukan</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50 max-h-80 overflow-y-auto">
              {results.map(l => (
                <button key={l.id} onClick={() => handleSelect(l.id)}
                  className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors flex items-start gap-3">
                  <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                    <FileText className="w-4 h-4 text-primary-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <p className="text-sm font-semibold text-slate-800 truncate">{l.title}</p>
                      <StatusBadge status={l.status} />
                    </div>
                    <p className="text-xs text-slate-400 truncate">
                      {l.category_name}{l.location ? ' • ' + l.location : ''}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}

          <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50">
            <p className="text-xs text-slate-400">
              Tekan <kbd className="bg-white border border-slate-200 rounded px-1 py-0.5 text-xs font-mono">Esc</kbd> untuk tutup
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
