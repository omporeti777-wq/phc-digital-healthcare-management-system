import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const PHC_COORDINATES = {
  lat: 20.2185,
  lng: 79.9920,
  name: 'Primary Health Centre, Amirza',
  address: 'PHC Amirza, Main Road, Taluka & District Gadchiroli, Maharashtra - 442605',
}

export default function PhcMapSection({ phcProfile, lang = 'en', t }) {
  const mapContainerRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const routeLayerRef = useRef(null)
  const userMarkerRef = useRef(null)
  const phcMarkerRef = useRef(null)

  const [locating, setLocating] = useState(false)
  const [routeInfo, setRouteInfo] = useState(null)
  const [locationError, setLocationError] = useState(null)
  const [userCoords, setUserCoords] = useState(null)

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return
    if (mapInstanceRef.current) return

    // Leaflet map centered at PHC Amirza
    const map = L.map(mapContainerRef.current, {
      center: [PHC_COORDINATES.lat, PHC_COORDINATES.lng],
      zoom: 14,
      scrollWheelZoom: false,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map)

    // Custom PHC Marker Icon (Medical Cross Pin)
    const phcIcon = L.divIcon({
      className: 'phc-custom-marker',
      html: `<div class="phc-pin"><span class="pin-symbol">✚</span></div>`,
      iconSize: [36, 44],
      iconAnchor: [18, 44],
      popupAnchor: [0, -40],
    })

    const marker = L.marker([PHC_COORDINATES.lat, PHC_COORDINATES.lng], { icon: phcIcon })
      .addTo(map)
      .bindPopup(`
        <div style="font-family: inherit; font-size: 13px; line-height: 1.4;">
          <strong style="color: #0d6b62; font-size: 14px;">🏥 ${PHC_COORDINATES.name}</strong><br/>
          <span>${PHC_COORDINATES.address}</span><br/>
          <span style="display:inline-block; margin-top: 4px; padding: 2px 6px; background: #e5f6ee; color: #0d6b62; border-radius: 4px; font-weight: bold; font-size: 11px;">OPD: 9:00 AM – 4:00 PM</span>
        </div>
      `)
      .openPopup()

    phcMarkerRef.current = marker
    mapInstanceRef.current = map

    return () => {
      map.remove()
      mapInstanceRef.current = null
    }
  }, [])

  // Handle "Use My Location"
  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.')
      return
    }

    setLocating(true)
    setLocationError(null)

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const userLat = position.coords.latitude
        const userLng = position.coords.longitude
        setUserCoords({ lat: userLat, lng: userLng })

        const map = mapInstanceRef.current
        if (!map) {
          setLocating(false)
          return
        }

        // Remove prior user marker if exists
        if (userMarkerRef.current) {
          map.removeLayer(userMarkerRef.current)
        }

        // Custom User Marker Icon (Pulsing blue indicator)
        const userIcon = L.divIcon({
          className: 'user-location-marker',
          html: `<div class="user-pulse"><div class="pulse-ring"></div><div class="user-dot"></div></div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        })

        const userMarker = L.marker([userLat, userLng], { icon: userIcon })
          .addTo(map)
          .bindPopup('<strong>📍 Your Current Location</strong>')
        userMarkerRef.current = userMarker

        // Fetch Road Route from OSRM
        try {
          const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${userLng},${userLat};${PHC_COORDINATES.lng},${PHC_COORDINATES.lat}?overview=full&geometries=geojson`
          const response = await fetch(osrmUrl)
          const data = await response.json()

          if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
            const route = data.routes[0]
            const coords = route.geometry.coordinates.map(([lng, lat]) => [lat, lng])

            // Remove prior route
            if (routeLayerRef.current) {
              map.removeLayer(routeLayerRef.current)
            }

            // Draw road polyline
            const polyline = L.polyline(coords, {
              color: '#0d6b62',
              weight: 5,
              opacity: 0.85,
              lineCap: 'round',
              lineJoin: 'round',
            }).addTo(map)

            routeLayerRef.current = polyline

            // Fit bounds to show both user, route, and destination
            const bounds = L.latLngBounds([
              [userLat, userLng],
              [PHC_COORDINATES.lat, PHC_COORDINATES.lng],
            ])
            map.fitBounds(bounds, { padding: [50, 50] })

            const distKm = (route.distance / 1000).toFixed(1)
            const minutes = Math.round(route.duration / 60)
            const timeFormatted =
              minutes >= 60
                ? `${Math.floor(minutes / 60)} hr ${minutes % 60} min`
                : `${minutes} min`

            setRouteInfo({
              distance: `${distKm} km`,
              duration: timeFormatted,
              mode: 'Driving route via connected roads',
            })
          } else {
            // Fallback straight line if OSRM could not find connected roads
            fallbackStraightLine(map, userLat, userLng)
          }
        } catch {
          // Fallback if OSRM service is unreachable
          fallbackStraightLine(map, userLat, userLng)
        } finally {
          setLocating(false)
        }
      },
      (error) => {
        setLocating(false)
        if (error.code === error.PERMISSION_DENIED) {
          setLocationError('Location access was not granted. You can still use the "Get Directions" button below.')
        } else {
          setLocationError('Unable to retrieve your location. Please check your device location settings.')
        }
      },
      { timeout: 10000, enableHighAccuracy: true }
    )
  }

  const fallbackStraightLine = (map, userLat, userLng) => {
    if (routeLayerRef.current) {
      map.removeLayer(routeLayerRef.current)
    }
    const line = L.polyline(
      [
        [userLat, userLng],
        [PHC_COORDINATES.lat, PHC_COORDINATES.lng],
      ],
      { color: '#e6634e', weight: 4, dashArray: '6, 8' }
    ).addTo(map)
    routeLayerRef.current = line

    const bounds = L.latLngBounds([
      [userLat, userLng],
      [PHC_COORDINATES.lat, PHC_COORDINATES.lng],
    ])
    map.fitBounds(bounds, { padding: [50, 50] })

    // Rough Haversine distance
    const R = 6371
    const dLat = ((PHC_COORDINATES.lat - userLat) * Math.PI) / 180
    const dLng = ((PHC_COORDINATES.lng - userLng) * Math.PI) / 180
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((userLat * Math.PI) / 180) *
        Math.cos((PHC_COORDINATES.lat * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    const dist = (R * c).toFixed(1)

    setRouteInfo({
      distance: `~${dist} km`,
      duration: 'Approx. direct line',
      mode: 'Direct coordinate reference',
    })
  }

  // Google Maps navigation link
  const googleMapsUrl = userCoords
    ? `https://www.google.com/maps/dir/?api=1&origin=${userCoords.lat},${userCoords.lng}&destination=${PHC_COORDINATES.lat},${PHC_COORDINATES.lng}`
    : `https://www.google.com/maps/dir/?api=1&destination=${PHC_COORDINATES.lat},${PHC_COORDINATES.lng}`

  const doctors = phcProfile?.doctors || [
    'Dr. Rajesh Deshmukh (MBBS, DCH - Medical Officer In-Charge)',
    'Dr. Sneha Patil (MBBS, DGO - Lady Medical Officer)',
    'Dr. Amit Meshram (BAMS - Community Health Officer / Ayush)',
  ]

  const services = phcProfile?.services || [
    'General OPD & Chronic Disease Care',
    'Maternal & Child Health (ANC / PNC / Institutional Delivery)',
    'Universal Immunization Programme (UIP)',
    'National Health Programmes (TB, Malaria, NCD)',
    'Free Essential Medicines Distribution (Jan Aushadhi)',
  ]

  const diagnostics = phcProfile?.diagnostics || [
    'Basic Pathology Lab (CBC, Blood Sugar, Malaria & Dengue Kit)',
    'Urine Analysis & Pregnancy Testing',
    'Rapid Sputum Collection for TB',
    'Digital Blood Pressure & Pulse Oximetry',
  ]

  return (
    <section id="map-section" className="phc-map-section">
      <div className="section-heading">
        <p className="eyebrow">{t?.badgeMap || 'Find Our Centre'}</p>
        <h2>{t?.mapDirectionsTitle || 'Locate PHC Amirza & Get Directions'}</h2>
        <p>
          {t?.mapSub || 'Need to reach the Primary Health Centre? Allow your browser location to view the exact road route, distance, and driving time to PHC Amirza.'}
        </p>
      </div>

      <div className="map-toolbar">
        <button
          type="button"
          className="button primary map-loc-btn"
          onClick={handleUseMyLocation}
          disabled={locating}
        >
          {locating ? (t?.mapCalculating || '📡 Locating you…') : (t?.mapUseLocation || '📍 Use My Location')}
        </button>

        <a
          className="button secondary directions-btn"
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          🧭 {t?.mapGetDirections || 'Open in Google Maps Navigation →'}
        </a>

        {routeInfo && (
          <div className="route-badge">
            <span className="route-dist"><strong>{t?.mapDrivingDistance || 'Distance'}:</strong> {routeInfo.distance}</span>
            <span className="route-time"><strong>{t?.mapEstTime || 'Est. Time'}:</strong> {routeInfo.duration}</span>
          </div>
        )}
      </div>

      {locationError && (
        <div className="map-notice warning">
          <span>ℹ️ {locationError}</span>
        </div>
      )}

      {/* Map Canvas */}
      <div className="map-wrapper">
        <div ref={mapContainerRef} className="leaflet-map-canvas" />
      </div>

      {/* PHC Details Card (Roadmap Section 5) */}
      <div className="phc-details-card">
        <div className="phc-card-header">
          <div className="phc-title-area">
            <span className="badge-official">Govt. Recognised Primary Health Centre</span>
            <h3>{phcProfile?.name || PHC_COORDINATES.name}</h3>
            <p className="phc-address">📍 {phcProfile?.location || PHC_COORDINATES.address}</p>
          </div>
          <div className="phc-emergency-badge">
            <span className="pulsing-green-dot"></span>
            <div>
              <strong>Emergency 24/7</strong>
              <small>Casualty & Labor Room open</small>
            </div>
          </div>
        </div>

        <div className="phc-card-grid">
          <div className="phc-info-column">
            <h4>⏰ Service & OPD Timings</h4>
            <ul className="info-list">
              <li><strong>General OPD:</strong> {phcProfile?.opdHours || 'Monday–Saturday, 9:00 AM–4:00 PM'}</li>
              <li><strong>Emergency & Casualty:</strong> 24 Hours / 7 Days a week</li>
              <li><strong>Maternity & Delivery:</strong> 24 Hours Round-the-Clock</li>
              <li><strong>Immunization Day:</strong> Every Wednesday (9:00 AM – 1:00 PM)</li>
            </ul>

            <h4 style={{ marginTop: '1.2rem' }}>📞 Contact & Helplines</h4>
            <div className="contact-pills">
              <a href={`tel:${phcProfile?.phone || '+918208839382'}`} className="contact-pill">
                <span>📞 PHC Counter:</span> <strong>{phcProfile?.phone || '+91 8208839382'}</strong>
              </a>
              <a href="tel:108" className="contact-pill emergency-pill">
                <span>🚑 Ambulance:</span> <strong>108 (Toll Free)</strong>
              </a>
              <a href="tel:102" className="contact-pill emergency-pill">
                <span>🤰 Janani Shishu:</span> <strong>102</strong>
              </a>
              <a href="tel:112" className="contact-pill">
                <span>🚨 National Helpline:</span> <strong>112</strong>
              </a>
            </div>
          </div>

          <div className="phc-info-column">
            <h4>👨‍⚕️ Available Doctors & Medical Officers</h4>
            <ul className="doctors-list">
              {doctors.map((doc, idx) => (
                <li key={idx}>
                  <span className="doc-icon">👨‍⚕️</span>
                  <span>{doc}</span>
                </li>
              ))}
            </ul>

            <h4 style={{ marginTop: '1.2rem' }}>💊 Pharmacy & Diagnostic Facilities</h4>
            <div className="services-chips">
              {diagnostics.map((diag, idx) => (
                <span key={idx} className="chip diag-chip">🔬 {diag}</span>
              ))}
              <span className="chip med-chip">💊 Free Essential Medicines (Jan Aushadhi)</span>
              <span className="chip med-chip">🏥 5 Connected Network Pharmacies</span>
            </div>
          </div>
        </div>

        <div className="phc-card-footer">
          <p>
            ℹ️ <strong>Patient Notice:</strong> Please bring your Aadhaar Card and previous medical prescriptions
            for free registration at the OPD counter.
          </p>
          <a
            className="button primary"
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Get Driving Directions to PHC Amirza <span>→</span>
          </a>
        </div>
      </div>
    </section>
  )
}
