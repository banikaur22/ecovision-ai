const statuses = {
  pending:     { label: 'Pending',     className: 'badge-pending',    dot: '#ffa500' },
  inprogress:  { label: 'In Progress', className: 'badge-inprogress', dot: '#00d4ff' },
  in_progress: { label: 'In Progress', className: 'badge-inprogress', dot: '#00d4ff' },
  resolved:    { label: 'Resolved',    className: 'badge-resolved',   dot: '#00ff88' },
  critical:    { label: 'Critical',    className: 'badge-critical',   dot: '#ff4444' },
  rejected:    { label: 'Rejected',    className: 'badge-critical',   dot: '#ff4444' },
  verified:    { label: 'Verified',    className: 'badge-resolved',   dot: '#00ff88' },
}

export default function StatusBadge({ status, showDot = true }) {
  const s = statuses[status?.toLowerCase()] || statuses.pending
  return (
    <span className={s.className}>
      {showDot && (
        <span className="inline-block w-1.5 h-1.5 rounded-full mr-1.5 animate-pulse"
          style={{ background: s.dot }} />
      )}
      {s.label}
    </span>
  )
}
