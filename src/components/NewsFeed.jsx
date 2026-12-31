import { useEffect, useRef } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SORT_OPTIONS } from '../theme/colors';
import Footer from './Footer';
import LetterCard from './LetterCard';

export default function NewsFeed({
  title,
  letters,
  breakingPost,
  totalLikes,
  numColumns,
  horizontalPadding,
  currentUserHandle,
  followingHandles,
  hasActiveFilters,
  sortBy,
  onChangeSort,
  onSelectLetter,
  onOpenProfile,
  onToggleLike,
  onToggleSave,
  onToggleFollow,
  onShareLetter,
  onEditLetter,
  onDeleteLetter,
  onToggleRead,
  onMarkAllRead,
  showMarkAllRead,
  onResetFilters,
  onOpenCompose,
}) {
  const listRef = useRef(null);

  console.log('Render NewsFeed');

  useEffect(() => {
    console.log('NewsFeed: effect setup');
    return () => console.log('NewsFeed: effect cleanup');
  }, []);

  const handleScrollTop = () => {
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  };

  if (letters.length === 0) {
    return (
      <ScrollView
        contentContainerStyle={[
          styles.listContent,
          { paddingHorizontal: horizontalPadding },
        ]}
      >
        <View style={styles.emptyFeed}>
          <Ionicons name="newspaper-outline" size={36} color="#15527b" />
          <Text style={styles.emptyFeedText}>
            Chưa có bài viết nào. Hãy đăng bài đầu tiên!
          </Text>
          <View style={styles.emptyActions}>
            {hasActiveFilters ? (
              <Pressable onPress={onResetFilters} style={styles.secondaryBtn}>
                <Text style={styles.secondaryBtnText}>Xóa bộ lọc</Text>
              </Pressable>
            ) : null}
            <Pressable onPress={onOpenCompose} style={styles.primaryBtn}>
              <Text style={styles.primaryBtnText}>Tạo bài viết</Text>
            </Pressable>
          </View>
        </View>
        <Footer
          totalLetters={0}
          totalLikes={0}
          onScrollTop={handleScrollTop}
          onOpenCompose={onOpenCompose}
        />
      </ScrollView>
    );
  }

  return (
    <FlatList
      ref={listRef}
      key={`news-grid-${numColumns}`}
      data={letters}
      numColumns={numColumns}
      keyExtractor={(item) => item.id}
      columnWrapperStyle={numColumns > 1 ? styles.columnWrapper : undefined}
      contentContainerStyle={[
        styles.listContent,
        { paddingHorizontal: horizontalPadding },
      ]}
      ListHeaderComponent={
        <View style={styles.feedHeader}>
          {breakingPost ? (
            <Pressable
              onPress={() => onSelectLetter(breakingPost)}
              style={({ pressed }) => [
                styles.breakingBanner,
                pressed && styles.breakingBannerPressed,
              ]}
            >
              <View style={styles.breakingTag}>
                <View style={styles.breakingDot} />
                <Text style={styles.breakingTagText}>TIN NÓNG MỚI NHẤT</Text>
              </View>
              <Text style={styles.breakingTitle} numberOfLines={2}>
                {breakingPost.title}
              </Text>
              <View style={styles.breakingFooter}>
                <Text style={styles.breakingMeta}>
                  {breakingPost.eventTime || breakingPost.createdAt} • {breakingPost.recipient}
                </Text>
                <Text style={styles.breakingAction}>Xem ngay →</Text>
              </View>
            </Pressable>
          ) : null}

          <View style={styles.feedTitleRow}>
            <Text style={styles.feedHeading}>
              {title} ({letters.length} bản tin)
            </Text>
            {showMarkAllRead ? (
              <Pressable onPress={onMarkAllRead} style={styles.markReadBtn}>
                <Ionicons name="checkmark-done-outline" size={15} color={COLORS.sage} />
                <Text style={styles.markReadText}>Đọc tất cả</Text>
              </Pressable>
            ) : null}
          </View>

          <View style={styles.sortRow}>
            {SORT_OPTIONS.map((option) => {
              const isActive = sortBy === option.key;
              return (
                <Pressable
                  key={option.key}
                  onPress={() => onChangeSort(option.key)}
                  style={[styles.sortChip, isActive && styles.sortChipActive]}
                >
                  <Ionicons
                    name={option.icon}
                    size={13}
                    color={isActive ? COLORS.white : COLORS.inkMuted}
                  />
                  <Text style={[styles.sortText, isActive && styles.sortTextActive]}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      }
      renderItem={({ item }) => (
        <View style={numColumns > 1 ? styles.gridCell : styles.singleCell}>
          <LetterCard
            letter={item}
            isOwn={item.handle === currentUserHandle}
            isFollowing={followingHandles.includes(item.handle)}
            onPress={onSelectLetter}
            onOpenProfile={onOpenProfile}
            onToggleLike={onToggleLike}
            onToggleSave={onToggleSave}
            onToggleFollow={onToggleFollow}
            onShare={onShareLetter}
            onEdit={onEditLetter}
            onDelete={onDeleteLetter}
            onToggleRead={onToggleRead}
          />
        </View>
      )}
      ListEmptyComponent={
        <View style={styles.emptyState}>
          <Ionicons name="newspaper-outline" size={40} color={COLORS.inkLight} />
          <Text style={styles.emptyTitle}>Chưa có bản tin nào</Text>
          <Text style={styles.emptyDesc}>
            Thử xóa bộ lọc hoặc nhấn "Đăng tin" để phát bản tin mới nhất.
          </Text>
          <View style={styles.emptyActions}>
            <Pressable onPress={onResetFilters} style={styles.secondaryBtn}>
              <Text style={styles.secondaryBtnText}>Xóa bộ lọc</Text>
            </Pressable>
            <Pressable onPress={onOpenCompose} style={styles.primaryBtn}>
              <Text style={styles.primaryBtnText}>Đăng tin ngay</Text>
            </Pressable>
          </View>
        </View>
      }
      ListFooterComponent={
        <Footer
          totalLetters={letters.length}
          totalLikes={totalLikes}
          onScrollTop={handleScrollTop}
          onOpenCompose={onOpenCompose}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingTop: 12,
    paddingBottom: 92,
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
  feedHeader: {
    marginBottom: 14,
    gap: 12,
  },
  breakingBanner: {
    backgroundColor: COLORS.cosmic,
    borderRadius: 16,
    padding: 16,
    gap: 6,
  },
  breakingBannerPressed: {
    opacity: 0.92,
  },
  breakingTag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: COLORS.live,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  breakingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.white,
  },
  breakingTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: 0.6,
  },
  breakingTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.white,
    lineHeight: 22,
  },
  breakingFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
    gap: 8,
  },
  breakingMeta: {
    fontSize: 12,
    color: '#CBD5E1',
    flex: 1,
  },
  breakingAction: {
    fontSize: 12,
    fontWeight: '700',
    color: '#60A5FA',
  },
  feedTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  feedHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.ink,
  },
  markReadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.sageSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  markReadText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.sage,
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  sortChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  sortChipActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  sortText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  sortTextActive: {
    color: COLORS.white,
  },
  emptyFeed: {
    padding: 22,
    borderRadius: 10,
    backgroundColor: '#eef7ff',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  emptyFeedText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#15527b',
    textAlign: 'center',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    marginBottom: 16,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.ink,
  },
  emptyDesc: {
    fontSize: 13,
    color: COLORS.inkMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  emptyActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  secondaryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceSoft,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.ink,
  },
  primaryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: COLORS.accent,
  },
  primaryBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.white,
  },
});
