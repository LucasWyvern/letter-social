import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

export default function Header({
  isDesktop,
  isPhone,
  onOpenCompose,
  onLogout,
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
            {isDesktop ? 'Bảng tin Thời gian thực' : 'Interstellar'}
          </Text>
        </View>
        <Text style={styles.brandSubtitle} numberOfLines={1}>
          Cập nhật nhanh nhất • Chia sẻ tức thì mọi nơi
        </Text>
      </View>

      <View style={styles.headerButtons}>
        {onOpenCompose ? (
          <Pressable
            onPress={onOpenCompose}
            style={({ pressed }) => [styles.postBtn, pressed && styles.pressed]}
            accessibilityLabel="Đăng bài mới"
          >
            <Ionicons name="flash" size={15} color={COLORS.white} />
            {!isPhone ? <Text style={styles.postBtnText}>Đăng ngay</Text> : null}
          </Pressable>
        ) : null}

        <Pressable
          onPress={onLogout}
          style={({ pressed }) => [styles.logoutBtn, pressed && styles.pressed]}
          accessibilityLabel="Đăng xuất tài khoản"
        >
          <Ionicons name="log-out-outline" size={17} color={COLORS.danger} />
          {!isPhone ? <Text style={styles.logoutText}>Đăng xuất</Text> : null}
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
  postBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 36,
    paddingHorizontal: 13,
    borderRadius: 999,
    backgroundColor: COLORS.accent,
  },
  postBtnText: {
    color: COLORS.white,
    fontSize: 12.5,
    fontWeight: '700',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 36,
    paddingHorizontal: 11,
    borderRadius: 999,
    backgroundColor: COLORS.liveSoft,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  logoutText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.danger,
  },
  pressed: {
    opacity: 0.85,
  },
});
