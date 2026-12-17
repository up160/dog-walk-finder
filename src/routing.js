// Brouter profiles — mtb for off-road cycling, trekking for foot
const BROUTER_PROFILES = {
  dog: 'trekking',
  bike: 'mtb',
  kids: 'trekking',
};

export async function planRoute(startLat, startLon, endLat, endLon, walkType) {
  const profile = BROUTER_PROFILES[walkType] || 'trekking';
  const url =
    `https://brouter.de/brouter` +
    `?lonlats=${startLon},${startLat}|${endLon},${endLat}` +
    `&profile=${profile}&alternativeidx=0&format=geojson`;

  const res = await fetch(url);

  // Brouter returns 500 with an error message body when no route found
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('No route found — try points closer to a path');
  }

  if (!data.features?.length) throw new Error('No route found between these points');

  const feature = data.features[0];
  const coords = feature.geometry.coordinates.map(([lon, lat]) => [lat, lon]);
  const props = feature.properties || {};

  return {
    coords,
    distanceMeters: parseInt(props['track-length'] || 0),
    timeSeconds: parseInt(props['total-time'] || 0),
    ascent: parseInt(props['filtered ascent'] ?? props.ascent ?? 0),
    profile,
  };
}

export function formatDuration(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m} min`;
}
