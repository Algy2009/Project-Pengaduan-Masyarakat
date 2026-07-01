  import { useEffect, useState } from 'react'
  import Layout from '../components/Layout'
  import api from '../utils/api'
  import toast from 'react-hot-toast'

  import {
    Plus,
    Pencil,
    Trash2
  } from 'lucide-react'

  export default function UserManagement() {
    const [page] = useState(1)

    const [users, setUsers] = useState([])
    const [pagination, setPagination] = useState({})

    useEffect(() => {
      const controller = new AbortController()

      const fetchData = async () => {
        try {
          const params = new URLSearchParams({
            page: String(page),
            limit: '10',
          })

          const { data: res } = await api.get(
            '/users?' + params.toString(),
            {
              signal: controller.signal,
            }
          )

          setUsers(res.data || [])
          setPagination(res.pagination || {})
        } catch (error) {
          if (error.name !== 'CanceledError') {
            console.error(error)
            toast.error('Gagal memuat data user.')
          }
        }
      }

      fetchData()

      return () => controller.abort()
    }, [page])

    const openCreate = () => {
      toast.success('Modal tambah user dibuka.')
    }

    const handleEdit = (user) => {
      toast.success('Edit user: ' + user.name)
    }

    const handleDelete = async (user) => {
      const confirmDelete = confirm(
        `Hapus user ${user.name}?`
      )

      if (!confirmDelete) return

      try {
        await api.delete('/users/' + user.id)

        setUsers((prev) =>
          prev.filter((u) => u.id !== user.id)
        )

        toast.success('User berhasil dihapus.')
      } catch (error) {
        console.error(error)
        toast.error(
          error.response?.data?.message ||
          'Gagal menghapus user.'
        )
      }
    }

    const roleBadge = {
      user: 'bg-blue-100 text-blue-700',
      admin: 'bg-purple-100 text-purple-700',
      super_admin: 'bg-amber-100 text-amber-700',
    }

    const roleLabel = {
      user: 'Warga',
      admin: 'Admin',
      super_admin: 'Super Admin',
    }

    return (
      <Layout>
        <div className="animate-fade-up">

          {/* Header */}
          <div className="flex items-center justify-between mb-6">

            <div>
              <h1 className="font-display text-2xl font-bold text-slate-900">
                Manajemen User
              </h1>

              <p className="text-slate-500 text-sm mt-1">
                {pagination.total || 0} user terdaftar
              </p>
            </div>

            <button
              onClick={openCreate}
              className="btn-primary flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Tambah User
            </button>

          </div>

          {/* Table */}
          <div className="card overflow-hidden">

            <div className="overflow-x-auto">

              <table className="w-full">

                <thead className="bg-slate-50 border-b border-slate-200">

                  <tr>

                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700">
                      Nama
                    </th>

                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700">
                      Email
                    </th>

                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700">
                      Role
                    </th>

                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700">
                      Status
                    </th>

                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700">
                      Aksi
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {users.length === 0 ? (

                    <tr>

                      <td
                        colSpan="5"
                        className="text-center py-10 text-slate-400"
                      >
                        Tidak ada user.
                      </td>

                    </tr>

                  ) : (

                    users.map((u) => (

                      <tr
                        key={u.id}
                        className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                      >

                        {/* Nama */}
                        <td className="px-6 py-4">

                          <div className="flex items-center gap-3">

                            <div className="w-10 h-10 rounded-full bg-primary-500 text-white flex items-center justify-center font-bold">
                              {u.name?.charAt(0).toUpperCase()}
                            </div>

                            <div>
                              <p className="font-semibold text-slate-800">
                                {u.name}
                              </p>

                              <p className="text-xs text-slate-400">
                                ID: {u.id}
                              </p>
                            </div>

                          </div>

                        </td>

                        {/* Email */}
                        <td className="px-6 py-4 text-slate-600">
                          {u.email}
                        </td>

                        {/* Role */}
                        <td className="px-6 py-4">

                          <span
                            className={
                              'text-xs font-semibold px-3 py-1 rounded-full ' +
                              (roleBadge[u.role] || roleBadge.user)
                            }
                          >
                            {roleLabel[u.role] || u.role}
                          </span>

                        </td>

                        {/* Status */}
                        <td className="px-6 py-4">

                          {u.is_active ? (

                            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-green-100 text-green-700">
                              Aktif
                            </span>

                          ) : (

                            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-red-100 text-red-700">
                              Nonaktif
                            </span>

                          )}

                        </td>

                        {/* Aksi */}
                        <td className="px-6 py-4">

                          <div className="flex items-center gap-2">

                            <button
                              onClick={() => handleEdit(u)}
                              className="p-2 rounded-lg bg-amber-100 text-amber-700 hover:bg-amber-200 transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => handleDelete(u)}
                              className="p-2 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>

                          </div>

                        </td>

                      </tr>

                    ))

                  )}

                </tbody>

              </table>

            </div>

          </div>

        </div>
      </Layout>
    )
  }