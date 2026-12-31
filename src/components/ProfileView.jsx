import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { getInitials } from '../utils/userHelpers';
import LetterCard from './LetterCard';

export default function ProfileView({
  profileUser,
  currentUser,
  isOwnProfile,
  isFollowingProfile,
  letters,
  followingHandles,
  followerHandles,
  allProfiles,
  numColumns,
  horizontalPadding,
  onBack,
  onSelectLetter,
  onOpenProfile,
  onToggleLike,
  onToggleSave,
  onToggleFollow,
  onShareLetter,
  onEditLetter,
  onDeleteLetter,
  onEditProfile,
  onMessageUser,
}) {
  const [section, setSection] = useState('posts');

  useEffect(() => {
    setSection('posts');
  }, [profileUser.handle, isOwnProfile]);

  const userPosts = letters.filter(
    (item) =>
      item.handle === profileUser.handle &&
      (isOwnProfile || item.visibility === 'public'),
  );
  const likedLetters = isOwnProfile
    ? letters.filter((item) => item.isLiked)
    : [...userPosts].sort((a, b) => b.likes - a.likes);
  const totalLikesReceived = userPosts.reduce((sum, item) => sum + item.likes, 0);

  const profileFollowingList = isOwnProfile
    ? followingHandles
    : profileUser.following || [];

  const profileFollowerList = isOwnProfile
    ? followerHandles
    : (() => {
        const base = profileUser.followers || [];
        if (isFollowingProfile && !base.includes(currentUser.handle)) {
          return [currentUser.handle, ...base];
        }
        if (!isFollowingProfile) {
          return base.filter((h) => h !== currentUser.handle);
        }
        return base;
      })();

  const isUserListSection = section === 'following' || section === 'followers';

  const activeData = isUserListSection
    ? (section === 'following' ? profileFollowingList : profileFollowerList).map(
        (handle) =>
          allProfiles[handle] || {
            name: handle,
            handle,
            role: 'Thành viên Interstellar News',
            bio: '',
            avatarColor: COLORS.accent,
          },
      )
    : section === 'liked'
      ? likedLetters
      : userPosts;

  const activeColumns = isUserListSection ? 1 : numColumns;

  const sectionHeading =
    section === 'following'
      ? `Đang theo dõi (${profileFollowingList.length})`
      : section === 'followers'
        ? `Người theo dõi (${profileFollowerList.length})`
        : section === 'liked'
          ? isOwnProfile
            ? `Tin đã thích (${likedLetters.length})`
            : `Tin nổi bật theo lượt thích (${likedLetters.length})`
          : `Tin đã đăng (${userPosts.length})`;

  return (
    <View style={styles.wrapper}>
      {onBack ? (
        <View style={[styles.topBackBar, { paddingHorizontal: horizontalPadding }]}>
          <Pressable onPress={onBack} style={styles.backBtn} hitSlop={10}>
            <Ionicons name="arrow-back" size={18} color={COLORS.ink} />
            <Text style={styles.backBtnText}>Quay lại</Text>
          </Pressable>
          <Text style={styles.topBackTitle} numberOfLines={1}>
            Trang cá nhân • {profileUser.name}
          </Text>
        </View>
      ) : null}

      <FlatList
        key={`profile-${profileUser.handle}-${activeColumns}`}
        data={activeData}
        numColumns={activeColumns}
        keyExtractor={(item) => (isUserListSection ? item.handle : item.id)}
        columnWrapperStyle={activeColumns > 1 ? styles.columnWrapper : undefined}
        contentContainerStyle={[
          styles.listContent,
          { paddingHorizontal: horizontalPadding },
        ]}
        ListHeaderComponent={
          <View>
            <View style={styles.profileCard}>
              <View style={styles.profileTopActions}>
                {profileUser.role ? (
                  <View style={styles.roleBadge}>
                    <Text style={styles.roleText}>{profileUser.role}</Text>
                  </View>
                ) : (
                  <View />
                )}

                {isOwnProfile ? (
                  <Pressable
                    onPress={onEditProfile}
                    style={styles.editProfileBtn}
                    hitSlop={8}
                  >
                    <Ionicons name="create-outline" size={15} color={COLORS.ink} />
                    <Text style={styles.editProfileText}>Chỉnh sửa hồ sơ</Text>
                  </Pressable>
                ) : (
                  <View style={styles.otherProfileBtns}>
                    <Pressable
                      onPress={() => onMessageUser?.(profileUser)}
                      style={styles.messageActionBtn}
                    >
                      <Ionicons
                        name="chatbubble-ellipses-outline"
                        size={14}
                        color={COLORS.ink}
                      />
                      <Text style={styles.messageActionText}>Nhắn tin</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => onToggleFollow(profileUser.handle, profileUser.name)}
                      style={[
                        styles.followActionBtn,
                        isFollowingProfile && styles.followingActionBtn,
                      ]}
                    >
                      <Ionicons
                        name={isFollowingProfile ? 'checkmark-outline' : 'person-add-outline'}
                        size={15}
                        color={isFollowingProfile ? COLORS.sage : COLORS.white}
                      />
                      <Text
                        style={[
                          styles.followActionText,
                          isFollowingProfile && styles.followingActionText,
                        ]}
                      >
                        {isFollowingProfile ? 'Đang theo dõi' : 'Theo dõi'}
                      </Text>
                    </Pressable>
                  </View>
                )}
              </View>

              <View
                style={[
                  styles.avatar,
                  { backgroundColor: profileUser.avatarColor || COLORS.accent },
                ]}
              >
                <Text style={styles.avatarText}>{getInitials(profileUser.name)}</Text>
              </View>
              <Text style={styles.name}>{profileUser.name}</Text>
              <Text style={styles.handle}>{profileUser.handle}</Text>
              {isOwnProfile && profileUser.email ? (
                <View style={styles.emailBadgeRow}>
                  <Ionicons name="mail-outline" size={13} color={COLORS.sage} />
                  <Text style={styles.emailBadgeText}>
                    {profileUser.email} • Đã xác minh
                  </Text>
                </View>
              ) : null}
              {profileUser.bio ? <Text style={styles.bio}>{profileUser.bio}</Text> : null}
              {profileUser.location ? (
                <View style={styles.locationRow}>
                  <Ionicons name="location-outline" size={14} color={COLORS.inkMuted} />
                  <Text style={styles.locationText}>{profileUser.location}</Text>
                </View>
              ) : null}

              <View style={styles.statsRow}>
                <Pressable
                  onPress={() => setSection('posts')}
                  style={[styles.statBox, section === 'posts' && styles.statBoxActive]}
                >
                  <Text
                    style={[
                      styles.statValue,
                      section === 'posts' && styles.statTextActive,
                    ]}
                  >
                    {userPosts.length}
                  </Text>
                  <Text
                    style={[
                      styles.statLabel,
                      section === 'posts' && styles.statTextActive,
                    ]}
                  >
                    Tin đã đăng
                  </Text>
                </Pressable>
                <View style={styles.statDivider} />
                <Pressable
                  onPress={() => setSection('following')}
                  style={[
                    styles.statBox,
                    section === 'following' && styles.statBoxActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.statValue,
                      section === 'following' && styles.statTextActive,
                    ]}
                  >
                    {profileFollowingList.length}
                  </Text>
                  <Text
                    style={[
                      styles.statLabel,
                      section === 'following' && styles.statTextActive,
                    ]}
                  >
                    Đang theo dõi
                  </Text>
                </Pressable>
                <View style={styles.statDivider} />
                <Pressable
                  onPress={() => setSection('followers')}
                  style={[
                    styles.statBox,
                    section === 'followers' && styles.statBoxActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.statValue,
                      section === 'followers' && styles.statTextActive,
                    ]}
                  >
                    {profileFollowerList.length}
                  </Text>
                  <Text
                    style={[
                      styles.statLabel,
                      section === 'followers' && styles.statTextActive,
                    ]}
                  >
                    Người theo dõi
                  </Text>
                </Pressable>
                <View style={styles.statDivider} />
                <Pressable
                  onPress={() => setSection('liked')}
                  style={[styles.statBox, section === 'liked' && styles.statBoxActive]}
                >
                  <Text
                    style={[
                      styles.statValue,
                      section === 'liked' && styles.statTextActive,
                    ]}
                  >
                    {totalLikesReceived}
                  </Text>
                  <Text
                    style={[
                      styles.statLabel,
                      section === 'liked' && styles.statTextActive,
                    ]}
                  >
                    Lượt thích
                  </Text>
                </Pressable>
              </View>
            </View>

            <Text style={styles.sectionHeading}>{sectionHeading}</Text>
          </View>
        }
        renderItem={({ item }) =>
          isUserListSection ? (
            <Pressable
              onPress={() => onOpenProfile(item.handle)}
              style={styles.personCard}
            >
              <View
                style={[
                  styles.personAvatar,
                  { backgroundColor: item.avatarColor || COLORS.accent },
                ]}
              >
                <Text style={styles.personAvatarText}>{getInitials(item.name)}</Text>
              </View>
              <View style={styles.personInfo}>
                <Text style={styles.personName}>{item.name}</Text>
                <Text style={styles.personHandle}>
                  {item.handle}
                  {item.role ? ` • ${item.role}` : ''}
                </Text>
                {item.bio ? (
                  <Text style={styles.personBio} numberOfLines={1}>
                    {item.bio}
                  </Text>
                ) : null}
              </View>
              {item.handle !== currentUser.handle ? (
                <Pressable
                  onPress={(e) => {
                    e.stopPropagation();
                    onToggleFollow(item.handle, item.name);
                  }}
                  style={[
                    styles.personFollowBtn,
                    followingHandles.includes(item.handle) &&
                      styles.personFollowingBtn,
                  ]}
                >
                  <Text
                    style={[
                      styles.personFollowText,
                      followingHandles.includes(item.handle) &&
                        styles.personFollowingText,
                    ]}
                  >
                    {followingHandles.includes(item.handle)
                      ? 'Đang theo dõi'
                      : 'Theo dõi'}
                  </Text>
                </Pressable>
              ) : (
                <View style={styles.youTag}>
                  <Text style={styles.youTagText}>Bạn</Text>
                </View>
              )}
            </Pressable>
          ) : (
            <View style={activeColumns > 1 ? styles.gridCell : styles.singleCell}>
              <LetterCard
                letter={item}
                isOwn={item.handle === currentUser.handle}
                isFollowing={followingHandles.includes(item.handle)}
                onPress={onSelectLetter}
                onOpenProfile={onOpenProfile}
                onToggleLike={onToggleLike}
                onToggleSave={onToggleSave}
                onToggleFollow={onToggleFollow}
                onShare={onShareLetter}
                onEdit={onEditLetter}
                onDelete={onDeleteLetter}
              />
            </View>
          )
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons
              name={
                isUserListSection
                  ? 'people-outline'
                  : section === 'liked'
                    ? 'heart-outline'
                    : 'newspaper-outline'
              }
              size={32}
              color={COLORS.inkLight}
            />
            <Text style={styles.emptyText}>
              {section === 'following'
                ? 'Chưa theo dõi tác giả nào.'
                : section === 'followers'
                  ? 'Chưa có người theo dõi nào.'
                  : section === 'liked'
                    ? 'Chưa có bản tin nào được yêu thích.'
                    : 'Chưa có bản tin nào được đăng.'}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  topBackBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  backBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.ink,
  },
  topBackTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.ink,
  },
  listContent: {
    paddingTop: 16,
    paddingBottom: 96,
  },
  columnWrapper: {
    gap: 14,
    justifyContent: 'space-between',
  },
  singleCell: {
    width: '100%',
  },
  gridCell: {
    flex: 1,
    maxWidth: '49%',
  },
  profileCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: 20,
    alignItems: 'center',
    marginBottom: 14,
  },
  profileTopActions: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  roleBadge: {
    backgroundColor: COLORS.blueSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  roleText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.accent,
  },
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  editProfileText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.ink,
  },
  otherProfileBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  messageActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  messageActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.ink,
  },
  followActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: COLORS.accent,
  },
  followingActionBtn: {
    backgroundColor: COLORS.sageSoft,
  },
  followActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
  },
  followingActionText: {
    color: COLORS.sage,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: '700',
  },
  name: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.ink,
  },
  handle: {
    fontSize: 13.5,
    color: COLORS.inkLight,
    marginTop: 2,
  },
  emailBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: COLORS.sageSoft,
  },
  emailBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.sage,
  },
  bio: {
    fontSize: 13.5,
    color: COLORS.inkMuted,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 20,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  locationText: {
    fontSize: 12.5,
    color: COLORS.inkMuted,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceSoft,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  statBoxActive: {
    borderBottomColor: COLORS.accent,
  },
  statValue: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.ink,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.inkLight,
    marginTop: 2,
    textAlign: 'center',
  },
  statTextActive: {
    color: COLORS.accent,
    fontWeight: '700',
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: COLORS.borderLight,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.ink,
    marginBottom: 12,
  },
  personCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: 14,
    marginBottom: 10,
  },
  personAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  personAvatarText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
  },
  personInfo: {
    flex: 1,
  },
  personName: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.ink,
  },
  personHandle: {
    fontSize: 12,
    color: COLORS.accent,
    fontWeight: '600',
    marginTop: 1,
  },
  personBio: {
    fontSize: 12,
    color: COLORS.inkMuted,
    marginTop: 3,
  },
  personFollowBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: COLORS.accent,
  },
  personFollowingBtn: {
    backgroundColor: COLORS.sageSoft,
  },
  personFollowText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
  },
  personFollowingText: {
    color: COLORS.sage,
  },
  youTag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceSoft,
  },
  youTagText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.inkMuted,
  },
  emptyBox: {
    alignItems: 'center',
    padding: 28,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    gap: 8,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.inkMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
