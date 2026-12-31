import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CATEGORIES, COLORS, POST_TYPES } from '../theme/colors';
import {
  getMapboxToken,
  REGION_PRESETS,
  reverseGeocode,
  searchPlaces,
  watchRealtimeLocation,
} from '../utils/mapboxLocation';
import { useResponsive } from '../utils/responsive';
import MapboxMapView from './MapboxMapView';

const COMPOSE_CATEGORIES = CATEGORIES.filter((item) => item !== 'Tất cả');
const QUICK_REGIONS = ['TP. Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Toàn quốc', 'Trực tuyến'];

export default function ComposeModal({ visible, editingLetter, onClose, onSubmit }) {
  const [postType, setPostType] = useState('news');
  const [recipient, setRecipient] = useState('TP. Hồ Chí Minh');
  const [eventTime, setEventTime] = useState('Vừa cập nhật');
  const [category, setCategory] = useState('Tin nóng');
  const [visibility, setVisibility] = useState('public');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [locationMeta, setLocationMeta] = useState(REGION_PRESETS['TP. Hồ Chí Minh']);
  const [isLiveTracking, setIsLiveTracking] = useState(false);
  const [gpsStatus, setGpsStatus] = useState('');
  const [placeQuery, setPlaceQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearchingPlace, setIsSearchingPlace] = useState(false);
  const [mapboxToken, setMapboxToken] = useState(() => getMapboxToken());

  const stopWatchRef = useRef(null);
  const lastGeocodeRef = useRef(0);
  const { isPhone } = useResponsive();

  const stopGpsWatch = () => {
    if (stopWatchRef.current) {
      stopWatchRef.current();
      stopWatchRef.current = null;
    }
    setIsLiveTracking(false);
  };

  useEffect(() => {
    if (!visible) {
      stopGpsWatch();
      return;
    }

    setSearchResults([]);
    setPlaceQuery('');
    setGpsStatus('');
    setMapboxToken(getMapboxToken());

    if (editingLetter) {
      setPostType(editingLetter.postType || 'news');
      setRecipient(editingLetter.recipient || 'TP. Hồ Chí Minh');
      setEventTime(editingLetter.eventTime || 'Vừa cập nhật');
      setCategory(editingLetter.category || 'Tin nóng');
      setVisibility(editingLetter.visibility || 'public');
      setTitle(editingLetter.title);
      setBody(editingLetter.body);
      setLocationMeta(
        editingLetter.locationMeta || REGION_PRESETS[editingLetter.recipient] || null,
      );
      setErrorMsg('');
    } else {
      setPostType('news');
      setRecipient('TP. Hồ Chí Minh');
      setEventTime('Vừa cập nhật');
      setCategory('Tin nóng');
      setVisibility('public');
      setTitle('');
      setBody('');
      setLocationMeta({
        ...REGION_PRESETS['TP. Hồ Chí Minh'],
        isLive: false,
      });
      setErrorMsg('');
    }

    return () => {
      stopGpsWatch();
    };
  }, [visible, editingLetter]);

  const handleToggleRealtimeGps = async () => {
    if (isLiveTracking) {
      stopGpsWatch();
      setLocationMeta((prev) => (prev ? { ...prev, isLive: false } : prev));
      setGpsStatus('Đã tạm dừng theo dõi GPS thời gian thực.');
      return;
    }

    setGpsStatus('Đang kết nối tín hiệu GPS thời gian thực...');
    setIsLiveTracking(true);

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
        setGpsStatus(`Đang phát vị trí thời gian thực • Sai số ±${accuracy || 10}m`);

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
        setGpsStatus('Không tìm thấy địa điểm phù hợp.');
      }
    } catch {
      setGpsStatus('Không thể tìm kiếm địa điểm lúc này.');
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
    setGpsStatus('');
  };

  const handlePickOnMap = async ({ lat, lng }) => {
    stopGpsWatch();
    setLocationMeta({
      lat,
      lng,
      placeName: 'Đang lấy tên địa điểm...',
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
      const msg = 'Vui lòng nhập đầy đủ tiêu đề và nội dung bản tin.';
      setErrorMsg(msg);
      if (Platform.OS !== 'web') {
        Alert.alert('Thiếu thông tin', msg);
      }
      return;
    }

    stopGpsWatch();
    onSubmit({
      id: editingLetter?.id || null,
      postType,
      recipient: recipient.trim() || locationMeta?.placeName || 'Toàn quốc',
      eventTime: eventTime.trim() || 'Vừa cập nhật',
      locationMeta,
      category,
      visibility,
      title: title.trim(),
      body: body.trim(),
    });
    onClose();
  };

  const isEditing = Boolean(editingLetter);

  return (
    <Modal
      visible={visible}
      animationType={isPhone ? 'slide' : 'fade'}
      transparent={!isPhone}
      onRequestClose={() => {
        stopGpsWatch();
        onClose();
      }}
    >
      <View style={[styles.backdrop, !isPhone && styles.backdropCentered]}>
        <KeyboardAvoidingView
          style={[styles.container, !isPhone && styles.dialogCard]}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={[styles.header, !isPhone && styles.dialogHeader]}>
            <Pressable
              onPress={() => {
                setErrorMsg('');
                stopGpsWatch();
                onClose();
              }}
              hitSlop={10}
            >
              <Text style={styles.cancelText}>Hủy</Text>
            </Pressable>
            <Text style={styles.headerTitle}>
              {isEditing ? 'Chỉnh sửa bản tin' : 'Đăng tin tức / sự kiện'}
            </Text>
            <Pressable onPress={handleSubmit} style={styles.sendBtn}>
              <Ionicons
                name={isEditing ? 'checkmark-outline' : 'flash-outline'}
                size={16}
                color={COLORS.white}
              />
              <Text style={styles.sendBtnText}>
                {isEditing ? 'Lưu' : 'Phát tin'}
              </Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.formContent}>
            {errorMsg ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle-outline" size={16} color={COLORS.live} />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            ) : null}

            <Text style={styles.label}>Loại bản tin</Text>
            <View style={styles.chipRow}>
              {POST_TYPES.map((item) => {
                const isActive = postType === item.key;
                return (
                  <Pressable
                    key={item.key}
                    onPress={() => setPostType(item.key)}
                    style={[styles.typeChip, isActive && styles.typeChipActive]}
                  >
                    <Ionicons
                      name={item.icon}
                      size={14}
                      color={isActive ? COLORS.white : COLORS.inkMuted}
                    />
                    <Text
                      style={[
                        styles.typeChipText,
                        isActive && styles.typeChipTextActive,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.label}>Vị trí check-in thời gian thực (Mapbox)</Text>
            <View style={styles.locationControlRow}>
              <Pressable
                onPress={handleToggleRealtimeGps}
                style={[
                  styles.liveGpsBtn,
                  isLiveTracking && styles.liveGpsBtnActive,
                ]}
              >
                <Ionicons
                  name={isLiveTracking ? 'radio' : 'locate-outline'}
                  size={15}
                  color={COLORS.white}
                />
                <Text style={styles.liveGpsBtnText}>
                  {isLiveTracking
                    ? 'Đang phát GPS Live (Nhấn để dừng)'
                    : 'Lấy vị trí thời gian thực (Live GPS)'}
                </Text>
              </Pressable>

              {locationMeta ? (
                <Pressable
                  onPress={() => {
                    stopGpsWatch();
                    setLocationMeta(null);
                    setGpsStatus('Đã gỡ ghim bản đồ khỏi bài đăng.');
                  }}
                  style={styles.clearLocBtn}
                >
                  <Ionicons name="close-outline" size={15} color={COLORS.inkMuted} />
                  <Text style={styles.clearLocText}>Bỏ ghim</Text>
                </Pressable>
              ) : null}
            </View>

            {gpsStatus ? <Text style={styles.gpsStatusText}>{gpsStatus}</Text> : null}

            <View style={styles.searchPlaceRow}>
              <TextInput
                style={[styles.input, styles.searchPlaceInput]}
                value={placeQuery}
                onChangeText={setPlaceQuery}
                onSubmitEditing={handleSearchPlace}
                placeholder="Tìm địa điểm trên Mapbox (VD: Bitexco, Hồ Gươm...)"
                placeholderTextColor={COLORS.inkLight}
              />
              <Pressable
                onPress={handleSearchPlace}
                style={styles.searchPlaceBtn}
                disabled={isSearchingPlace}
              >
                <Ionicons name="search" size={15} color={COLORS.white} />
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
                    <Ionicons name="location-outline" size={15} color={COLORS.accent} />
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
              <View style={styles.mapPreviewWrap}>
                <MapboxMapView
                  lat={locationMeta.lat}
                  lng={locationMeta.lng}
                  placeName={locationMeta.placeName}
                  isLive={Boolean(locationMeta.isLive)}
                  accuracy={locationMeta.accuracy}
                  height={200}
                  interactive
                  showTokenSettings
                  onPickLocation={handlePickOnMap}
                  onTokenChange={(nextToken) => setMapboxToken(nextToken)}
                />
                <Text style={styles.mapTipText}>
                  Mẹo: Nhấn trực tiếp lên bản đồ hoặc kéo điểm ghim để chọn vị trí chính xác.
                </Text>
              </View>
            ) : null}

            <Text style={styles.label}>Khu vực / Địa điểm hiển thị</Text>
            <TextInput
              style={styles.input}
              value={recipient}
              onChangeText={setRecipient}
              placeholder="Ví dụ: Quận 1, TP. Hồ Chí Minh"
              placeholderTextColor={COLORS.inkLight}
            />

            <Text style={styles.label}>Thời gian / Trạng thái sự kiện</Text>
            <TextInput
              style={styles.input}
              value={eventTime}
              onChangeText={setEventTime}
              placeholder="Ví dụ: Đang diễn ra • 19:30 hoặc Vừa cập nhật"
              placeholderTextColor={COLORS.inkLight}
            />

            <Text style={styles.label}>Phạm vi hiển thị</Text>
            <View style={styles.visibilityRow}>
              <Pressable
                onPress={() => setVisibility('public')}
                style={[
                  styles.visOption,
                  visibility === 'public' && styles.visOptionActive,
                ]}
              >
                <Ionicons
                  name="globe-outline"
                  size={16}
                  color={visibility === 'public' ? COLORS.sage : COLORS.inkMuted}
                />
                <Text
                  style={[
                    styles.visText,
                    visibility === 'public' && styles.visTextActive,
                  ]}
                >
                  Công khai lên Bảng tin
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setVisibility('private')}
                style={[
                  styles.visOption,
                  visibility === 'private' && styles.visOptionPrivate,
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={16}
                  color={visibility === 'private' ? COLORS.gold : COLORS.inkMuted}
                />
                <Text
                  style={[
                    styles.visText,
                    visibility === 'private' && styles.visTextPrivate,
                  ]}
                >
                  Chỉ mình tôi
                </Text>
              </Pressable>
            </View>

            <Text style={styles.label}>Chuyên mục</Text>
            <View style={styles.chipRow}>
              {COMPOSE_CATEGORIES.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setCategory(item)}
                  style={[styles.chip, category === item && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, category === item && styles.chipTextActive]}
                  >
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.label}>Tiêu đề tin tức / sự kiện</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={(text) => {
                setTitle(text);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Ví dụ: Trực tiếp sự kiện ra mắt công nghệ mới..."
              placeholderTextColor={COLORS.inkLight}
            />

            <Text style={styles.label}>Nội dung chi tiết</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={body}
              onChangeText={(text) => {
                setBody(text);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Nhập thông tin nhanh, chính xác và ngắn gọn..."
              placeholderTextColor={COLORS.inkLight}
              multiline
              textAlignVertical="top"
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  backdropCentered: {
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 680,
    maxHeight: '92%',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 54 : 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    backgroundColor: COLORS.surface,
  },
  dialogHeader: {
    paddingTop: 14,
  },
  cancelText: {
    fontSize: 15,
    color: COLORS.inkMuted,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.ink,
  },
  sendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  sendBtnText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  formContent: {
    padding: 16,
    paddingBottom: 36,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.liveSoft,
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },
  errorText: {
    color: COLORS.live,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.inkMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 14,
    marginBottom: 8,
  },
  locationControlRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  },
  liveGpsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 999,
  },
  liveGpsBtnActive: {
    backgroundColor: COLORS.live,
  },
  liveGpsBtnText: {
    color: COLORS.white,
    fontSize: 12.5,
    fontWeight: '700',
  },
  clearLocBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  clearLocText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  gpsStatusText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.accent,
    marginTop: 6,
  },
  searchPlaceRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  searchPlaceInput: {
    flex: 1,
  },
  searchPlaceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.cosmic,
    paddingHorizontal: 13,
    borderRadius: 12,
  },
  searchPlaceBtnText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  searchResultBox: {
    marginTop: 6,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    overflow: 'hidden',
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceSoft,
  },
  searchResultText: {
    flex: 1,
    fontSize: 12.5,
    color: COLORS.ink,
  },
  mapPreviewWrap: {
    marginTop: 10,
    gap: 5,
  },
  mapTipText: {
    fontSize: 11.5,
    color: COLORS.inkLight,
    fontStyle: 'italic',
  },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.ink,
  },
  textArea: {
    minHeight: 130,
    lineHeight: 21,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.surface,
  },
  typeChipActive: {
    backgroundColor: COLORS.cosmic,
    borderColor: COLORS.cosmic,
  },
  typeChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  typeChipTextActive: {
    color: COLORS.white,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.surface,
  },
  chipActive: {
    backgroundColor: COLORS.accentSoft,
    borderColor: COLORS.accent,
  },
  chipText: {
    fontSize: 12.5,
    color: COLORS.inkMuted,
    fontWeight: '500',
  },
  chipTextActive: {
    color: COLORS.accent,
    fontWeight: '700',
  },
  visibilityRow: {
    flexDirection: 'row',
    gap: 10,
  },
  visOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.surface,
  },
  visOptionActive: {
    borderColor: COLORS.sage,
    backgroundColor: COLORS.sageSoft,
  },
  visOptionPrivate: {
    borderColor: COLORS.gold,
    backgroundColor: COLORS.goldSoft,
  },
  visText: {
    fontSize: 13,
    color: COLORS.inkMuted,
    fontWeight: '600',
  },
  visTextActive: {
    color: COLORS.sage,
  },
  visTextPrivate: {
    color: COLORS.gold,
  },
});
