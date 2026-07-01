const config = {
  pending:     { label: 'Menunggu',    class: 'bg-yellow-100 text-yellow-700' },
  approved:    { label: 'Diterima',    class: 'bg-blue-100 text-blue-700' },
  in_progress: { label: 'Diproses',   class: 'bg-purple-100 text-purple-700' },
  resolved:    { label: 'Selesai',     class: 'bg-green-100 text-green-700' },
  rejected:    { label: 'Ditolak',     class: 'bg-red-100 text-red-700' },
}

export default function StatusBadge({ status }) {
  const s = config[status] || { label: status, class: 'bg-slate-100 text-slate-600' }
  return (
    <span className={'text-xs font-semibold px-2.5 py-1 rounded-full ' + s.class}>
      {s.label}
    </span>
  )
}
