import { useState, useEffect, useCallback } from 'react';
import MapView from './MapView';
import VizslaIcon from './VizslaIcon';
import { useLocation } from './useLocation';
import { fetchAllPOIs, formatDistance } from './overpass';
import { fetchNearbyRoutes } from './waymarked';
import { WALK_TYPES, RADII, POI_CATEGORIES, DEFAULT_CATS } from './constants';
import './App.css';

const LS_WALK_TYPE = 'dwf_walkType';
const LS_RADIUS    = 'dwf_radius';

function loadPref(key, fallback) {
  try { const v = localStorage.getItem(key); return v !== null ? JSON.parse(v) : fallback; }
  catch { return fallback; }
}

export default function App() {
  const { location, error: locError, loading: locLoading, retry: relocate } = useLocation();

  const [walkType, setWalkType]   = useState(() => loadPref(LS_WALK_TYPE, 'dog'));
  const [radius, setRadius]       = useState(() => loadPref(LS_RADIUS, 3000));
  const [activeCats, setActiveCats] = useState(() => new Set(DEFAULT_CATS[loadPref(LS_WALK_TYPE, 'dog')]));

  const [pois, setPois]       = useState([]);
  const [routes, setRoutes]   = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => { localStorage.setItem(LS_WALK_TYPE, JSON.stringify(walkType)); }, [walkType]);
  useEffect(() => { localStorage.setItem(LS_RADIUS,    JSON.stringify(radius));   }, [radius]);

  const loadAll = useCallback(async (loc, rad, wt) => {
    if (!loc) return;
    setLoading(true);
    setError(null);
    try {
      const catFilter = Object.fromEntries(
        Object.entries(POI_CATEGORIES).filter(([id]) => DEFAULT_CATS[wt].includes(id))
      );
      const [newPois, newRoutes] = await Promise.all([
        fetchAllPOIs(loc.lat, loc.lon, rad, catFilter),
        fetchNearbyRoutes(loc.lat, loc.lon, rad, wt),
      ]);
      setPois(newPois);
      setRoutes(newRoutes.slice(0, 20));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (location) loadAll(location, radius, walkType);
  }, [location, radius, walkType, loadAll]);

  function handleWalkTypeChange(wt) {
    setWalkType(wt);
    setActiveCats(new Set(DEFAULT_CATS[wt]));
    setShowFilters(false);
  }

  function toggleCat(id) {
    setActiveCats((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  if (locLoading) return (
    <div className="splash"><div className="splash-inner">
      <div className="spinner"/><p>Finding your location…</p>
    </div></div>
  );

  if (locError) return (
    <div className="splash"><div className="splash-inner">
      <p className="error-msg">{locError}</p>
      <button className="btn-primary" onClick={relocate}>Try Again</button>
    </div></div>
  );

  const visiblePois = pois.filter(p => activeCats.has(p.category));

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-left">
          <VizslaIcon size={28}/>
          <span className="app-title">Walk Finder</span>
        </div>
        <div className="topbar-right">
          {loading && <span className="loading-badge">Loading…</span>}
          <button className="btn-icon" onClick={() => setShowFilters(v => !v)} title="Filter POIs">⚙️</button>
          <button className="btn-icon" onClick={() => loadAll(location, radius, walkType)} title="Refresh">🔄</button>
        </div>
      </header>

      {/* Walk type tabs */}
      <div className="walk-tabs">
        {Object.values(WALK_TYPES).map((wt) => (
          <button
            key={wt.id}
            className={`walk-tab ${walkType === wt.id ? 'active' : ''}`}
            onClick={() => handleWalkTypeChange(wt.id)}
          >
            {wt.id === 'dog'
              ? <VizslaIcon size={22}/>
              : <span className="wt-emoji">{wt.emoji}</span>
            }
            <span className="wt-label">{wt.label}</span>
          </button>
        ))}
      </div>

      {/* Radius + counts */}
      <div className="radius-bar">
        {RADII.map((r) => (
          <button
            key={r}
            className={`radius-btn ${radius === r ? 'active' : ''}`}
            onClick={() => setRadius(r)}
          >
            {r >= 1000 ? `${r / 1000}km` : `${r}m`}
          </button>
        ))}
        <span className="poi-count">
          {visiblePois.length} places · {routes.length} routes
        </span>
      </div>

      {/* Map */}
      <div className="map-wrap">
        {location && (
          <MapView
            location={location}
            radius={radius}
            pois={pois}
            activeCats={activeCats}
            routes={routes}
            walkType={walkType}
          />
        )}
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="filter-panel">
          <div className="filter-header">
            <span>Filter points of interest</span>
            <button className="btn-close" onClick={() => setShowFilters(false)}>✕</button>
          </div>
          <div className="filter-list">
            {Object.entries(POI_CATEGORIES).map(([id, cat]) => (
              <label key={id} className="filter-row">
                <input type="checkbox" checked={activeCats.has(id)} onChange={() => toggleCat(id)}/>
                <span>{cat.emoji} {cat.label}</span>
              </label>
            ))}
          </div>
          <div className="filter-actions">
            <button onClick={() => setActiveCats(new Set(Object.keys(POI_CATEGORIES)))}>All</button>
            <button onClick={() => setActiveCats(new Set(DEFAULT_CATS[walkType]))}>Reset</button>
            <button onClick={() => setActiveCats(new Set())}>None</button>
          </div>
        </div>
      )}

      {error && (
        <div className="toast error-toast">
          ⚠️ {error}
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}
    </div>
  );
}
