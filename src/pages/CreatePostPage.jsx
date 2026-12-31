import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigate } from 'react-router-dom';
import CreatePostForm from '../components/CreatePostForm';
import Footer from '../components/Footer';
import { COLORS } from '../theme/colors';
import { useResponsive } from '../utils/responsive';

export default function CreatePostPage({
  onAddPost,
  selectedLocation,
  onClearLocation,
  sendError,
  totalLetters,
  totalLikes,
}) {
  const { containerPadding } = useResponsive();
  const navigate = useNavigate();

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.container,
        { paddingHorizontal: containerPadding },
      ]}
    >
      {selectedLocation ? (
        <View style={styles.locationBanner}>
          <View style={styles.locationBannerText}>
            <Ionicons name="location" size={18} color={COLORS.accent} />
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerCoords} numberOfLines={1}>
                {selectedLocation.placeName || 'Vị trí đã chọn'} •{' '}
                {selectedLocation.lat.toFixed(4)}, {selectedLocation.lng.toFixed(4)}
              </Text>
            </View>
          </View>
          <View style={styles.bannerActions}>
            <Pressable
              onPress={() => navigate('/map')}
              style={styles.bannerSecondaryBtn}
            >
              <Text style={styles.bannerSecondaryText}>Đổi vị trí</Text>
            </Pressable>
            {onClearLocation ? (
              <Pressable onPress={onClearLocation} style={styles.bannerClearBtn}>
                <Text style={styles.bannerClearText}>Bỏ ghim</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : null}

      {sendError ? (
        <View style={styles.errorAlert}>
          <Ionicons name="alert-circle-outline" size={16} color={COLORS.live} />
          <Text style={styles.errorText}>{sendError}</Text>
        </View>
      ) : null}

      <CreatePostForm
        onAddPost={onAddPost}
        initialLocation={selectedLocation}
      />

      <Footer
        totalLetters={totalLetters}
        totalLikes={totalLikes}
        onScrollTop={() => navigate('/')}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  container: {
    paddingTop: 14,
    paddingBottom: 32,
    gap: 12,
  },
  locationBanner: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.accent,
    padding: 11,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  locationBannerText: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 180,
  },
  bannerCoords: {
    fontSize: 12.5,
    color: COLORS.accent,
    fontWeight: '700',
  },
  bannerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  bannerSecondaryBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceAlt,
  },
  bannerSecondaryText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.ink,
  },
  bannerClearBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.liveSoft,
  },
  bannerClearText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.live,
  },
  errorAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.liveSoft,
    borderRadius: 10,
    padding: 10,
  },
  errorText: {
    color: COLORS.live,
    fontSize: 13,
    fontWeight: '600',
  },
});
