import { useState } from 'react'
import { Menu } from 'lucide-react'

import Sidebar from './Sidebar'
import NotificationBell from './NotificationBell'
import GlobalSearch from './GlobalSearch'

import { useAuth } from '../context/AuthContext'

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user } = useAuth()

  // Buat avatar URL yang akan berubah jika user update avatar
  const getAvatarUrl = () => {
    // Jika user punya avatar dari server, pakai itu
    if (user?.avatar) {
      return `http://localhost:3000/uploads/avatar/${user.avatar}`
    }
    // Jika tidak, pakai UI Avatars dengan nama terbaru
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=F97316&color=fff`
  }

  return (
    <div className="flex min-h-screen bg-[#F5F7FB]">

      {/* SIDEBAR */}
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

      {/* CONTENT */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-[270px]">

        {/* MOBILE TOPBAR */}
        <header className="
          lg:hidden
          flex
          items-center
          gap-3
          px-4
          py-3
          bg-white/90
          backdrop-blur-md
          border-b
          border-slate-100
          sticky
          top-0
          z-40
        ">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-slate-600"
          >
            <Menu className="w-6 h-6" />
          </button>
          <span className="font-bold text-xl text-orange-500 flex-1">
            AduIn
          </span>
          <NotificationBell />
        </header>

        {/* DESKTOP TOPBAR */}
        <header className="
          hidden
          lg:flex
          items-center
          justify-between
          px-8
          h-24
          bg-[#F5F7FB]/90
          backdrop-blur-md
          border-b
          border-slate-100
          sticky
          top-0
          z-40
        ">
          {/* SEARCH */}
          <div className="flex-1 max-w-2xl">
            <GlobalSearch />
          </div>

          {/* RIGHT */}
          <div className="flex items-center gap-4 ml-6">
            {/* NOTIF */}
            <NotificationBell />

            {/* PROFILE */}
            <div className="
              bg-white
              border
              border-slate-100
              shadow-sm
              rounded-2xl
              px-4
              py-2
              flex
              items-center
              gap-3
              hover:shadow-md
              transition-all
            ">
              <div className="text-right">
                <h3 className="text-sm font-bold text-slate-800 leading-tight">
                  {user?.name || 'Pengguna'}
                </h3>
                <p className="
                  text-xs
                  uppercase
                  font-semibold
                  text-orange-500
                ">
                  {user?.role === 'super_admin' ? 'Super Admin' : 
                   user?.role === 'admin' ? 'Admin' : 'Warga'}
                </p>
              </div>

              {/* AVATAR - akan otomatis update ketika user berubah */}
              <img
                key={user?.avatar || user?.name}  // ← Tambah key agar re-render
                src={getAvatarUrl()}
                alt="profile"
                className="
                  w-12
                  h-12
                  rounded-full
                  object-cover
                  border-2
                  border-orange-100
                "
              />
            </div>
          </div>
        </header>

        {/* MAIN */}
        <main className="flex-1 p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}