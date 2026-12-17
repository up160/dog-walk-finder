import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { POI_CATEGORIES, WALK_TYPE_COLORS } from './constants';
import { distanceMeters, formatDistance } from './overpass';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function createEmojiIcon(emoji) {
  return L.divIcon({
    html: `<div style="font-size:22px;line-height:1;filter:drop-shadow(0 1px 2px rgba(0,0,0,0.4))">${emoji}</div>`,
    className: '',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

function RecenterMap({ lat, lon }) {
  const map = useMap();
  const prev = useRef(null);
  useEffect(() => {
    const key = `${lat},${lon}`;
    if (prev.current !== key) { map.setView([lat, lon], map.getZoom()); prev.current = key; }
  }, [lat, lon, map]);
  return null;
}

export default function MapView({ location, radius, pois, activeCats, routes, walkType }) {
  const osKey = import.meta.env.VITE_OS_API_KEY;
  const routeColor = WALK_TYPE_COLORS[walkType] || '#3B82F6';

  const tileUrl = osKey
    ? `https://api.os.uk/maps/raster/v1/zxy/Outdoor_3857/{z}/{x}/{y}.png?key=${osKey}`
    : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
  const tileAttrib = osKey
    ? '&copy; <a href="https://www.ordnancesurvey.co.uk">Ordnance Survey</a>'
    : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

  return (
    <MapContainer center={[location.lat, location.lon]} zoom={14} style={{ height: '100%', width: '100%' }}>
      <RecenterMap lat={location.lat} lon={location.lon} />
      <TileLayer url={tileUrl} attribution={tileAttrib} maxZoom={20} />

      {/* Search radius */}
      <Circle
        center={[location.lat, location.lon]}
        radius={radius}
        pathOptions={{ color: routeColor, fillColor: routeColor, fillOpacity: 0.04, weight: 1.5, dashArray: '6 4' }}
      />

      {/* Current location */}
      <Marker position={[location.lat, location.lon]}>
        <Popup>You are here</Popup>
      </Marker>

      {/* Named routes — drawn as coloured lines behind POI pins */}
      {routes.map((route) =>
        route.lines.map((coords, i) => (
          <Polyline
            key={`${route.id}-${i}`}
            positions={coords}
            pathOptions={{ color: routeColor, weight: 3, opacity: 0.55 }}
          >
            <Popup>
              <strong>{route.name}</strong>
              {route.ref && <> &nbsp;<span style={{ background: routeColor, color: '#fff', padding: '1px 5px', borderRadius: 3, fontSize: '0.8em' }}>{route.ref}</span></>}
              {route.distance && <><br />{route.distance}</>}
            </Popup>
          </Polyline>
        ))
      )}

      {/* POI pins */}
      {pois
        .filter(p => activeCats.has(p.category))
        .map((poi) => {
          const cat = POI_CATEGORIES[poi.category];
          const dist = formatDistance(distanceMeters(location.lat, location.lon, poi.lat, poi.lon));
          return (
            <Marker key={poi.id} position={[poi.lat, poi.lon]} icon={createEmojiIcon(cat.emoji)}>
              <Popup>
                <strong>{poi.name || cat.label}</strong><br />
                {cat.emoji} {cat.label}<br />
                📍 {dist} away<br />
                <a href={`https://www.openstreetmap.org/${poi.type}/${poi.osmId}`} target="_blank" rel="noreferrer" style={{ fontSize: '0.8em' }}>View on OSM ↗</a>
              </Popup>
            </Marker>
          );
        })}
    </MapContainer>
  );
}
