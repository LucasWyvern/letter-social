import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import {
  formatCoords,
  getMapboxToken,
  REGION_PRESETS,
  reverseGeocode,
  searchPlaces,
} from '../utils/mapboxLocation';
import { useResponsive } from '../utils/responsive';
import MapboxMapView from './MapboxMapView';

const QUICK_MAP_LOCATIONS = ['TP. Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng'];

export default function LiveMapView({
  letters,
  onSelectLetter,
  onOpenCompose,
  selectedLocation,
  onChooseLocation,
  onCreateAtSelectedLocation,
}) {
  const { containerPadding, height, width } = useResponsive();
  const isWideMapLayout = width >= 960;

  const [selectedMarkerId, setSelectedMarkerId] = useState(null);
  const [isResolvingPick, setIsResolvingPick] = useState(false);
  const [placeQuery, setPlaceQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const geoPosts = useMemo(
    () =>
      letters.filter(
        (item) =>
          item.visibility === 'public' &&
          typeof item.locationMeta?.lat === 'number' &&
          typeof item.locationMeta?.lng === 'number',
      ),
    [letters],
  );

  const markers = useMemo(
    () =>
      geoPosts.map((item) => ({
        id: item.id,
        title: item.title,
        author: item.author,
        category: item.category,
        createdAt: item.createdAt,
        lat: item.locationMeta.lat,
        lng: item.locationMeta.lng,
        placeName: item.locationMeta.placeName || item.recipient,
        isLive: Boolean(item.locationMeta.isLive),
        isBreaking: item.postType === 'breaking',
        isEvent: item.postType === 'event',
      })),
    [geoPosts],
  );

  const selectedPost = useMemo(() => {
    if (!selectedMarkerId) return geoPosts[0] || null;
    return geoPosts.find((item) => item.id === selectedMarkerId) || geoPosts[0] || null;
  }, [geoPosts, selectedMarkerId]);

  const mapHeight = isWideMapLayout
    ? Math.max(380, Math.min(500, Math.round(height * 0.56)))
    : Math.max(270, Math.min(360, Math.round(height * 0.42)));

  const handleMapPick = async ({ lat, lng }) => {
    if (!onChooseLocation) return;
    setIsResolvingPick(true);
    onChooseLocation({
      lat,
      lng,
      placeName: 'Đang xác định địa điểm...',
      isLive: false,
    });
    const resolvedName = await reverseGeocode(lat, lng, getMapboxToken());
    onChooseLocation({
      lat,
      lng,
      placeName: resolvedName,
      isLive: false,
    });
    setIsResolvingPick(false);
  };

  const handlePickPreset = (regionName) => {
    if (!onChooseLocation) return;
    const preset = REGION_PRESETS[regionName];
    if (preset) {
      onChooseLocation({ ...preset, isLive: false });
    }
    setSearchResults([]);
  };

  const handleSearchPlace = async () => {
    if (!placeQuery.trim()) return;
    setIsSearching(true);
    try {
      const results = await searchPlaces(placeQuery, getMapboxToken());
      setSearchResults(results);
    } catch {
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectSearch = (item) => {
    if (!onChooseLocation) return;
    onChooseLocation({
      lat: item.lat,
      lng: item.lng,
      placeName: item.shortName || item.placeName,
      isLive: false,
    });
    setSearchResults([]);
    setPlaceQuery('');
  };

  return (
    <ScrollView
      contentContainerStyle={[
        styles.content,
        { paddingHorizontal: containerPadding },
      ]}
    >
      <View style={styles.headerCard}>
        <View style={styles.headerLeft}>
          <View style={styles.titleRow}>
            <Ionicons name="compass" size={19} color={COLORS.accent} />
            <Text style={styles.title}>Bản đồ Trực tiếp</Text>
          </View>
          <Text style={styles.subtitle}>
            {geoPosts.length} cập nhật trực tiếp theo vị trí thời gian thực
          </Text>
        </View>
        <Pressable onPress={onOpenCompose} style={styles.postWithGpsBtn}>
          <Ionicons name="flash" size={15} color={COLORS.white} />
          <Text style={styles.postWithGpsText}>Đăng tin từ bản đồ</Text>
        </Pressable>
      </View>

      <View style={[styles.mapLayout, isWideMapLayout && styles.mapLayoutWide]}>
        <View style={[styles.mapColumn, isWideMapLayout && styles.mapColumnWide]}>
          <View style={styles.mapToolbar}>
            <View style={styles.searchWrap}>
              <Ionicons name="search-outline" size={16} color={COLORS.inkLight} />
              <TextInput
                style={styles.searchInput}
                value={placeQuery}
                onChangeText={setPlaceQuery}
                onSubmitEditing={handleSearchPlace}
                placeholder="Tìm khu vực, địa danh..."
                placeholderTextColor={COLORS.inkLight}
              />
              {placeQuery ? (
                <Pressable
                  onPress={handleSearchPlace}
                  style={styles.searchActionBtn}
                  disabled={isSearching}
                >
                  <Text style={styles.searchActionText}>
                    {isSearching ? '...' : 'Tìm'}
                  </Text>
                </Pressable>
              ) : null}
            </View>

            <View style={styles.quickCityRow}>
              {QUICK_MAP_LOCATIONS.map((region) => {
                const isSelected = selectedLocation?.placeName?.includes(region);
                return (
                  <Pressable
                    key={region}
                    onPress={() => handlePickPreset(region)}
                    style={[styles.cityChip, isSelected && styles.cityChipActive]}
                  >
                    <Ionicons
                      name="location-outline"
                      size={12}
                      color={isSelected ? COLORS.white : COLORS.inkMuted}
                    />
                    <Text
                      style={[
                        styles.cityChipText,
                        isSelected && styles.cityChipTextActive,
                      ]}
                    >
                      {region}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {searchResults.length > 0 ? (
            <View style={styles.searchResultsBox}>
              {searchResults.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => handleSelectSearch(item)}
                  style={styles.searchResultRow}
                >
                  <Ionicons name="location" size={14} color={COLORS.accent} />
                  <Text style={styles.searchResultText} numberOfLines={1}>
                    {item.placeName}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}

          <MapboxMapView
            lat={selectedLocation?.lat ?? selectedPost?.locationMeta?.lat ?? 16.0471}
            lng={selectedLocation?.lng ?? selectedPost?.locationMeta?.lng ?? 108.2068}
            placeName={selectedLocation?.placeName}
            interactive={Boolean(onChooseLocation)}
            onPickLocation={onChooseLocation ? handleMapPick : undefined}
            height={mapHeight}
            markers={markers}
            showTokenSettings
            onSelectMarker={(marker) => setSelectedMarkerId(marker.id)}
          />

          <View style={styles.mapBottomBar}>
            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: COLORS.live }]} />
                <Text style={styles.legendText}>Live / Tin nóng</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: COLORS.event }]} />
                <Text style={styles.legendText}>Sự kiện</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: COLORS.accent }]} />
                <Text style={styles.legendText}>Khu vực</Text>
              </View>
            </View>
          </View>

          {selectedLocation ? (
            <View style={styles.pickedDock}>
              <View style={styles.pickedDockInfo}>
                <Ionicons name="pin" size={17} color={COLORS.accent} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.pickedDockTitle} numberOfLines={1}>
                    {selectedLocation.placeName || 'Vị trí đã chọn'}
                    {isResolvingPick ? ' ...' : ''}
                  </Text>
                  <Text style={styles.pickedDockCoords}>
                    {formatCoords(selectedLocation.lat, selectedLocation.lng)}
                  </Text>
                </View>
              </View>
              {onCreateAtSelectedLocation ? (
                <Pressable
                  onPress={onCreateAtSelectedLocation}
                  style={styles.pickedDockBtn}
                >
                  <Ionicons name="create-outline" size={14} color={COLORS.white} />
                  <Text style={styles.pickedDockBtnText}>Đăng bài tại đây</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </View>

        <View style={[styles.sideColumn, isWideMapLayout && styles.sideColumnWide]}>
          {selectedPost ? (
            <View style={styles.previewCard}>
              <View style={styles.previewHeader}>
                <View style={styles.previewLoc}>
                  <Ionicons
                    name={selectedPost.locationMeta?.isLive ? 'radio' : 'location'}
                    size={14}
                    color={selectedPost.locationMeta?.isLive ? COLORS.live : COLORS.accent}
                  />
                  <Text style={styles.previewPlace}>
                    {selectedPost.locationMeta?.placeName || selectedPost.recipient}
                    {selectedPost.locationMeta?.isLive ? ' • LIVE' : ''}
                  </Text>
                </View>
                <Text style={styles.previewCoords}>
                  {formatCoords(
                    selectedPost.locationMeta?.lat,
                    selectedPost.locationMeta?.lng,
                  )}
                </Text>
              </View>

              <Text style={styles.previewTitle}>{selectedPost.title}</Text>
              <Text style={styles.previewBody} numberOfLines={3}>
                {selectedPost.body}
              </Text>

              <View style={styles.previewFooter}>
                <Text style={styles.previewAuthor}>
                  {selectedPost.author} • {selectedPost.createdAt}
                </Text>
                <Pressable
                  onPress={() => onSelectLetter(selectedPost.id)}
                  style={styles.openArticleBtn}
                >
                  <Text style={styles.openArticleText}>Xem chi tiết →</Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          <Text style={styles.listHeading}>Tất cả điểm tin ({geoPosts.length})</Text>
          <View style={styles.pinList}>
            {geoPosts.map((post) => {
              const isSelected = selectedPost?.id === post.id;
              return (
                <Pressable
                  key={post.id}
                  onPress={() => setSelectedMarkerId(post.id)}
                  style={[styles.pinRow, isSelected && styles.pinRowActive]}
                >
                  <Ionicons
                    name={post.locationMeta?.isLive ? 'radio' : 'location-outline'}
                    size={16}
                    color={post.locationMeta?.isLive ? COLORS.live : COLORS.accent}
                  />
                  <View style={styles.pinInfo}>
                    <Text style={styles.pinTitle} numberOfLines={1}>
                      {post.title}
                    </Text>
                    <Text style={styles.pinSub} numberOfLines={1}>
                      {post.locationMeta?.placeName} • {post.author}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => onSelectLetter(post.id)}
                    style={styles.pinGoBtn}
                  >
                    <Text style={styles.pinGoText}>Đọc</Text>
                  </Pressable>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: 14,
    paddingBottom: 92,
    gap: 12,
  },
  headerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  headerLeft: {
    flex: 1,
    minWidth: 200,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.ink,
  },
  subtitle: {
    fontSize: 12.5,
    color: COLORS.inkMuted,
  },
  postWithGpsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  postWithGpsText: {
    color: COLORS.white,
    fontSize: 12.5,
    fontWeight: '700',
  },
  mapLayout: {
    gap: 14,
  },
  mapLayoutWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  mapColumn: {
    gap: 10,
  },
  mapColumnWide: {
    flex: 1.45,
    minWidth: 0,
  },
  sideColumn: {
    gap: 10,
  },
  sideColumnWide: {
    flex: 1,
    minWidth: 300,
    maxWidth: 420,
  },
  mapToolbar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  searchWrap: {
    flex: 1,
    minWidth: 200,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: 12,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: COLORS.ink,
    paddingVertical: 0,
  },
  searchActionBtn: {
    backgroundColor: COLORS.cosmic,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  searchActionText: {
    color: COLORS.white,
    fontSize: 11.5,
    fontWeight: '700',
  },
  quickCityRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  cityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  cityChipActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  cityChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.ink,
  },
  cityChipTextActive: {
    color: COLORS.white,
  },
  searchResultsBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    overflow: 'hidden',
  },
  searchResultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceSoft,
  },
  searchResultText: {
    flex: 1,
    fontSize: 12.5,
    color: COLORS.ink,
  },
  mapBottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  pickedDock: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.accent,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  pickedDockInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 180,
  },
  pickedDockTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.ink,
  },
  pickedDockCoords: {
    fontSize: 11.5,
    color: COLORS.inkLight,
  },
  pickedDockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.cosmic,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
  },
  pickedDockBtnText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
  previewCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.accent,
    padding: 14,
    gap: 6,
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  previewLoc: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  previewPlace: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.accent,
  },
  previewCoords: {
    fontSize: 11,
    color: COLORS.inkLight,
    fontWeight: '600',
  },
  previewTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.ink,
  },
  previewBody: {
    fontSize: 13,
    color: COLORS.inkMuted,
    lineHeight: 19,
  },
  previewFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  previewAuthor: {
    fontSize: 12,
    color: COLORS.inkLight,
  },
  openArticleBtn: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.accentSoft,
  },
  openArticleText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.accent,
  },
  listHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.ink,
  },
  pinList: {
    gap: 8,
  },
  pinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: 11,
  },
  pinRowActive: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.blueSoft,
  },
  pinInfo: {
    flex: 1,
  },
  pinTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.ink,
  },
  pinSub: {
    fontSize: 12,
    color: COLORS.inkMuted,
    marginTop: 1,
  },
  pinGoBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  pinGoText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.ink,
  },
});
