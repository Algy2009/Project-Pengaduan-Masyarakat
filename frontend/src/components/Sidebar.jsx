import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  Users,
  Tag,
  LogOut,
  X,
  UserCircle,
  Building2
} from 'lucide-react'

import toast from 'react-hot-toast'

const navItems = [
  {
    label: 'Dashboard',
    icon: LayoutDashboard,
    path: '/dashboard',
    roles: ['user', 'admin', 'super_admin']
  },
  {
    label: 'Laporan Saya',
    icon: FileText,
    path: '/laporan',
    roles: ['user']
  },
  {
    label: 'Buat Laporan',
    icon: PlusCircle,
    path: '/laporan/buat',
    roles: ['user']
  },
  {
    label: 'Semua Laporan',
    icon: FileText,
    path: '/laporan',
    roles: ['admin', 'super_admin']
  },
  {
    label: 'Kategori',
    icon: Tag,
    path: '/kategori',
    roles: ['admin', 'super_admin']
  },
  {
    label: 'Manajemen User',
    icon: Users,
    path: '/users',
    roles: ['super_admin']
  },
  {
    label: 'Profil Saya',
    icon: UserCircle,
    path: '/profil',
    roles: ['user', 'admin', 'super_admin']
  }
]

function SidebarContent({
  filtered,
  location,
  setOpen,
  handleLogout
}) {
  return (
    <div className="flex flex-col h-full">

      {/* LOGO */}
      <div className="h-24 px-6 flex items-center border-b border-slate-100">

        <div className="w-12 h-12 rounded-2xl bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-200">

          <Building2 className="w-6 h-6 text-white" />
        </div>

        <div className="ml-3">
          <h1 className="text-2xl font-black text-orange-500 leading-none">
            Aduin
          </h1>

        </div>

        <button
          onClick={() => setOpen(false)}
          className="ml-auto lg:hidden text-slate-400"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 px-4 py-6 overflow-y-auto">

        <div className="space-y-2">

          {filtered.map(item => {
            const active = location.pathname === item.path

            return (
              <Link
                key={item.path + item.label}
                to={item.path}
                onClick={() => setOpen(false)}
                className={`
                  flex
                  items-center
                  gap-3
                  px-4
                  py-3.5
                  rounded-2xl
                  text-sm
                  font-semibold
                  transition-all
                  duration-200
                  ${
                    active
                      ? 'bg-orange-50 text-orange-500 shadow-sm'
                      : 'text-slate-500 hover:bg-orange-50 hover:text-orange-500'
                  }
                `}
              >

                <item.icon
                  className={`
                    w-5
                    h-5
                    flex-shrink-0
                    ${
                      active
                        ? 'text-orange-500'
                        : 'text-slate-400'
                    }
                  `}
                />

                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>

      {/* FOOTER */}
      <div className="p-4 border-t border-slate-100">

        {/* LOGOUT */}
        <button
          onClick={handleLogout}
          className="
            w-full
            flex
            items-center
            gap-3
            px-4
            py-3
            rounded-2xl
            text-red-500
            hover:bg-red-50
            transition-all
            font-semibold
          "
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </div>
  )
}

export default function Sidebar({ open, setOpen }) {
  const { user, logout } = useAuth()

  const location = useLocation()

  const navigate = useNavigate()

  const handleLogout = () => {
    logout()

    toast.success('Berhasil logout.')

    navigate('/login')
  }

  const filtered = navItems.filter(item =>
    item.roles.includes(user?.role)
  )

  return (
    <>
      {/* DESKTOP */}
      <aside
        className="
          hidden
          lg:flex
          fixed
          left-0
          top-0
          w-[270px]
          h-screen
          bg-white
          border-r
          border-slate-100
          z-50
          flex-col
        "
      >
        <SidebarContent
          user={user}
          filtered={filtered}
          location={location}
          setOpen={setOpen}
          handleLogout={handleLogout}
        />
      </aside>

      {/* MOBILE */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">

          {/* OVERLAY */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />

          {/* SIDEBAR */}
          <aside
            className="
              relative
              w-[270px]
              h-full
              bg-white
              shadow-2xl
              z-50
            "
          >
            <SidebarContent
              user={user}
              filtered={filtered}
              location={location}
              setOpen={setOpen}
              handleLogout={handleLogout}
            />
          </aside>
        </div>
      )}
    </>
  )
}