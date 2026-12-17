import { ROUTE_TAGS } from './constants';

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

function buildRoutesQuery(lat, lon, radiusMeters, walkType) {
  const tags = ROUTE_TAGS[walkType] || ROUTE_TAGS.dog;
  const unions = tags
    .map(([k, v]) => `relation["${k}"="${v}"](around:${radiusMeters},${lat},${lon});`)
    .join('\n');
  return `[out:json][timeout:60];
(${unions})->.routes;
way(r.routes)(around:${radiusMeters},${lat},${lon});
out geom qt;
.routes out body;`;
}

async function overpassFetch(query) {
  let lastError = new Error('All Overpass endpoints failed');
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        body: `data=${encodeURIComponent(query)}`,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      if (res.status === 429 || res.status === 504) { lastError = new Error(`Rate limited (${res.status})`); continue; }
      if (!res.ok) throw new Error(`Overpass error: ${res.status}`);
      return res.json();
    } catch (e) { lastError = e; }
  }
  throw lastError;
}

export async function fetchNearbyRoutes(lat, lon, radiusMeters, walkType) {
  const query = buildRoutesQuery(lat, lon, Math.max(radiusMeters, 5000), walkType);
  const data = await overpassFetch(query);

  const relations = data.elements.filter(e => e.type === 'relation');
  const ways = data.elements.filter(e => e.type === 'way');

  // Build a map of way id → coordinate array
  const wayGeom = new Map();
  for (const way of ways) {
    if (way.geometry?.length) {
      wayGeom.set(way.id, way.geometry.map(({ lat, lon }) => [lat, lon]));
    }
  }

  return relations.map((rel) => {
    const wayIds = (rel.members || []).filter(m => m.type === 'way').map(m => m.ref);
    const lines = wayIds.map(id => wayGeom.get(id)).filter(Boolean);
    return {
      id: rel.id,
      name: rel.tags?.name || rel.tags?.['name:en'] || `Route ${rel.id}`,
      ref: rel.tags?.ref || null,
      network: rel.tags?.network || null,
      distance: rel.tags?.distance || rel.tags?.length || null,
      lines,
    };
  }).filter(r => r.lines.length > 0);
}
