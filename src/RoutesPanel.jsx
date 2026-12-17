import { formatDistance } from './overpass';

export default function RoutesPanel({ routes, loading, error, selectedId, onSelect, walkType }) {
  const typeLabel = walkType === 'bike' ? 'cycling' : 'hiking';

  if (loading) {
    return (
      <div className="routes-panel">
        <div className="routes-loading">
          <div className="spinner" />
          <span>Loading {typeLabel} routes…</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="routes-panel">
        <p className="routes-error">⚠️ {error}</p>
      </div>
    );
  }

  if (!routes.length) {
    return (
      <div className="routes-panel">
        <p className="routes-empty">No named {typeLabel} routes found nearby. Try a larger radius.</p>
      </div>
    );
  }

  return (
    <div className="routes-panel">
      <div className="routes-header">
        {walkType === 'bike' ? '🚴' : '🥾'} {routes.length} routes nearby
      </div>
      <div className="routes-list">
        {routes.map((route) => (
          <button
            key={route.id}
            className={`route-item ${selectedId === route.id ? 'active' : ''}`}
            onClick={() => onSelect(route)}
          >
            <div className="route-item-main">
              <span className="route-name">{route.name || `Route ${route.id}`}</span>
              {route.ref && <span className="route-ref">{route.ref}</span>}
            </div>
            <div className="route-item-meta">
              {route.length ? (
                <span>{formatDistance(route.length)}</span>
              ) : null}
              {selectedId === route.id && <span className="route-active-badge">On map ✓</span>}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
