const types = {
  plastic:   { label: 'Plastic',   className: 'waste-plastic',   emoji: '🧴' },
  organic:   { label: 'Organic',   className: 'waste-organic',   emoji: '🌿' },
  hazardous: { label: 'Hazardous', className: 'waste-hazardous', emoji: '☢️' },
  ewaste:    { label: 'E-Waste',   className: 'waste-ewaste',    emoji: '💻' },
  mixed:     { label: 'Mixed',     className: 'waste-mixed',     emoji: '🗑️' },
  unknown:   { label: 'Unknown',   className: 'waste-mixed',     emoji: '❓' },
}

export default function WasteTypeBadge({ type, showEmoji = true }) {
  const t = types[type?.toLowerCase()] || types.unknown
  return (
    <span className={t.className}>
      {showEmoji && <span className="mr-1">{t.emoji}</span>}
      {t.label}
    </span>
  )
}
