const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];

function buildCombinedQuery(lat, lon, radiusMeters, categories) {
  const unions = Object.entries(categories).flatMap(([, cat]) =>
    cat.queries.flatMap(([k, v]) => [
      `node["${k}"="${v}"](around:${radiusMeters},${lat},${lon});`,
      `way["${k}"="${v}"](around:${radiusMeters},${lat},${lon});`,
    ])
  ).join('\n');
  return `[out:json][timeout:60];(\n${unions}\n);out center tags;`;
}

function detectCategory(tags, categories) {
  for (const [catId, cat] of Object.entries(categories)) {
    for (const [k, v] of cat.queries) {
      if (tags[k] === v) return catId;
    }
  }
  return null;
}

export async function fetchAllPOIs(lat, lon, radiusMeters, categories) {
  const query = buildCombinedQuery(lat, lon, radiusMeters, categories);
  let lastError = new Error('All Overpass endpoints failed');

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        body: `data=${encodeURIComponent(query)}`,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      if (res.status === 429 || res.status === 504) {
        lastError = new Error(`Overpass rate limited (${res.status})`);
        continue;
      }
      if (!res.ok) throw new Error(`Overpass error: ${res.status}`);
      const data = await res.json();

      const seen = new Set();
      return data.elements.flatMap((el) => {
        const id = `${el.type}/${el.id}`;
        if (seen.has(id)) return [];
        seen.add(id);
        const elLat = el.lat ?? el.center?.lat;
        const elLon = el.lon ?? el.center?.lon;
        if (!elLat || !elLon) return [];
        const category = detectCategory(el.tags || {}, categories);
        if (!category) return [];
        return [{
          id,
          lat: elLat,
          lon: elLon,
          name: el.tags?.name || el.tags?.['name:en'] || null,
          tags: el.tags || {},
          type: el.type,
          osmId: el.id,
          category,
        }];
      });
    } catch (e) {
      lastError = e;
    }
  }

  throw lastError;
}

export function distanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatDistance(meters) {
  if (meters < 1000) return `${Math.round(meters)}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}
