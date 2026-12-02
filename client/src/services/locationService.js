// MediGuard AI - Geolocation & Geofence Reminder Service

export function isGeolocationSupported() {
  return typeof navigator !== 'undefined' && 'geolocation' in navigator;
}

export function getCurrentPosition(options = { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }) {
  return new Promise((resolve, reject) => {
    if (!isGeolocationSupported()) {
      reject(new Error('Geolocation is not supported by this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy || 0),
          timestamp: pos.timestamp,
        });
      },
      (err) => {
        if (err.code === 1) {
          reject(new Error('Location permission denied. Enable location access in browser settings.'));
        } else if (err.code === 2) {
          reject(new Error('Unable to determine device location right now.'));
        } else {
          reject(new Error('Location request timed out.'));
        }
      },
      options
    );
  });
}

export function watchPosition(onSuccess, onError) {
  if (!isGeolocationSupported()) {
    onError?.(new Error('Geolocation is not supported by this browser.'));
    return null;
  }

  return navigator.geolocation.watchPosition(
    (pos) => {
      onSuccess({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracy: Math.round(pos.coords.accuracy || 0),
        timestamp: pos.timestamp,
      });
    },
    (err) => {
      onError?.(err);
    },
    { enableHighAccuracy: true, maximumAge: 15000, timeout: 15000 }
  );
}

export function clearLocationWatch(watchId) {
  if (watchId !== null && watchId !== undefined && isGeolocationSupported()) {
    navigator.geolocation.clearWatch(watchId);
  }
}

/**
 * Haversine distance in meters between two GPS coordinates.
 */
export function calculateDistanceMeters(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

