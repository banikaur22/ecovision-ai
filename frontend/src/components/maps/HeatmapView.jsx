import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { MapPin, Layers, Filter, RefreshCw } from 'lucide-react'
import { complaintsAPI } from '@/lib/api'
import GlassCard from '@/components/ui/GlassCard'

// Mock hotspot data for demo
const MOCK_HOTSPOTS = [
  { lat: 28.6139, lng: 77.2090, weight: 0.9, zone: 'Connaught Place', count: 45 },
  { lat: 28.7041, lng: 77.1025, weight: 0.7, zone: 'Rohini', count: 32 },
  { lat: 28.5355, lng: 77.3910, weight: 0.8, zone: 'Noida Sector 18', count: 38 },
  { lat: 28.4595, lng: 77.0266, weight: 0.6, zone: 'Gurgaon', count: 28 },
  { lat: 28.6692, lng: 77.4538, weight: 0.5, zone: 'Ghaziabad', count: 22 },
  { lat: 19.0760, lng: 72.8777, weight: 0.95, zone: 'Mumbai Central', count: 67 },
  { lat: 12.9716, lng: 77.5946, weight: 0.75, zone: 'Bangalore MG Road', count: 41 },
  { lat: 13.0827, lng: 80.2707, weight: 0.65, zone: 'Chennai T Nagar', count: 29 },
]

export default function HeatmapView({ height = '500px', showControls = true }) {
  const mapRef         = useRef(null)
  const mapInstanceRef = useRef(null)   // ref so cleanup always sees the latest instance
  const [activeLayer, setActiveLayer] = useState('heatmap')
  const [filter, setFilter] = useState('all')

  const { data: hotspots, refetch } = useQuery({
    queryKey: ['hotspots'],
    queryFn: () => complaintsAPI.getHotspots().then((r) => r.data),
    placeholderData: { hotspots: MOCK_HOTSPOTS },
  })

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    const initMap = async () => {
      try {
        const L = await import('leaflet')
        await import('leaflet/dist/leaflet.css')

        const map = L.map(mapRef.current, {
          center: [20.5937, 78.9629],
          zoom: 5,
          zoomControl: false,
        })

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '',
          className: 'map-tiles',
        }).addTo(map)

        L.control.zoom({ position: 'bottomright' }).addTo(map)

        // Add markers for hotspots
        const points = hotspots?.hotspots || MOCK_HOTSPOTS
        points.forEach((point) => {
          const intensity = point.weight || 0.5
          const color = intensity > 0.8 ? '#ff4444' : intensity > 0.6 ? '#ffa500' : '#00ff88'
          const size = Math.round(intensity * 30 + 10)

          const icon = L.divIcon({
            html: `
              <div style="
                width: ${size}px; height: ${size}px;
                background: ${color}40;
                border: 2px solid ${color};
                border-radius: 50%;
                display: flex; align-items: center; justify-content: center;
                font-size: 10px; font-weight: bold; color: ${color};
                box-shadow: 0 0 ${size}px ${color}60;
                animation: pulse 2s infinite;
              ">${point.count || ''}</div>
            `,
            className: '',
            iconSize: [size, size],
            iconAnchor: [size / 2, size / 2],
          })

          const marker = L.marker([point.lat, point.lng], { icon }).addTo(map)
          marker.bindPopup(`
            <div style="background: #0a0f1e; color: white; padding: 8px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); min-width: 150px;">
              <strong style="color: ${color}">${point.zone || 'Hotspot'}</strong><br/>
              <span style="color: rgba(255,255,255,0.6); font-size: 12px;">${point.count} complaints</span>
            </div>
          `, { className: 'custom-popup' })
        })

        mapInstanceRef.current = map
      } catch (err) {
        console.error('Map init error:', err)
      }
    }

    initMap()
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [])

  return (
    <div className="space-y-3">
      {showControls && (
        <div className="flex items-center gap-3 flex-wrap">
          {/* Layer Toggle */}
          <div className="flex gap-1 p-1 rounded-lg" style={{ background: 'rgba(255,255,255,0.05)' }}>
            {['heatmap', 'markers', 'routes'].map((l) => (
              <button
                key={l}
                onClick={() => setActiveLayer(l)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-all ${
                  activeLayer === l ? 'text-white bg-eco-500/20 border border-eco-500/30' : 'text-white/40 hover:text-white'
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          {/* Filter */}
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="input-glass py-1.5 text-xs w-auto"
          >
            <option value="all">All Waste Types</option>
            <option value="plastic">Plastic</option>
            <option value="organic">Organic</option>
            <option value="hazardous">Hazardous</option>
            <option value="ewaste">E-Waste</option>
          </select>

          <button onClick={() => refetch()} className="btn-secondary py-1.5 px-3 text-xs flex items-center gap-1.5">
            <RefreshCw className="w-3 h-3" /> Refresh
          </button>

          {/* Legend */}
          <div className="flex items-center gap-3 ml-auto text-xs text-white/50">
            {[
              { color: '#ff4444', label: 'Critical' },
              { color: '#ffa500', label: 'High' },
              { color: '#00ff88', label: 'Low' },
            ].map((l) => (
              <div key={l.label} className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full" style={{ background: l.color }} />
                {l.label}
              </div>
            ))}
          </div>
        </div>
      )}

      <div
        ref={mapRef}
        className="map-container w-full rounded-2xl"
        style={{ height }}
      />
    </div>
  )
}
