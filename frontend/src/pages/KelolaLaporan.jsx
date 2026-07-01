// frontend/src/pages/KelolaLaporan.jsx
import Sidebar from '../components/Sidebar';

export default function KelolaLaporan() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar userRole={user.role} />
      <div className="flex-1 ml-64 p-6">
        <h1 className="text-2xl font-bold">Kelola Laporan</h1>
        <p>Halaman untuk admin mengelola laporan</p>
      </div>
    </div>
  );
}