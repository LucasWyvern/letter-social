import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CATEGORIES, COLORS, POST_TYPES } from '../theme/colors';
import {
  getMapboxToken,
  REGION_PRESETS,
  reverseGeocode,
  searchPlaces,
  watchRealtimeLocation,
} from '../utils/mapboxLocation';
import MapboxMapView from './MapboxMapView';

const FORM_CATEGORIES = CATEGORIES.filter((item) => item !== 'Tất cả');
const QUICK_REGIONS = ['TP. Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Toàn quốc', 'Trực tuyến'];

export default function CreatePostForm({ onAddPost, onClose, initialLocation }) {
  const [postType, setPostType] = useState('news');
  const [category, setCategory] = useState('Tin nóng');
  const [recipient, setRecipient] = useState(initialLocation?.placeName || 'TP. Hồ Chí Minh');
  const [eventTime, setEventTime] = useState('Vừa cập nhật');
  const [visibility, setVisibility] = useState('public');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [locationMeta, setLocationMeta] = useState(
    initialLocation
      ? { ...initialLocation }
      : {
          ...REGION_PRESETS['TP. Hồ Chí Minh'],
          isLive: false,
        },
  );
  const [showMapPicker, setShowMapPicker] = useState(Boolean(initialLocation));
  const [isLiveTracking, setIsLiveTracking] = useState(false);
  const [gpsStatus, setGpsStatus] = useState('');
  const [placeQuery, setPlaceQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearchingPlace, setIsSearchingPlace] = useState(false);
  const [mapboxToken, setMapboxToken] = useState(() => getMapboxToken());

  const stopWatchRef = useRef(null);
  const lastGeocodeRef = useRef(0);

  useEffect(() => {
    if (!initialLocation) return;
    setLocationMeta({ ...initialLocation });
    if (initialLocation.placeName) {
      setRecipient(initialLocation.placeName);
    }
    setShowMapPicker(true);
    setGpsStatus('');
  }, [initialLocation]);

  const stopGpsWatch = () => {
    if (stopWatchRef.current) {
      stopWatchRef.current();
      stopWatchRef.current = null;
    }
    setIsLiveTracking(false);
  };

  useEffect(() => {
    return () => {
      stopGpsWatch();
    };
  }, []);

  const handleToggleRealtimeGps = async () => {
    if (isLiveTracking) {
      stopGpsWatch();
      setLocationMeta((prev) => (prev ? { ...prev, isLive: false } : prev));
      setGpsStatus('Đã tạm dừng GPS trực tiếp.');
      return;
    }

    setGpsStatus('Đang định vị GPS...');
    setIsLiveTracking(true);
    setShowMapPicker(true);

    const stopFn = await watchRealtimeLocation({
      onUpdate: async ({ lat, lng, accuracy }) => {
        const now = Date.now();
        setLocationMeta((prev) => ({
          lat,
          lng,
          accuracy,
          isLive: true,
          placeName: prev?.placeName || 'Đang xác định địa chỉ...',
        }));
        setGpsStatus(`Live GPS • ±${accuracy || 10}m`);

        if (now - lastGeocodeRef.current > 4500) {
          lastGeocodeRef.current = now;
          const resolvedName = await reverseGeocode(lat, lng, mapboxToken);
          setLocationMeta((prev) =>
            prev ? { ...prev, placeName: resolvedName } : prev,
          );
          setRecipient(resolvedName);
        }
      },
      onError: (msg) => {
        setIsLiveTracking(false);
        setGpsStatus(msg);
      },
    });

    stopWatchRef.current = stopFn;
  };

  const handlePickPresetRegion = (regionName) => {
    stopGpsWatch();
    setRecipient(regionName);
    setGpsStatus('');
    const preset = REGION_PRESETS[regionName];
    if (preset) {
      setLocationMeta({ ...preset, isLive: false });
    } else {
      setLocationMeta(null);
    }
  };

  const handleSearchPlace = async () => {
    if (!placeQuery.trim()) return;
    setIsSearchingPlace(true);
    setGpsStatus('');
    try {
      const results = await searchPlaces(placeQuery, mapboxToken);
      setSearchResults(results);
      if (results.length === 0) {
        setGpsStatus('Không tìm thấy địa điểm.');
      }
    } catch {
      setGpsStatus('Không thể tìm địa điểm lúc này.');
    } finally {
      setIsSearchingPlace(false);
    }
  };

  const handleSelectSearchResult = (item) => {
    stopGpsWatch();
    setLocationMeta({
      lat: item.lat,
      lng: item.lng,
      placeName: item.shortName || item.placeName,
      isLive: false,
    });
    setRecipient(item.shortName || item.placeName);
    setSearchResults([]);
    setPlaceQuery('');
    setShowMapPicker(true);
    setGpsStatus('');
  };

  const handlePickOnMap = async ({ lat, lng }) => {
    stopGpsWatch();
    setLocationMeta({
      lat,
      lng,
      placeName: 'Đang xác định địa điểm...',
      isLive: false,
    });
    const resolvedName = await reverseGeocode(lat, lng, mapboxToken);
    setLocationMeta({
      lat,
      lng,
      placeName: resolvedName,
      isLive: false,
    });
    setRecipient(resolvedName);
  };

  const handleSubmit = () => {
    if (!title.trim() || !body.trim()) {
      setErrorMsg('Vui lòng nhập tiêu đề và nội dung trước khi đăng.');
      return;
    }

    stopGpsWatch();
    onAddPost({
      id: null,
      postType,
      category,
      recipient: recipient.trim() || locationMeta?.placeName || 'Toàn quốc',
      eventTime: eventTime.trim() || 'Vừa cập nhật',
      locationMeta,
      visibility,
      title: title.trim(),
      body: body.trim(),
    });

    setTitle('');
    setBody('');
    setErrorMsg('');
    onClose?.();
  };

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleWrap}>
          <Ionicons name="flash" size={18} color={COLORS.accent} />
          <Text style={styles.heading}>Chia sẻ cập nhật mới</Text>
        </View>
        {onClose ? (
          <Pressable
            onPress={() => {
              stopGpsWatch();
              onClose();
            }}
            hitSlop={8}
          >
            <Ionicons name="close" size={19} color={COLORS.inkMuted} />
          </Pressable>
        ) : null}
      </View>

      {errorMsg ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle-outline" size={16} color={COLORS.live} />
          <Text style={styles.errorText}>{errorMsg}</Text>
        </View>
      ) : null}

      <TextInput
        style={styles.titleInput}
        value={title}
        onChangeText={(text) => {
          setTitle(text);
          if (errorMsg) setErrorMsg('');
        }}
        placeholder="Tiêu đề ngắn gọn..."
        placeholderTextColor={COLORS.inkLight}
      />

      <TextInput
        style={[styles.input, styles.textArea]}
        value={body}
        onChangeText={(text) => {
          setBody(text);
          if (errorMsg) setErrorMsg('');
        }}
        placeholder="Chuyện gì đang xảy ra? Chia sẻ ngay..."
        placeholderTextColor={COLORS.inkLight}
        multiline
        textAlignVertical="top"
      />

      <View style={styles.rowGroup}>
        <View style={styles.chipRow}>
          {POST_TYPES.map((item) => {
            const active = postType === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => setPostType(item.key)}
                style={[styles.typeChip, active && styles.typeChipActive]}
              >
                <Ionicons
                  name={item.icon}
                  size={13}
                  color={active ? COLORS.white : COLORS.inkMuted}
                />
                <Text
                  style={[styles.typeChipText, active && styles.typeChipTextActive]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.chipRow}>
          {FORM_CATEGORIES.map((item) => {
            const active = category === item;
            return (
              <Pressable
                key={item}
                onPress={() => setCategory(item)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.locationSection}>
        <View style={styles.locationControlRow}>
          <View style={styles.locPill}>
            <Ionicons
              name={isLiveTracking ? 'radio' : 'location'}
              size={14}
              color={isLiveTracking ? COLORS.live : COLORS.accent}
            />
            <Text style={styles.locPillText} numberOfLines={1}>
              {locationMeta?.placeName || recipient || 'Chưa gắn vị trí'}
            </Text>
          </View>

          <Pressable
            onPress={handleToggleRealtimeGps}
            style={[
              styles.liveGpsBtn,
              isLiveTracking && styles.liveGpsBtnActive,
            ]}
          >
            <Ionicons
              name={isLiveTracking ? 'radio' : 'locate-outline'}
              size={14}
              color={COLORS.white}
            />
            <Text style={styles.liveGpsBtnText}>
              {isLiveTracking ? 'Đang phát GPS' : 'GPS Live'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setShowMapPicker((prev) => !prev)}
            style={[styles.mapToggleBtn, showMapPicker && styles.mapToggleBtnActive]}
          >
            <Ionicons
              name="map-outline"
              size={14}
              color={showMapPicker ? COLORS.accent : COLORS.ink}
            />
            <Text
              style={[
                styles.mapToggleText,
                showMapPicker && styles.mapToggleTextActive,
              ]}
            >
              {showMapPicker ? 'Ẩn bản đồ' : 'Chọn trên bản đồ'}
            </Text>
          </Pressable>

          {locationMeta ? (
            <Pressable
              onPress={() => {
                stopGpsWatch();
                setLocationMeta(null);
                setGpsStatus('');
              }}
              style={styles.clearLocBtn}
            >
              <Ionicons name="close-outline" size={14} color={COLORS.inkMuted} />
            </Pressable>
          ) : null}
        </View>

        {gpsStatus ? <Text style={styles.gpsStatusText}>{gpsStatus}</Text> : null}

        {showMapPicker ? (
          <>
            <View style={styles.searchPlaceRow}>
              <TextInput
                style={[styles.input, styles.searchPlaceInput]}
                value={placeQuery}
                onChangeText={setPlaceQuery}
                onSubmitEditing={handleSearchPlace}
                placeholder="Tìm địa điểm (VD: Bitexco, Hồ Gươm...)"
                placeholderTextColor={COLORS.inkLight}
              />
              <Pressable
                onPress={handleSearchPlace}
                style={styles.searchPlaceBtn}
                disabled={isSearchingPlace}
              >
                <Ionicons name="search" size={14} color={COLORS.white} />
                <Text style={styles.searchPlaceBtnText}>
                  {isSearchingPlace ? '...' : 'Tìm'}
                </Text>
              </Pressable>
            </View>

            {searchResults.length > 0 ? (
              <View style={styles.searchResultBox}>
                {searchResults.map((item) => (
                  <Pressable
                    key={item.id}
                    onPress={() => handleSelectSearchResult(item)}
                    style={styles.searchResultItem}
                  >
                    <Ionicons name="location-outline" size={14} color={COLORS.accent} />
                    <Text style={styles.searchResultText} numberOfLines={2}>
                      {item.placeName}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}

            <View style={styles.chipRow}>
              {QUICK_REGIONS.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => handlePickPresetRegion(item)}
                  style={[styles.chip, recipient === item && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, recipient === item && styles.chipTextActive]}
                  >
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>

            {locationMeta ? (
              <MapboxMapView
                lat={locationMeta.lat}
                lng={locationMeta.lng}
                placeName={locationMeta.placeName}
                isLive={Boolean(locationMeta.isLive)}
                accuracy={locationMeta.accuracy}
                height={185}
                interactive
                showTokenSettings
                onPickLocation={handlePickOnMap}
                onTokenChange={(nextToken) => setMapboxToken(nextToken)}
              />
            ) : null}
          </>
        ) : null}
      </View>

      <View style={styles.inlineInputs}>
        <TextInput
          style={[styles.input, styles.halfInput]}
          value={recipient}
          onChangeText={setRecipient}
          placeholder="Khu vực hiển thị"
          placeholderTextColor={COLORS.inkLight}
        />
        <TextInput
          style={[styles.input, styles.halfInput]}
          value={eventTime}
          onChangeText={setEventTime}
          placeholder="Thời điểm"
          placeholderTextColor={COLORS.inkLight}
        />
      </View>

      <View style={styles.footerRow}>
        <View style={styles.visToggle}>
          <Pressable
            onPress={() => setVisibility('public')}
            style={[styles.visBtn, visibility === 'public' && styles.visBtnActive]}
          >
            <Text
              style={[
                styles.visBtnText,
                visibility === 'public' && styles.visBtnTextActive,
              ]}
            >
              Công khai
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setVisibility('private')}
            style={[styles.visBtn, visibility === 'private' && styles.visBtnPrivate]}
          >
            <Text
              style={[
                styles.visBtnText,
                visibility === 'private' && styles.visBtnPrivateText,
              ]}
            >
              Riêng tư
            </Text>
          </Pressable>
        </View>

        <Pressable onPress={handleSubmit} style={styles.submitBtn}>
          <Ionicons name="paper-plane-outline" size={15} color={COLORS.white} />
          <Text style={styles.submitBtnText}>Đăng ngay</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: 16,
    marginBottom: 14,
    gap: 10,
    shadowColor: COLORS.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heading: {
    fontSize: 15.5,
    fontWeight: '800',
    color: COLORS.ink,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.liveSoft,
    padding: 10,
    borderRadius: 10,
  },
  errorText: {
    color: COLORS.live,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  titleInput: {
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.ink,
  },
  rowGroup: {
    gap: 8,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.surfaceSoft,
  },
  typeChipActive: {
    backgroundColor: COLORS.cosmic,
    borderColor: COLORS.cosmic,
  },
  typeChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  typeChipTextActive: {
    color: COLORS.white,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.surfaceSoft,
  },
  chipActive: {
    backgroundColor: COLORS.accentSoft,
    borderColor: COLORS.accent,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  chipTextActive: {
    color: COLORS.accent,
    fontWeight: '700',
  },
  locationSection: {
    gap: 8,
    padding: 10,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  locationControlRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  },
  locPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    maxWidth: 240,
  },
  locPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.ink,
  },
  liveGpsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  liveGpsBtnActive: {
    backgroundColor: COLORS.live,
  },
  liveGpsBtnText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
  mapToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  mapToggleBtnActive: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.accentSoft,
  },
  mapToggleText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.ink,
  },
  mapToggleTextActive: {
    color: COLORS.accent,
    fontWeight: '700',
  },
  clearLocBtn: {
    padding: 5,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  gpsStatusText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.accent,
  },
  searchPlaceRow: {
    flexDirection: 'row',
    gap: 8,
  },
  searchPlaceInput: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  searchPlaceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.cosmic,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  searchPlaceBtnText: {
    color: COLORS.white,
    fontSize: 12.5,
    fontWeight: '700',
  },
  searchResultBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    overflow: 'hidden',
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceSoft,
  },
  searchResultText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.ink,
  },
  inlineInputs: {
    flexDirection: 'row',
    gap: 8,
  },
  halfInput: {
    flex: 1,
  },
  input: {
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13.5,
    color: COLORS.ink,
  },
  textArea: {
    minHeight: 92,
    lineHeight: 20,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 2,
  },
  visToggle: {
    flexDirection: 'row',
    gap: 6,
  },
  visBtn: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.surfaceSoft,
  },
  visBtnActive: {
    backgroundColor: COLORS.sageSoft,
    borderColor: COLORS.sage,
  },
  visBtnPrivate: {
    backgroundColor: COLORS.goldSoft,
    borderColor: COLORS.gold,
  },
  visBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  visBtnTextActive: {
    color: COLORS.sage,
  },
  visBtnPrivateText: {
    color: COLORS.gold,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 999,
  },
  submitBtnText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
});
