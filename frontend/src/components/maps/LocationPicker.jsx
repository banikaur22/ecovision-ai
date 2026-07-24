import { useState, useEffect, useCallback } from 'react'
import { MapPin, Navigation, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

const DEFAULT_CENTER = [20.5937, 78.9629] // India center

// Lazy-loaded react-leaflet components — populated once on first mount
let _MapContainer = null
let _TileLayer    = null
let _Marker       = null
let _useMapEvents = null

function ClickHandler({ onLocationSelect }) {
  // Only call the hook when the module has been loaded
  if (!_useMapEvents) return null
  _useMapEvents({
    click: (e) => {
      const { lat, lng } = e.latlng
      onLocationSelect({ lat, lng })
    },
  })
  return null
}

export default function LocationPicker({ value, onChange }) {
  const [position, setPosition]       = useState(value || null)
  const [address, setAddress]         = useState('')
  const [loading, setLoading]         = useState(false)
  const [mapCenter, setMapCenter]     = useState(DEFAULT_CENTER)
  const [leafletReady, setLeafletReady] = useState(false)

  // Dynamically load react-leaflet once on mount (no top-level await)
  useEffect(() => {
    import('react-leaflet').then((mod) => {
      _MapContainer = mod.MapContainer
      _TileLayer    = mod.TileLayer
      _Marker       = mod.Marker
      _useMapEvents = mod.useMapEvents
      setLeafletReady(true)
    }).catch(() => {
      // Leaflet unavailable — degrade gracefully
    })
  }, [])

  const reverseGeocode = async (lat, lng) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
      )
      const data = await res.json()
      return data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`
    } catch {
      return `${lat.toFixed(4)}, ${lng.toFixed(4)}`
    }
  }

  const handleLocationSelect = useCallback(async ({ lat, lng }) => {
    setPosition({ lat, lng })
    setLoading(true)
    const addr = await reverseGeocode(lat, lng)
    setAddress(addr)
    setLoading(false)
    onChange?.({ coords: { lat, lng }, address: addr })
  }, [onChange])

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported')
      return
    }
    setLoading(true)
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const { latitude: lat, longitude: lng } = coords
        setMapCenter([lat, lng])
        await handleLocationSelect({ lat, lng })
        setLoading(false)
      },
      () => {
        toast.error('Could not get location')
        setLoading(false)
      }
    )
  }

  return (
    <div className="space-y-3">
      {/* Use Current Location */}
      <button
        onClick={getCurrentLocation}
        disabled={loading}
        className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all disabled:opacity-50"
        style={{ background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)', color: '#00d4ff' }}
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Navigation className="w-4 h-4" />}
        Use My Current Location
      </button>

      {/* Map */}
      <div className="map-container h-64 relative">
        {leafletReady && _MapContainer ? (
          <_MapContainer
            center={mapCenter}
            zoom={13}
            style={{ height: '100%', width: '100%' }}
            className="rounded-2xl"
          >
            <_TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution=""
            />
            <ClickHandler onLocationSelect={handleLocationSelect} />
            {position && (
              <_Marker position={[position.lat, position.lng]} />
            )}
          </_MapContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-white/40 text-sm">
            <div className="text-center">
              <MapPin className="w-8 h-8 mx-auto mb-2 text-white/20" />
              <p>Map loading...</p>
              <p className="text-xs mt-1">Click "Use My Location" to auto-detect</p>
            </div>
          </div>
        )}

        {/* Overlay hint */}
        {!position && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="px-3 py-2 rounded-lg text-xs text-white/60"
              style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(10px)' }}>
              Click on map to pin location
            </div>
          </div>
        )}
      </div>

      {/* Coordinates display */}
      {position && (
        <div className="flex items-center gap-2 text-xs text-white/50 font-mono">
          <MapPin className="w-3 h-3 text-red-400" />
          {position.lat.toFixed(6)}, {position.lng.toFixed(6)}
        </div>
      )}
    </div>
  )
}
