import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { getInitials } from '../utils/userHelpers';

export default function SidebarNav({
  tabs,
  activeTab,
  unreadCount,
  unreadMessagesCount,
  user,
  isPC,
  onSelectTab,
  onOpenCompose,
}) {
  return (
    <View style={[styles.sidebar, isPC && styles.sidebarWide]}>
      <View style={styles.brandBox}>
        <View style={styles.brandLogo}>
          <Ionicons name="planet" size={20} color={COLORS.white} />
        </View>
        <View style={styles.brandTextWrap}>
          <Text style={styles.brandName}>Interstellar News</Text>
          <Text style={styles.brandTag}>Fast Social Newsroom</Text>
        </View>
      </View>

      <Pressable
        onPress={onOpenCompose}
        style={({ pressed }) => [styles.composeCta, pressed && styles.pressed]}
      >
        <Ionicons name="flash" size={16} color={COLORS.white} />
        <Text style={styles.composeCtaText}>Đăng tin nhanh</Text>
      </Pressable>

      <View style={styles.navList}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          const badgeCount =
            tab.key === 'inbox'
              ? unreadCount
              : tab.key === 'messages'
                ? unreadMessagesCount
                : 0;
          return (
            <Pressable
              key={tab.key}
              onPress={() => onSelectTab(tab.key)}
              style={[styles.navItem, isActive && styles.navItemActive]}
            >
              <Ionicons
                name={isActive ? tab.activeIcon : tab.icon}
                size={19}
                color={isActive ? COLORS.white : COLORS.inkLight}
              />
              <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>
                {tab.label}
              </Text>
              {badgeCount > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{badgeCount}</Text>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      <Pressable
        onPress={() => onSelectTab('profile')}
        style={styles.userCard}
      >
        <View
          style={[
            styles.avatar,
            { backgroundColor: user.avatarColor || COLORS.accent },
          ]}
        >
          <Text style={styles.avatarText}>{getInitials(user.name)}</Text>
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName} numberOfLines={1}>
            {user.name}
          </Text>
          <Text style={styles.userHandle} numberOfLines={1}>
            {user.handle}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={COLORS.inkLight} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 224,
    backgroundColor: COLORS.cosmic,
    padding: 16,
    justifyContent: 'space-between',
    borderRightWidth: 1,
    borderRightColor: COLORS.cosmicCard,
  },
  sidebarWide: {
    width: 252,
    padding: 20,
  },
  brandBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  brandLogo: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandTextWrap: {
    flex: 1,
  },
  brandName: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  brandTag: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 1,
  },
  composeCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: COLORS.accent,
    paddingVertical: 11,
    borderRadius: 12,
    marginBottom: 18,
  },
  composeCtaText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
  navList: {
    flex: 1,
    gap: 6,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 11,
  },
  navItemActive: {
    backgroundColor: COLORS.cosmicCard,
  },
  navLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#94A3B8',
  },
  navLabelActive: {
    color: COLORS.white,
    fontWeight: '700',
  },
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.live,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 12,
    backgroundColor: COLORS.cosmicCard,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  userHandle: {
    color: '#94A3B8',
    fontSize: 11,
  },
  pressed: {
    opacity: 0.88,
  },
});
