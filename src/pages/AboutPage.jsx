import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import { COLORS } from '../theme/colors';
import { useResponsive } from '../utils/responsive';

export default function AboutPage({ user, totalLetters, totalLikes }) {
  const { containerPadding } = useResponsive();
  const navigate = useNavigate();

  const developerName = user?.name || 'Long Nhật';
  const developerHandle = user?.handle || '@lucaswyvern';

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.container,
        { paddingHorizontal: containerPadding },
      ]}
    >
      <View style={styles.heroCard}>
        <View style={styles.avatarCircle}>
          <Ionicons name="planet" size={30} color={COLORS.white} />
        </View>
        <View style={styles.heroInfo}>
          <Text style={styles.badge}>INTERSTELLAR SOCIAL</Text>
          <Text style={styles.title}>Mạng xã hội cập nhật thời gian thực</Text>
          <Text style={styles.subtitle}>
            Phát triển bởi {developerName} ({developerHandle})
          </Text>
        </View>
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Về Interstellar</Text>
        <Text style={styles.paragraph}>
          Interstellar là nền tảng mạng xã hội tốc độ cao nơi mọi người cùng chia sẻ thông tin nóng hổi, khoảnh khắc trực tiếp, sự kiện công nghệ, khám phá khoa học và check-in vị trí theo thời gian thực.
        </Text>
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Tính năng nổi bật</Text>
        <View style={styles.techGrid}>
          {[
            { icon: 'flash-outline', label: 'Bảng tin Thời gian thực', desc: 'Cập nhật nhanh theo chủ đề, lọc tức thì và tương tác trực tiếp.' },
            { icon: 'map-outline', label: 'Bản đồ Live GPS & Mapbox', desc: 'Theo dõi điểm tin trên bản đồ và gắn tọa độ thực tế khi đăng bài.' },
            { icon: 'chatbubbles-outline', label: 'Tin nhắn trực tiếp', desc: 'Nhắn tin hai chiều mượt mà trên điện thoại, máy tính bảng và desktop.' },
            { icon: 'shield-checkmark-outline', label: 'Tài khoản Gmail OTP', desc: 'Đăng ký, xác thực OTP, khôi phục mật khẩu và quản lý hồ sơ cá nhân.' },
          ].map((item) => (
            <View key={item.label} style={styles.techItem}>
              <Ionicons name={item.icon} size={18} color={COLORS.accent} />
              <View style={{ flex: 1 }}>
                <Text style={styles.techLabel}>{item.label}</Text>
                <Text style={styles.techDesc}>{item.desc}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.ctaRow}>
        <Pressable onPress={() => navigate('/')} style={styles.primaryBtn}>
          <Ionicons name="flash" size={15} color={COLORS.white} />
          <Text style={styles.primaryBtnText}>Khám phá Bảng tin</Text>
        </Pressable>
        <Pressable onPress={() => navigate('/map')} style={styles.secondaryBtn}>
          <Ionicons name="compass-outline" size={16} color={COLORS.ink} />
          <Text style={styles.secondaryBtnText}>Mở Bản đồ trực tiếp</Text>
        </Pressable>
      </View>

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
  heroCard: {
    backgroundColor: COLORS.cosmic,
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroInfo: {
    flex: 1,
    gap: 4,
  },
  badge: {
    fontSize: 11,
    fontWeight: '800',
    color: '#93C5FD',
    letterSpacing: 0.6,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.white,
  },
  subtitle: {
    fontSize: 13,
    color: '#CBD5E1',
  },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: 16,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.ink,
  },
  paragraph: {
    fontSize: 13.5,
    color: COLORS.inkMuted,
    lineHeight: 21,
  },
  techGrid: {
    gap: 10,
  },
  techItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 10,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceAlt,
  },
  techLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.ink,
  },
  techDesc: {
    fontSize: 12.5,
    color: COLORS.inkMuted,
    marginTop: 2,
  },
  ctaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
  },
  primaryBtnText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
  },
  secondaryBtnText: {
    color: COLORS.ink,
    fontSize: 13,
    fontWeight: '700',
  },
});
