export const WALK_TYPES = {
  dog:  { id: 'dog',  label: 'Off-lead',    description: 'Open fields, commons, parks' },
  bike: { id: 'bike', label: 'Bike + Dog',  emoji: '🚴', description: 'Bridleways & cycle paths' },
  kids: { id: 'kids', label: 'Kids + Dog',  emoji: '👨‍👩‍👧', description: 'Parks, playgrounds, flat routes' },
};

export const RADII = [1000, 3000, 5000];

export const POI_CATEGORIES = {
  castles: {
    label: 'Castles & Ruins', emoji: '🏰', color: '#8B4513',
    queries: [['historic','castle'],['historic','ruins'],['historic','archaeological_site']],
  },
  woods: {
    label: 'Woods & Forests', emoji: '🌲', color: '#228B22',
    queries: [['natural','wood'],['landuse','forest']],
  },
  playgrounds: {
    label: 'Playgrounds & Parks', emoji: '🛝', color: '#FF69B4',
    queries: [['leisure','playground'],['leisure','park']],
  },
  viewpoints: {
    label: 'Viewpoints', emoji: '👀', color: '#4169E1',
    queries: [['tourism','viewpoint']],
  },
  water: {
    label: 'Water Features', emoji: '💧', color: '#00BFFF',
    queries: [['natural','water'],['waterway','river'],['waterway','waterfall']],
  },
  pitstops: {
    label: 'Pit Stops', emoji: '☕', color: '#D2691E',
    queries: [['amenity','cafe'],['amenity','pub'],['shop','farm']],
  },
  ancient: {
    label: 'Ancient & Historic', emoji: '🗿', color: '#696969',
    queries: [['historic','standing_stone'],['historic','monument'],['historic','hill_fort']],
  },
};

// Which POI categories to show by default per walk type
export const DEFAULT_CATS = {
  dog:  ['woods', 'water', 'viewpoints', 'ancient', 'playgrounds'],
  bike: ['viewpoints', 'pitstops', 'water', 'castles', 'woods'],
  kids: ['playgrounds', 'castles', 'pitstops', 'water'],
};

// Which OSM route relation tags to query per walk type
export const ROUTE_TAGS = {
  dog:  [['route','foot'],['route','hiking']],
  bike: [['route','bicycle'],['route','mtb']],
  kids: [['route','foot'],['route','hiking']],
};

// Accent colours per walk type (for route lines)
export const WALK_TYPE_COLORS = {
  dog:  '#C47A1A',
  bike: '#2563EB',
  kids: '#D97706',
};
