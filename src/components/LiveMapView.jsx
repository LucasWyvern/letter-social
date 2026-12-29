import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { formatCoords } from '../utils/mapboxLocation';
import { useResponsive } from '../utils/responsive';
import MapboxMapView from './MapboxMapView';

export default function LiveMapView({ letters, onSelectLetter, onOpenCompose }) {
  const { containerPadding, height } = useResponsive();
  const [selectedMarkerId, setSelectedMarkerId] = useState(null);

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

  const mapHeight = Math.max(260, Math.min(400, Math.round(height * 0.44)));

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
            <Text style={styles.title}>Bản đồ Tin tức & Sự kiện Live</Text>
          </View>
          <Text style={styles.subtitle}>
            Theo dõi vị trí thời gian thực của {geoPosts.length} bản tin đang phát (giống check-in Facebook / SpaceX)
          </Text>
        </View>
        <Pressable onPress={onOpenCompose} style={styles.postWithGpsBtn}>
          <Ionicons name="radio-outline" size={15} color={COLORS.white} />
          <Text style={styles.postWithGpsText}>Check-in đăng tin</Text>
        </Pressable>
      </View>

      <MapboxMapView
        lat={selectedPost?.locationMeta?.lat ?? 16.0471}
        lng={selectedPost?.locationMeta?.lng ?? 108.2068}
        height={mapHeight}
        markers={markers}
        showTokenSettings
        onSelectMarker={(marker) => setSelectedMarkerId(marker.id)}
      />

      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: COLORS.live }]} />
          <Text style={styles.legendText}>Live GPS / Tin nóng</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: COLORS.event }]} />
          <Text style={styles.legendText}>Sự kiện</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: COLORS.accent }]} />
          <Text style={styles.legendText}>Tin tức khu vực</Text>
        </View>
      </View>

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
                {selectedPost.locationMeta?.isLive ? ' • LIVE GPS' : ''}
              </Text>
            </View>
            <Text style={styles.previewCoords}>
              {formatCoords(
                selectedPost.locationMeta.lat,
                selectedPost.locationMeta.lng,
              )}
            </Text>
          </View>

          <Text style={styles.previewTitle}>{selectedPost.title}</Text>
          <Text style={styles.previewBody} numberOfLines={2}>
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
    gap: 3,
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
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
  },
  postWithGpsText: {
    color: COLORS.white,
    fontSize: 12.5,
    fontWeight: '700',
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    paddingHorizontal: 4,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.inkMuted,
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
    fontSize: 15.5,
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
    marginTop: 4,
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
