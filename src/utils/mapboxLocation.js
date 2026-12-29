import { Platform } from 'react-native';

const TOKEN_STORAGE_KEY = 'interstellar_mapbox_token_v1';

export const REGION_PRESETS = {
  'TP. Hồ Chí Minh': {
    lat: 10.7769,
    lng: 106.7009,
    placeName: 'Quận 1, TP. Hồ Chí Minh',
  },
  'Hà Nội': {
    lat: 21.0278,
    lng: 105.8342,
    placeName: 'Hoàn Kiếm, Hà Nội',
  },
  'Đà Nẵng': {
    lat: 16.0544,
    lng: 108.2022,
    placeName: 'Hải Châu, Đà Nẵng',
  },
  'Toàn quốc': {
    lat: 16.0471,
    lng: 108.2068,
    placeName: 'Việt Nam (Toàn quốc)',
  },
  'Trực tuyến': null,
};

export function getMapboxToken() {
  const envToken =
    typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_MAPBOX_TOKEN
      ? String(process.env.EXPO_PUBLIC_MAPBOX_TOKEN).trim()
      : '';
  if (envToken) return envToken;

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return (window.localStorage.getItem(TOKEN_STORAGE_KEY) || '').trim();
    }
  } catch {
    // Ignore storage errors
  }
  return '';
}

export function saveMapboxToken(token) {
  const cleaned = String(token || '').trim();
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      if (cleaned) {
        window.localStorage.setItem(TOKEN_STORAGE_KEY, cleaned);
      } else {
        window.localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
    }
  } catch {
    // Ignore storage errors
  }
  return cleaned;
}

export function hasValidMapboxToken(token) {
  return String(token || '').trim().startsWith('pk.');
}

export function formatCoords(lat, lng) {
  if (typeof lat !== 'number' || typeof lng !== 'number') return '';
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}°${latDir}, ${Math.abs(lng).toFixed(4)}°${lngDir}`;
}

export async function searchPlaces(query, token) {
  const trimmed = String(query || '').trim();
  if (!trimmed) return [];

  if (hasValidMapboxToken(token)) {
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
      trimmed,
    )}.json?access_token=${encodeURIComponent(token)}&language=vi&limit=5`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Mapbox Geocoding failed');
    const data = await res.json();
    return (data.features || []).map((f) => ({
      id: f.id,
      placeName: f.place_name,
      shortName: f.text || f.place_name,
      lng: f.center[0],
      lat: f.center[1],
      provider: 'mapbox',
    }));
  }

  const osmUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
    trimmed,
  )}&accept-language=vi&limit=5`;
  const res = await fetch(osmUrl, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error('Location search failed');
  const data = await res.json();
  return (data || []).map((item) => ({
    id: String(item.place_id),
    placeName: item.display_name,
    shortName: item.display_name.split(',').slice(0, 2).join(',').trim(),
    lng: Number(item.lon),
    lat: Number(item.lat),
    provider: 'osm',
  }));
}

export async function reverseGeocode(lat, lng, token) {
  try {
    if (hasValidMapboxToken(token)) {
      const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${encodeURIComponent(
        token,
      )}&language=vi&limit=1`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const feature = data.features?.[0];
        if (feature?.place_name) {
          return feature.place_name
            .split(',')
            .slice(0, 3)
            .join(',')
            .trim();
        }
      }
    }

    const osmUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=vi`;
    const res = await fetch(osmUrl, {
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.address) {
        const parts = [
          data.address.road || data.address.suburb || data.address.quarter,
          data.address.city_district || data.address.district || data.address.town,
          data.address.city || data.address.state || data.address.country,
        ].filter(Boolean);
        if (parts.length > 0) return parts.slice(0, 3).join(', ');
      }
      if (data?.display_name) {
        return data.display_name.split(',').slice(0, 3).join(',').trim();
      }
    }
  } catch {
    // Fallback to formatted coordinates
  }
  return formatCoords(lat, lng);
}

export async function watchRealtimeLocation({ onUpdate, onError }) {
  if (Platform.OS === 'web') {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      onError?.('Trình duyệt không hỗ trợ định vị thời gian thực (Geolocation).');
      return () => {};
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        onUpdate?.({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy || 0),
          speed: pos.coords.speed,
          timestamp: pos.timestamp || Date.now(),
        });
      },
      (err) => {
        const msg =
          err.code === 1
            ? 'Bạn đã từ chối quyền truy cập vị trí. Hãy cấp quyền hoặc chọn trực tiếp trên bản đồ.'
            : 'Không thể lấy tín hiệu GPS lúc này. Bạn có thể chọn điểm trên bản đồ.';
        onError?.(msg);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 3000,
        timeout: 12000,
      },
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }

  try {
    const Location = await import('expo-location');
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      onError?.('Chưa cấp quyền vị trí trên thiết bị.');
      return () => {};
    }

    const sub = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 3000,
        distanceInterval: 5,
      },
      (loc) => {
        onUpdate?.({
          lat: loc.coords.latitude,
          lng: loc.coords.longitude,
          accuracy: Math.round(loc.coords.accuracy || 0),
          speed: loc.coords.speed,
          timestamp: loc.timestamp || Date.now(),
        });
      },
    );

    return () => sub.remove();
  } catch {
    onError?.('Không thể khởi động GPS trên thiết bị.');
    return () => {};
  }
}
