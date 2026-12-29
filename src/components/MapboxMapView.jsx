import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { formatCoords } from '../utils/mapboxLocation';

export default function MapboxMapView({
  lat,
  lng,
  placeName,
  isLive = false,
  accuracy = null,
}) {
  const hasCoords = typeof lat === 'number' && typeof lng === 'number';

  const handleOpenExternalMap = () => {
    if (!hasCoords) return;
    Linking.openURL(`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=15/${lat}/${lng}`);
  };

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.iconWrap}>
          <Ionicons
            name={isLive ? 'radio' : 'location'}
            size={18}
            color={isLive ? COLORS.live : COLORS.accent}
          />
        </View>
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>
            {placeName || 'Vị trí đã gắn'}
          </Text>
          <Text style={styles.coords}>
            {hasCoords ? formatCoords(lat, lng) : 'Chưa có tọa độ'}
            {accuracy ? ` • ±${accuracy}m` : ''}
          </Text>
        </View>
        {hasCoords ? (
          <Pressable onPress={handleOpenExternalMap} style={styles.openBtn}>
            <Text style={styles.openBtnText}>Mở bản đồ</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.surfaceSoft,
    padding: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.ink,
  },
  coords: {
    fontSize: 11.5,
    color: COLORS.inkLight,
    marginTop: 2,
  },
  openBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.accent,
  },
  openBtnText: {
    color: COLORS.white,
    fontSize: 11.5,
    fontWeight: '700',
  },
});
