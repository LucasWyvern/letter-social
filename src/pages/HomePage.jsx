import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CreatePostForm from '../components/CreatePostForm';
import NewsFeed from '../components/NewsFeed';
import { CATEGORIES, COLORS } from '../theme/colors';

export default function HomePage({
  title,
  searchQuery,
  onChangeSearchQuery,
  showForm,
  onToggleForm,
  showFeed,
  onToggleFeed,
  likedOnly,
  onToggleLikedOnly,
  onlyFollowing,
  onToggleOnlyFollowing,
  onlySaved,
  onToggleOnlySaved,
  hasActiveFilters,
  onResetFilters,
  selectedCategory,
  onSelectCategory,
  filteredLetters,
  tabScopedLetters,
  latestBreakingPost,
  totalLikesInFeed,
  feedColumns,
  containerPadding,
  userHandle,
  followingHandles,
  sortBy,
  onChangeSort,
  showMarkAllRead,
  onMarkAllRead,
  onSelectLetter,
  onOpenProfile,
  onToggleLike,
  onToggleSave,
  onToggleFollow,
  onShareLetter,
  onEditLetter,
  onDeleteLetter,
  onToggleRead,
  onSaveLetter,
  onOpenCompose,
  initialLocation,
}) {
  return (
    <View style={styles.page}>
      <View style={[styles.controlsArea, { paddingHorizontal: containerPadding }]}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={COLORS.inkLight} />
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={onChangeSearchQuery}
            placeholder="Tìm bài đăng, sự kiện, địa điểm hoặc @tài_khoản..."
            placeholderTextColor={COLORS.inkLight}
          />
          {searchQuery ? (
            <Pressable onPress={() => onChangeSearchQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={COLORS.inkLight} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.quickActionBar}>
          <View style={styles.quickActionsLeft}>
            <Pressable
              onPress={onToggleForm}
              style={[styles.toolBtn, showForm && styles.toolBtnBlue]}
            >
              <Ionicons
                name={showForm ? 'close-circle-outline' : 'add-circle-outline'}
                size={14}
                color={showForm ? COLORS.white : COLORS.accent}
              />
              <Text style={[styles.toolBtnText, showForm && styles.toolBtnTextActive]}>
                {showForm ? 'Đóng' : 'Đăng nhanh'}
              </Text>
            </Pressable>

            <Pressable
              onPress={onToggleFeed}
              style={[styles.toolBtn, !showFeed && styles.toolBtnActive]}
            >
              <Ionicons
                name={showFeed ? 'eye-off-outline' : 'eye-outline'}
                size={14}
                color={!showFeed ? COLORS.white : COLORS.ink}
              />
              <Text style={[styles.toolBtnText, !showFeed && styles.toolBtnTextActive]}>
                {showFeed ? 'Ẩn bảng tin' : 'Hiện bảng tin'}
              </Text>
            </Pressable>

            <Pressable
              onPress={onToggleLikedOnly}
              style={[styles.toolBtn, likedOnly && styles.toolBtnLiked]}
            >
              <Ionicons
                name={likedOnly ? 'heart' : 'heart-outline'}
                size={14}
                color={likedOnly ? COLORS.white : COLORS.live}
              />
              <Text style={[styles.toolBtnText, likedOnly && styles.toolBtnTextActive]}>
                Đã thích
              </Text>
            </Pressable>

            <Pressable
              onPress={onToggleOnlyFollowing}
              style={[styles.toolBtn, onlyFollowing && styles.toolBtnBlue]}
            >
              <Ionicons
                name="people-outline"
                size={14}
                color={onlyFollowing ? COLORS.white : COLORS.inkMuted}
              />
              <Text style={[styles.toolBtnText, onlyFollowing && styles.toolBtnTextActive]}>
                Đang theo dõi
              </Text>
            </Pressable>

            <Pressable
              onPress={onToggleOnlySaved}
              style={[styles.toolBtn, onlySaved && styles.toolBtnGold]}
            >
              <Ionicons
                name={onlySaved ? 'bookmark' : 'bookmark-outline'}
                size={14}
                color={onlySaved ? COLORS.white : COLORS.inkMuted}
              />
              <Text style={[styles.toolBtnText, onlySaved && styles.toolBtnTextActive]}>
                Đã lưu
              </Text>
            </Pressable>

            {hasActiveFilters ? (
              <Pressable onPress={onResetFilters} style={styles.resetFilterBtn}>
                <Ionicons name="refresh-outline" size={14} color={COLORS.live} />
                <Text style={styles.resetFilterText}>Xóa bộ lọc</Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        <View style={styles.topicCounterRow}>
          <Text style={styles.topicLabel}>Chủ đề:</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}
          >
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <Pressable
                  key={category}
                  onPress={() => onSelectCategory(category)}
                  style={[styles.categoryChip, isActive && styles.categoryChipActive]}
                >
                  <Text style={[styles.categoryText, isActive && styles.categoryTextActive]}>
                    {category}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <Text style={styles.postCounterText}>
            {filteredLetters.length}/{tabScopedLetters.length} bài viết
          </Text>
        </View>

        {showForm ? (
          <CreatePostForm
            onAddPost={onSaveLetter}
            onClose={onToggleForm}
            initialLocation={initialLocation}
          />
        ) : null}
      </View>

      <View style={styles.contentArea}>
        {showFeed ? (
          <NewsFeed
            title={title}
            letters={filteredLetters}
            breakingPost={latestBreakingPost}
            totalLikes={totalLikesInFeed}
            numColumns={feedColumns}
            horizontalPadding={containerPadding}
            currentUserHandle={userHandle}
            followingHandles={followingHandles}
            hasActiveFilters={hasActiveFilters}
            sortBy={sortBy}
            onChangeSort={onChangeSort}
            onSelectLetter={onSelectLetter}
            onOpenProfile={onOpenProfile}
            onToggleLike={onToggleLike}
            onToggleSave={onToggleSave}
            onToggleFollow={onToggleFollow}
            onShareLetter={onShareLetter}
            onEditLetter={onEditLetter}
            onDeleteLetter={onDeleteLetter}
            onToggleRead={onToggleRead}
            onMarkAllRead={onMarkAllRead}
            showMarkAllRead={showMarkAllRead}
            onResetFilters={onResetFilters}
            onOpenCompose={onOpenCompose}
          />
        ) : (
          <View style={styles.hiddenFeedBox}>
            <Ionicons name="eye-off-outline" size={40} color={COLORS.inkLight} />
            <Text style={styles.hiddenFeedTitle}>Bảng tin đang được ẩn</Text>
            <Pressable onPress={onToggleFeed} style={styles.showFeedBtn}>
              <Ionicons name="eye-outline" size={16} color={COLORS.white} />
              <Text style={styles.showFeedBtnText}>Hiện bảng tin</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  controlsArea: {
    paddingTop: 12,
    paddingBottom: 6,
    backgroundColor: COLORS.bg,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.ink,
    paddingVertical: 0,
  },
  quickActionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 10,
  },
  quickActionsLeft: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  toolBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  toolBtnActive: {
    backgroundColor: COLORS.cosmic,
    borderColor: COLORS.cosmic,
  },
  toolBtnBlue: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  toolBtnGold: {
    backgroundColor: COLORS.gold,
    borderColor: COLORS.gold,
  },
  toolBtnLiked: {
    backgroundColor: COLORS.live,
    borderColor: COLORS.live,
  },
  toolBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.ink,
  },
  toolBtnTextActive: {
    color: COLORS.white,
  },
  resetFilterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.liveSoft,
  },
  resetFilterText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.live,
  },
  topicCounterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 10,
    paddingBottom: 6,
  },
  topicLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.inkMuted,
  },
  categoryScroll: {
    gap: 8,
    paddingVertical: 2,
  },
  postCounterText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.inkMuted,
  },
  categoryChip: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  categoryChipActive: {
    backgroundColor: COLORS.cosmic,
    borderColor: COLORS.cosmic,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  categoryTextActive: {
    color: COLORS.white,
  },
  contentArea: {
    flex: 1,
  },
  hiddenFeedBox: {
    margin: 16,
    padding: 28,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    alignItems: 'center',
    gap: 10,
  },
  hiddenFeedTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.ink,
  },
  showFeedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: COLORS.accent,
  },
  showFeedBtnText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
});
