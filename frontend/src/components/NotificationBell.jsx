import { useState, useEffect, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Bell, CheckCheck, FileText } from 'lucide-react'
import api from '../utils/api'

export default function NotificationBell() {
  const [open, setOpen] = useState(false)
  const [notifications, setNotif] = useState([])
  const [unread, setUnread] = useState(0)

  const ref = useRef(null)

  const fetchNotif = useCallback(async () => {
    try {
      const { data } = await api.get('/notifications')

      setNotif(data.data.notifications || [])
      setUnread(data.data.unread || 0)
    } catch (error) {
      console.error('Gagal mengambil notifikasi:', error)
    }
  }, [])

  useEffect(() => {
    const init = async () => {
      await fetchNotif()
    }

    init()

    const interval = setInterval(() => {
      fetchNotif()
    }, 15000)

    return () => clearInterval(interval)
  }, [fetchNotif])

  // Close ketika klik luar
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handler)

    return () => {
      document.removeEventListener('mousedown', handler)
    }
  }, [])

  const handleOpen = async () => {
    setOpen(prev => !prev)

    if (!open && unread > 0) {
      try {
        await api.patch('/notifications/read-all')

        setUnread(0)

        setNotif(prev =>
          prev.map(n => ({
            ...n,
            is_read: 1
          }))
        )
      } catch (error) {
        console.error('Gagal menandai notifikasi:', error)
      }
    }
  }

  return (
    <div className="relative" ref={ref}>

      {/* Bell Button */}
      <button
        onClick={handleOpen}
        className="relative w-10 h-10 flex items-center justify-center rounded-xl hover:bg-slate-100 transition-colors"
      >
        <Bell className="w-5 h-5 text-slate-600" />

        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 overflow-hidden">

          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <h3 className="font-display font-bold text-slate-900 text-sm">
              Notifikasi
            </h3>

            {notifications.length > 0 && (
              <span className="text-xs text-slate-400">
                {notifications.length} notifikasi
              </span>
            )}
          </div>

          {/* Notification List */}
          <div className="max-h-80 overflow-y-auto">

            {notifications.length === 0 ? (
              <div className="text-center py-10">
                <Bell className="w-10 h-10 text-slate-200 mx-auto mb-2" />

                <p className="text-slate-400 text-sm">
                  Belum ada notifikasi
                </p>
              </div>
            ) : (
              notifications.map(n => (
                <Link
                  key={n.id}
                  to={n.laporan_id
                    ? '/laporan/' + n.laporan_id
                    : '/dashboard'
                  }
                  onClick={() => setOpen(false)}
                  className={
                    'flex gap-3 px-4 py-3 hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0 ' +
                    (n.is_read ? '' : 'bg-primary-50/50')
                  }
                >

                  {/* Icon */}
                  <div
                    className={
                      'w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ' +
                      (n.is_read
                        ? 'bg-slate-100'
                        : 'bg-primary-100')
                    }
                  >
                    <FileText
                      className={
                        'w-4 h-4 ' +
                        (n.is_read
                          ? 'text-slate-400'
                          : 'text-primary-600')
                      }
                    />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">

                    <p
                      className={
                        'text-sm leading-snug ' +
                        (n.is_read
                          ? 'text-slate-600'
                          : 'text-slate-800 font-medium')
                      }
                    >
                      {n.message}
                    </p>

                    {n.laporan_title && (
                      <p className="text-xs text-slate-400 truncate mt-0.5">
                        {n.laporan_title}
                      </p>
                    )}

                    <p className="text-xs text-slate-400 mt-1">
                      {new Date(n.created_at).toLocaleString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>

                  {!n.is_read && (
                    <div className="w-2 h-2 bg-primary-500 rounded-full mt-1.5 flex-shrink-0" />
                  )}

                </Link>
              ))
            )}

          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="px-4 py-3 border-t border-slate-100">
              <Link
                to="/dashboard"
                onClick={() => setOpen(false)}
                className="text-xs text-primary-600 font-semibold hover:underline flex items-center gap-1"
              >
                <CheckCheck className="w-3 h-3" />
                Lihat semua aktivitas
              </Link>
            </div>
          )}

        </div>
      )}

    </div>
  )
}