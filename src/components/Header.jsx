import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

export default function Header({
  totalPosts,
  unreadCount,
  isDesktop,
  isPhone,
  onOpenInbox,
  onOpenRandom,
  onOpenCompose,
}) {
  return (
    <View style={[styles.topHeader, isDesktop && styles.desktopHeader]}>
      <View style={styles.brandBlock}>
        <View style={styles.titleRow}>
          {!isDesktop ? (
            <View style={styles.logoMark}>
              <Ionicons name="planet" size={16} color={COLORS.white} />
            </View>
          ) : null}
          <Text style={[styles.brandTitle, isPhone && styles.brandTitlePhone]}>
            {isDesktop ? 'Bảng tin Thời gian thực' : 'Interstellar News'}
          </Text>
          <View style={styles.livePill}>
            <View style={styles.liveDot} />
            <Text style={styles.livePillText}>LIVE</Text>
          </View>
          {!isPhone ? (
            <View style={styles.countPill}>
              <Text style={styles.countPillText}>{totalPosts} bản tin</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.brandSubtitle} numberOfLines={1}>
          Tin tức & sự kiện cập nhật nhanh nhất • Mọi lúc mọi nơi
        </Text>
      </View>

      <View style={styles.headerButtons}>
        <Pressable
          onPress={onOpenRandom}
          style={({ pressed }) => [styles.iconActionBtn, pressed && styles.pressed]}
          accessibilityLabel="Đọc tin nổi bật ngẫu nhiên"
        >
          <Ionicons name="flash-outline" size={18} color={COLORS.accent} />
          {isDesktop ? <Text style={styles.iconBtnLabel}>Tin nhanh</Text> : null}
        </Pressable>

        <Pressable
          onPress={onOpenInbox}
          style={({ pressed }) => [styles.iconActionBtn, pressed && styles.pressed]}
          accessibilityLabel="Mở hộp tin nội bộ"
        >
          <Ionicons name="notifications-outline" size={18} color={COLORS.ink} />
          {unreadCount > 0 ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unreadCount}</Text>
            </View>
          ) : null}
        </Pressable>

        <Pressable
          onPress={onOpenCompose}
          style={({ pressed }) => [styles.headerComposeBtn, pressed && styles.pressed]}
        >
          <Ionicons name="add-circle-outline" size={17} color={COLORS.white} />
          <Text style={styles.headerComposeText}>
            {isPhone ? 'Đăng' : 'Đăng tin'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    backgroundColor: COLORS.surface,
    gap: 10,
  },
  desktopHeader: {
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  brandBlock: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoMark: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.cosmic,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.ink,
    letterSpacing: -0.4,
  },
  brandTitlePhone: {
    fontSize: 18,
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.liveSoft,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.live,
  },
  livePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.live,
    letterSpacing: 0.5,
  },
  countPill: {
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  countPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.inkMuted,
  },
  brandSubtitle: {
    fontSize: 12,
    color: COLORS.inkLight,
    marginTop: 2,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minWidth: 36,
    height: 36,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    justifyContent: 'center',
    position: 'relative',
  },
  iconBtnLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.accent,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: COLORS.live,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
  },
  headerComposeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  headerComposeText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
});
