import { useState, useEffect, useCallback } from 'react';

const UNSUPPORTED = 'Geolocation not supported by your browser.';

export function useLocation() {
  const [location, setLocation] = useState(null);
  // The first request starts on mount, so begin in the state it leads to.
  const [error, setError] = useState(() => (navigator.geolocation ? null : UNSUPPORTED));
  const [loading, setLoading] = useState(() => Boolean(navigator.geolocation));

  const requestPosition = useCallback(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        setLoading(false);
      },
      (err) => {
        setError(`Location error: ${err.message}`);
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  useEffect(() => {
    requestPosition();
  }, [requestPosition]);

  function retry() {
    if (!navigator.geolocation) return;
    setLoading(true);
    setError(null);
    requestPosition();
  }

  return { location, error, loading, retry };
}
