import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme/colors';

export default function Footer({ totalLetters, totalLikes, onScrollTop, onOpenCompose }) {
  return (
    <View style={styles.footer}>
      <Text style={styles.copyright}>© 2026 | Interstellar News</Text>
      <Text style={styles.stats}>
        {totalLetters} bản tin & sự kiện • {totalLikes} lượt tương tác
      </Text>
      <View style={styles.linksRow}>
        <Pressable onPress={onScrollTop} style={styles.footerBtn}>
          <Text style={styles.footerBtnText}>Lên đầu trang</Text>
        </Pressable>
        <Pressable onPress={onOpenCompose} style={styles.footerBtnPrimary}>
          <Text style={styles.footerBtnPrimaryText}>Đăng tin nhanh</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    marginTop: 8,
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    alignItems: 'center',
    gap: 6,
  },
  copyright: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.ink,
  },
  stats: {
    fontSize: 12,
    color: COLORS.inkLight,
  },
  linksRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  footerBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceSoft,
  },
  footerBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.ink,
  },
  footerBtnPrimary: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.accent,
  },
  footerBtnPrimaryText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.white,
  },
});
