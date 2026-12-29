import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import {
  formatCoords,
  getMapboxToken,
  hasValidMapboxToken,
  saveMapboxToken,
} from '../utils/mapboxLocation';

const TILE_SIZE = 256;
const OPENFREEMAP_VECTOR_STYLE = 'https://tiles.openfreemap.org/styles/liberty';

const ARCGIS_RASTER_STYLE = {
  version: 8,
  sources: {
    arcgis: {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      attribution: '© Esri, OpenStreetMap contributors',
    },
  },
  layers: [
    {
      id: 'arcgis-tiles',
      type: 'raster',
      source: 'arcgis',
      minzoom: 0,
      maxzoom: 19,
    },
  ],
};

const MAPBOX_STYLES = [
  {
    key: 'streets',
    label: 'Đường phố',
    url: 'mapbox://styles/mapbox/streets-v12',
    tileStyleId: 'streets-v12',
  },
  {
    key: 'satellite',
    label: 'Vệ tinh',
    url: 'mapbox://styles/mapbox/satellite-streets-v12',
    tileStyleId: 'satellite-streets-v12',
  },
  {
    key: 'dark',
    label: 'Tối',
    url: 'mapbox://styles/mapbox/dark-v11',
    tileStyleId: 'dark-v11',
  },
];

function lngToX(lng, zoom) {
  const worldSize = TILE_SIZE * Math.pow(2, zoom);
  return ((lng + 180) / 360) * worldSize;
}

function latToY(lat, zoom) {
  const worldSize = TILE_SIZE * Math.pow(2, zoom);
  const sin = Math.sin((lat * Math.PI) / 180);
  const clamped = Math.min(Math.max(sin, -0.9999), 0.9999);
  return (0.5 - Math.log((1 + clamped) / (1 - clamped)) / (4 * Math.PI)) * worldSize;
}

function xToLng(x, zoom) {
  const worldSize = TILE_SIZE * Math.pow(2, zoom);
  return (x / worldSize) * 360 - 180;
}

function yToLat(y, zoom) {
  const worldSize = TILE_SIZE * Math.pow(2, zoom);
  const n = Math.PI - (2 * Math.PI * y) / worldSize;
  return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
}

function SlippyTileMap2D({
  lat,
  lng,
  isLive,
  height,
  interactive,
  markers,
  hasToken,
  token,
  mapStyleKey,
  onPickLocation,
  onSelectMarker,
}) {
  const boxRef = useRef(null);
  const dragRef = useRef(null);
  const didDragRef = useRef(false);

  const [size, setSize] = useState({ width: 640, height });
  const [zoom, setZoom] = useState(() => (markers ? 5 : 14));
  const [viewCenter, setViewCenter] = useState({ lat, lng });

  useEffect(() => {
    setViewCenter({ lat, lng });
  }, [lat, lng]);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return undefined;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: rect.width, height: rect.height });
      }
    };

    updateSize();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateSize);
      observer.observe(el);
      return () => observer.disconnect();
    }
    return undefined;
  }, [height]);

  const { tiles, originX, originY } = useMemo(() => {
    const maxTiles = Math.pow(2, zoom);
    const centerX = lngToX(viewCenter.lng, zoom);
    const centerY = latToY(viewCenter.lat, zoom);
    const ox = centerX - size.width / 2;
    const oy = centerY - size.height / 2;

    const minTx = Math.floor(ox / TILE_SIZE);
    const maxTx = Math.floor((ox + size.width) / TILE_SIZE);
    const minTy = Math.max(0, Math.floor(oy / TILE_SIZE));
    const maxTy = Math.min(maxTiles - 1, Math.floor((oy + size.height) / TILE_SIZE));

    const styleObj = MAPBOX_STYLES.find((s) => s.key === mapStyleKey) || MAPBOX_STYLES[0];
    const items = [];

    for (let tx = minTx; tx <= maxTx; tx += 1) {
      const wrappedTx = ((tx % maxTiles) + maxTiles) % maxTiles;
      for (let ty = minTy; ty <= maxTy; ty += 1) {
        const url = hasToken
          ? `https://api.mapbox.com/styles/v1/mapbox/${styleObj.tileStyleId}/tiles/256/${zoom}/${wrappedTx}/${ty}?access_token=${encodeURIComponent(
              token,
            )}`
          : `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${zoom}/${ty}/${wrappedTx}`;

        items.push({
          key: `${zoom}-${tx}-${ty}`,
          left: Math.round(tx * TILE_SIZE - ox),
          top: Math.round(ty * TILE_SIZE - oy),
          url,
        });
      }
    }

    return { tiles: items, originX: ox, originY: oy };
  }, [zoom, viewCenter, size, hasToken, token, mapStyleKey]);

  const handlePointerDown = (e) => {
    didDragRef.current = false;
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startOriginX: originX,
      startOriginY: originY,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      didDragRef.current = true;
    }
    if (!didDragRef.current) return;

    const nextCenterX = dragRef.current.startOriginX + size.width / 2 - dx;
    const nextCenterY = dragRef.current.startOriginY + size.height / 2 - dy;
    setViewCenter({
      lat: Math.max(-85, Math.min(85, yToLat(nextCenterY, zoom))),
      lng: xToLng(nextCenterX, zoom),
    });
  };

  const handlePointerUp = (e) => {
    const wasDragging = didDragRef.current;
    dragRef.current = null;
    if (wasDragging || !interactive || !boxRef.current) return;

    const rect = boxRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    const pickedLng = xToLng(originX + clickX, zoom);
    const pickedLat = Math.max(-85, Math.min(85, yToLat(originY + clickY, zoom)));
    onPickLocation?.({ lat: pickedLat, lng: pickedLng });
  };

  const pinItems =
    markers && Array.isArray(markers)
      ? markers
      : [{ id: 'single', lat, lng, isLive, isSingle: true }];

  return (
    <div
      ref={boxRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        dragRef.current = null;
      }}
      style={{
        width: '100%',
        height,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#E5E7EB',
        cursor: interactive ? 'crosshair' : 'grab',
        userSelect: 'none',
        touchAction: 'none',
      }}
    >
      {tiles.map((tile) => (
        <img
          key={tile.key}
          src={tile.url}
          alt=""
          draggable={false}
          style={{
            position: 'absolute',
            left: tile.left,
            top: tile.top,
            width: TILE_SIZE,
            height: TILE_SIZE,
            pointerEvents: 'none',
          }}
        />
      ))}

      {pinItems.map((item) => {
        if (typeof item.lat !== 'number' || typeof item.lng !== 'number') return null;
        const left = lngToX(item.lng, zoom) - originX;
        const top = latToY(item.lat, zoom) - originY;
        const bg = item.isLive
          ? '#DC2626'
          : item.isEvent
            ? '#059669'
            : '#2563EB';
        const dotSize = item.isSingle ? 18 : item.isBreaking ? 18 : 15;

        return (
          <button
            key={item.id}
            type="button"
            title={item.title ? `${item.title} (${item.placeName})` : ''}
            onClick={(e) => {
              e.stopPropagation();
              if (!item.isSingle) {
                onSelectMarker?.(item);
              }
            }}
            style={{
              position: 'absolute',
              left: left - dotSize / 2,
              top: top - dotSize / 2,
              width: dotSize,
              height: dotSize,
              borderRadius: '999px',
              border: '3px solid #ffffff',
              backgroundColor: bg,
              boxShadow: item.isLive
                ? '0 0 0 6px rgba(220, 38, 38, 0.28)'
                : '0 2px 8px rgba(15, 23, 42, 0.35)',
              cursor: item.isSingle ? 'default' : 'pointer',
              padding: 0,
              zIndex: 5,
            }}
          />
        );
      })}

      <div
        style={{
          position: 'absolute',
          top: 10,
          right: 10,
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 8,
          overflow: 'hidden',
          border: '1px solid #CBD5E1',
          backgroundColor: '#FFFFFF',
          boxShadow: '0 2px 6px rgba(15, 23, 42, 0.15)',
          zIndex: 10,
        }}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setZoom((z) => Math.min(18, z + 1));
          }}
          style={{
            width: 28,
            height: 28,
            border: 'none',
            borderBottom: '1px solid #E2E8F0',
            backgroundColor: '#FFFFFF',
            fontSize: 16,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          +
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setZoom((z) => Math.max(2, z - 1));
          }}
          style={{
            width: 28,
            height: 28,
            border: 'none',
            backgroundColor: '#FFFFFF',
            fontSize: 16,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          −
        </button>
      </div>
    </div>
  );
}

export default function MapboxMapView({
  lat,
  lng,
  placeName,
  isLive = false,
  accuracy = null,
  height = 220,
  interactive = false,
  markers = null,
  onPickLocation,
  onSelectMarker,
  onTokenChange,
  showTokenSettings = false,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const engineRef = useRef(null);
  const markerRef = useRef(null);
  const extraMarkersRef = useRef([]);
  const onPickRef = useRef(onPickLocation);
  const onSelectMarkerRef = useRef(onSelectMarker);

  const [token, setToken] = useState(() => getMapboxToken());
  const [tokenDraft, setTokenDraft] = useState(() => getMapboxToken());
  const [tokenPanelOpen, setTokenPanelOpen] = useState(false);
  const [mapStyleKey, setMapStyleKey] = useState('streets');
  const [useRasterFallback, setUseRasterFallback] = useState(false);
  const [use2DFallback, setUse2DFallback] = useState(false);
  const [mapError, setMapError] = useState('');

  onPickRef.current = onPickLocation;
  onSelectMarkerRef.current = onSelectMarker;

  const hasToken = hasValidMapboxToken(token);
  const centerLat = typeof lat === 'number' ? lat : 10.7769;
  const centerLng = typeof lng === 'number' ? lng : 106.7009;
  const hasMultiMarkers = Boolean(markers && Array.isArray(markers));

  useEffect(() => {
    if (use2DFallback) return undefined;
    const node = containerRef.current;
    if (!node) return undefined;

    setMapError('');
    const engine = hasToken ? mapboxgl : maplibregl;
    engineRef.current = engine;

    if (hasToken) {
      mapboxgl.accessToken = token;
    }

    const activeStyle = hasToken
      ? (MAPBOX_STYLES.find((s) => s.key === mapStyleKey) || MAPBOX_STYLES[0]).url
      : useRasterFallback
        ? ARCGIS_RASTER_STYLE
        : OPENFREEMAP_VECTOR_STYLE;

    let map;
    try {
      map = new engine.Map({
        container: node,
        style: activeStyle,
        center: [centerLng, centerLat],
        zoom: hasMultiMarkers ? 5.2 : 13.5,
        attributionControl: false,
        failIfMajorPerformanceCaveat: false,
        canvasContextAttributes: { failIfMajorPerformanceCaveat: false },
      });

      map.addControl(new engine.NavigationControl({ showCompass: false }), 'top-right');

      map.on('load', () => {
        map.resize();
      });

      map.on('error', (err) => {
        const status = err?.error?.status;
        const msg = String(err?.error?.message || '').toLowerCase();
        if (hasToken && (status === 401 || msg.includes('access token'))) {
          setMapError('Mapbox Token không hợp lệ hoặc đã hết hạn.');
          return;
        }
        if (msg.includes('webgl')) {
          setUse2DFallback(true);
          return;
        }
        if (!hasToken && !useRasterFallback) {
          setUseRasterFallback(true);
        }
      });

      if (interactive) {
        map.on('click', (event) => {
          onPickRef.current?.({
            lat: event.lngLat.lat,
            lng: event.lngLat.lng,
          });
        });
      }

      mapRef.current = map;
    } catch {
      setUse2DFallback(true);
    }

    return () => {
      extraMarkersRef.current.forEach((m) => m.remove());
      extraMarkersRef.current = [];
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [
    token,
    hasToken,
    mapStyleKey,
    interactive,
    hasMultiMarkers,
    useRasterFallback,
    use2DFallback,
  ]);

  useEffect(() => {
    if (use2DFallback) return;
    const map = mapRef.current;
    const engine = engineRef.current || (hasToken ? mapboxgl : maplibregl);
    if (!map) return;

    if (markers && Array.isArray(markers)) {
      extraMarkersRef.current.forEach((m) => m.remove());
      extraMarkersRef.current = [];

      markers.forEach((item) => {
        if (typeof item.lat !== 'number' || typeof item.lng !== 'number') return;

        const el = document.createElement('button');
        el.type = 'button';
        el.style.width = item.isBreaking ? '18px' : '15px';
        el.style.height = item.isBreaking ? '18px' : '15px';
        el.style.borderRadius = '999px';
        el.style.border = '2.5px solid #ffffff';
        el.style.cursor = 'pointer';
        el.style.boxShadow = '0 2px 8px rgba(15, 23, 42, 0.35)';
        el.style.backgroundColor = item.isLive
          ? '#DC2626'
          : item.isEvent
            ? '#059669'
            : '#2563EB';
        el.title = `${item.title} (${item.placeName})`;
        el.onclick = (e) => {
          e.stopPropagation();
          onSelectMarkerRef.current?.(item);
        };

        const m = new engine.Marker({ element: el })
          .setLngLat([item.lng, item.lat])
          .addTo(map);
        extraMarkersRef.current.push(m);
      });
      return;
    }

    if (typeof lat !== 'number' || typeof lng !== 'number') return;

    if (!markerRef.current) {
      const markerEl = document.createElement('div');
      markerEl.style.width = '18px';
      markerEl.style.height = '18px';
      markerEl.style.borderRadius = '999px';
      markerEl.style.border = '3px solid #ffffff';
      markerEl.style.backgroundColor = isLive ? '#DC2626' : '#2563EB';
      markerEl.style.boxShadow = isLive
        ? '0 0 0 6px rgba(220, 38, 38, 0.25)'
        : '0 2px 8px rgba(37, 99, 235, 0.45)';

      const marker = new engine.Marker({
        element: markerEl,
        draggable: interactive,
      })
        .setLngLat([lng, lat])
        .addTo(map);

      if (interactive) {
        marker.on('dragend', () => {
          const pos = marker.getLngLat();
          onPickRef.current?.({ lat: pos.lat, lng: pos.lng });
        });
      }

      markerRef.current = marker;
    } else {
      markerRef.current.setLngLat([lng, lat]);
      const el = markerRef.current.getElement();
      if (el) {
        el.style.backgroundColor = isLive ? '#DC2626' : '#2563EB';
        el.style.boxShadow = isLive
          ? '0 0 0 6px rgba(220, 38, 38, 0.25)'
          : '0 2px 8px rgba(37, 99, 235, 0.45)';
      }
    }

    map.easeTo({ center: [lng, lat], duration: 450 });
  }, [lat, lng, isLive, interactive, markers, hasToken, useRasterFallback, use2DFallback]);

  const handleSaveToken = () => {
    const saved = saveMapboxToken(tokenDraft);
    setUseRasterFallback(false);
    setToken(saved);
    setTokenPanelOpen(false);
    onTokenChange?.(saved);
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.topOverlayBar}>
        <View style={styles.providerPill}>
          <Ionicons
            name={isLive ? 'radio' : 'map-outline'}
            size={13}
            color={isLive ? COLORS.live : COLORS.accent}
          />
          <Text style={[styles.providerText, isLive && styles.liveText]}>
            {isLive
              ? 'LIVE GPS • Bản đồ'
              : hasToken
                ? 'Mapbox GL'
                : use2DFallback
                  ? 'Bản đồ 2D'
                  : 'Bản đồ Trực tuyến'}
          </Text>
        </View>

        <View style={styles.topRightControls}>
          {hasToken ? (
            <View style={styles.styleSwitchRow}>
              {MAPBOX_STYLES.map((st) => {
                const active = mapStyleKey === st.key;
                return (
                  <Pressable
                    key={st.key}
                    onPress={() => setMapStyleKey(st.key)}
                    style={[styles.styleChip, active && styles.styleChipActive]}
                  >
                    <Text
                      style={[
                        styles.styleChipText,
                        active && styles.styleChipTextActive,
                      ]}
                    >
                      {st.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : !use2DFallback ? (
            <Pressable
              onPress={() => setUseRasterFallback((v) => !v)}
              style={styles.tokenBtn}
            >
              <Ionicons name="layers-outline" size={12} color={COLORS.ink} />
              <Text style={styles.tokenBtnText}>
                {useRasterFallback ? 'Vector' : 'Esri Map'}
              </Text>
            </Pressable>
          ) : null}

          {showTokenSettings ? (
            <Pressable
              onPress={() => setTokenPanelOpen((v) => !v)}
              style={styles.tokenBtn}
            >
              <Ionicons name="key-outline" size={12} color={COLORS.ink} />
              <Text style={styles.tokenBtnText}>
                {hasToken ? 'Token ✓' : 'Mapbox Token'}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {tokenPanelOpen ? (
        <View style={styles.tokenPanel}>
          <Text style={styles.tokenHint}>
            Dán Mapbox Public Token (`pk.ey...`) để bật lớp bản đồ Mapbox Streets/Satellite & Geocoding chính thức:
          </Text>
          <View style={styles.tokenInputRow}>
            <TextInput
              style={styles.tokenInput}
              value={tokenDraft}
              onChangeText={setTokenDraft}
              placeholder="pk.eyJ1Ijoi..."
              placeholderTextColor={COLORS.inkLight}
              autoCapitalize="none"
            />
            <Pressable onPress={handleSaveToken} style={styles.tokenSaveBtn}>
              <Text style={styles.tokenSaveText}>Áp dụng</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {mapError ? (
        <View style={[styles.errorBox, { height }]}>
          <Ionicons name="warning-outline" size={22} color={COLORS.live} />
          <Text style={styles.errorText}>{mapError}</Text>
        </View>
      ) : use2DFallback ? (
        <View style={[styles.mapBox, { height }]}>
          <SlippyTileMap2D
            lat={centerLat}
            lng={centerLng}
            isLive={isLive}
            height={height}
            interactive={interactive}
            markers={markers}
            hasToken={hasToken}
            token={token}
            mapStyleKey={mapStyleKey}
            onPickLocation={(coords) => onPickRef.current?.(coords)}
            onSelectMarker={(item) => onSelectMarkerRef.current?.(item)}
          />
        </View>
      ) : (
        <View style={[styles.mapBox, { height }]}>
          <div
            ref={containerRef}
            style={{
              width: '100%',
              height: '100%',
              position: 'relative',
              borderRadius: 12,
              overflow: 'hidden',
            }}
          />
        </View>
      )}

      {!markers ? (
        <View style={styles.coordBar}>
          <View style={styles.coordLeft}>
            <Ionicons
              name="location"
              size={13}
              color={isLive ? COLORS.live : COLORS.accent}
            />
            <Text style={styles.placeText} numberOfLines={1}>
              {placeName || formatCoords(centerLat, centerLng)}
            </Text>
          </View>
          <Text style={styles.coordRight}>
            {formatCoords(centerLat, centerLng)}
            {accuracy ? ` • ±${accuracy}m` : ''}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.surface,
  },
  topOverlayBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: COLORS.surfaceSoft,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  providerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  providerText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.accent,
  },
  liveText: {
    color: COLORS.live,
  },
  topRightControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  styleSwitchRow: {
    flexDirection: 'row',
    gap: 4,
  },
  styleChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  styleChipActive: {
    backgroundColor: COLORS.cosmic,
    borderColor: COLORS.cosmic,
  },
  styleChipText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  styleChipTextActive: {
    color: COLORS.white,
  },
  tokenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tokenBtnText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: COLORS.ink,
  },
  tokenPanel: {
    padding: 10,
    gap: 7,
    backgroundColor: COLORS.blueSoft,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  tokenHint: {
    fontSize: 11.5,
    color: COLORS.ink,
    lineHeight: 16,
  },
  tokenInputRow: {
    flexDirection: 'row',
    gap: 6,
  },
  tokenInput: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 12,
    color: COLORS.ink,
  },
  tokenSaveBtn: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 12,
    justifyContent: 'center',
    borderRadius: 8,
  },
  tokenSaveText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
  mapBox: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceMuted,
  },
  errorBox: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    gap: 6,
    backgroundColor: COLORS.liveSoft,
  },
  errorText: {
    fontSize: 12.5,
    color: COLORS.live,
    fontWeight: '600',
    textAlign: 'center',
  },
  coordBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  coordLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
    minWidth: 140,
  },
  placeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.ink,
    flex: 1,
  },
  coordRight: {
    fontSize: 11,
    color: COLORS.inkLight,
    fontWeight: '600',
  },
});
