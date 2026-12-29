import { memo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import MapboxMapView from './MapboxMapView';

const PREVIEW_CHAR_LIMIT = 110;

function LetterCard({
  letter,
  isOwn,
  isFollowing,
  onPress,
  onOpenProfile,
  onToggleLike,
  onToggleSave,
  onToggleFollow,
  onShare,
  onEdit,
  onDelete,
  onToggleRead,
}) {
  const [isExpandedInline, setIsExpandedInline] = useState(false);
  const [showInlineMap, setShowInlineMap] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const hasMapCoords =
    typeof letter.locationMeta?.lat === 'number' &&
    typeof letter.locationMeta?.lng === 'number';
  const isLiveLocation = Boolean(letter.locationMeta?.isLive);

  const isPrivate = letter.visibility === 'private';
  const showUnread = letter.box === 'inbox' && !letter.isRead;
  const isBreaking = letter.postType === 'breaking';
  const isEvent = letter.postType === 'event';

  const hasLongBody = letter.body.length > PREVIEW_CHAR_LIMIT;
  const previewBody = hasLongBody
    ? `${letter.body.slice(0, PREVIEW_CHAR_LIMIT).trimEnd()}...`
    : letter.body;

  const previewReplies = letter.replies.slice(0, 2);

  console.log('Render LetterCard:', letter.id);

  return (
    <View
      style={[
        styles.card,
        isBreaking && styles.breakingCard,
        showUnread && styles.unreadCard,
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.badgeRow}>
          <View
            style={[
              styles.typeBadge,
              isBreaking && styles.typeBreaking,
              isEvent && styles.typeEvent,
            ]}
          >
            <Ionicons
              name={isBreaking ? 'alert-circle' : isEvent ? 'calendar' : 'flash'}
              size={11}
              color={isBreaking ? COLORS.live : isEvent ? COLORS.event : COLORS.accent}
            />
            <Text
              style={[
                styles.typeText,
                isBreaking && styles.typeTextBreaking,
                isEvent && styles.typeTextEvent,
              ]}
            >
              {isBreaking ? 'TIN NÓNG' : isEvent ? 'SỰ KIỆN' : 'TIN MỚI'}
            </Text>
          </View>

          <View style={styles.stampBadge}>
            <Text style={styles.stampText}>{letter.category}</Text>
          </View>

          {isPrivate ? (
            <View style={styles.privateBadge}>
              <Ionicons name="lock-closed-outline" size={11} color={COLORS.gold} />
              <Text style={styles.privateText}>Nội bộ</Text>
            </View>
          ) : null}

          {showUnread ? (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>Mới</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.timeText}>{letter.createdAt}</Text>
      </View>

      <View style={styles.metaStrip}>
        <View style={styles.metaItem}>
          <Ionicons
            name={isLiveLocation ? 'radio' : 'location-outline'}
            size={13}
            color={isLiveLocation ? COLORS.live : COLORS.accent}
          />
          <Text
            style={[styles.metaItemText, isLiveLocation && styles.liveLocationText]}
            numberOfLines={1}
          >
            {letter.locationMeta?.placeName || letter.recipient}
            {isLiveLocation ? ' • LIVE' : ''}
          </Text>
        </View>
        {letter.eventTime ? (
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={13} color={COLORS.inkLight} />
            <Text style={styles.metaItemText} numberOfLines={1}>
              {letter.eventTime}
            </Text>
          </View>
        ) : null}
        {hasMapCoords ? (
          <Pressable
            onPress={() => setShowInlineMap((prev) => !prev)}
            style={[styles.mapTogglePill, showInlineMap && styles.mapTogglePillActive]}
            hitSlop={6}
          >
            <Ionicons
              name="map-outline"
              size={12}
              color={showInlineMap ? COLORS.white : COLORS.accent}
            />
            <Text
              style={[
                styles.mapToggleText,
                showInlineMap && styles.mapToggleTextActive,
              ]}
            >
              {showInlineMap ? 'Ẩn bản đồ' : 'Bản đồ'}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {showInlineMap && hasMapCoords ? (
        <View style={styles.inlineMapBox}>
          <MapboxMapView
            lat={letter.locationMeta.lat}
            lng={letter.locationMeta.lng}
            placeName={letter.locationMeta.placeName || letter.recipient}
            isLive={isLiveLocation}
            accuracy={letter.locationMeta.accuracy}
            height={175}
          />
        </View>
      ) : null}

      <Pressable onPress={() => onPress(letter.id)}>
        <Text style={styles.title}>{letter.title}</Text>
      </Pressable>

      <Pressable onPress={() => onPress(letter.id)}>
        <Text style={styles.body}>
          {isExpandedInline ? letter.body : previewBody}
        </Text>
      </Pressable>

      <View style={styles.seeMoreBar}>
        <Pressable
          onPress={() => setIsExpandedInline((prev) => !prev)}
          style={styles.seeMoreChoiceBtn}
          hitSlop={6}
        >
          <Ionicons
            name={isExpandedInline ? 'chevron-up-outline' : 'chevron-down-outline'}
            size={14}
            color={COLORS.accent}
          />
          <Text style={styles.seeMoreText}>
            {isExpandedInline ? 'Thu gọn' : 'Xem thêm'}
          </Text>
        </Pressable>
      </View>

      {isExpandedInline ? (
        <View style={styles.inlineCommentsBox}>
          <View style={styles.inlineCommentsHeader}>
            <Text style={styles.inlineCommentsTitle}>
              Bình luận nổi bật ({previewReplies.length}/{letter.replies.length})
            </Text>
            <Pressable onPress={() => onPress(letter.id)} hitSlop={6}>
              <Text style={styles.viewAllCommentsLink}>Tất cả bình luận →</Text>
            </Pressable>
          </View>

          {previewReplies.length === 0 ? (
            <Text style={styles.noInlineCommentText}>
              Chưa có bình luận nào. Nhấn "Xem đầy đủ & bình luận" để viết bình luận đầu tiên.
            </Text>
          ) : (
            previewReplies.map((reply) => (
              <View key={reply.id} style={styles.inlineReplyItem}>
                <View style={styles.inlineReplyMeta}>
                  <Pressable
                    onPress={() =>
                      reply.authorHandle && onOpenProfile?.(reply.authorHandle)
                    }
                    disabled={!reply.authorHandle}
                  >
                    <Text
                      style={[
                        styles.inlineReplyAuthor,
                        reply.authorHandle && styles.clickableAuthor,
                      ]}
                    >
                      {reply.author}
                    </Text>
                  </Pressable>
                  <Text style={styles.inlineReplyTime}>{reply.createdAt}</Text>
                </View>
                <Text style={styles.inlineReplyBody}>{reply.body}</Text>
              </View>
            ))
          )}
        </View>
      ) : null}

      <View style={styles.authorRow}>
        <Pressable
          onPress={() => onOpenProfile?.(letter.handle)}
          style={styles.authorLinkBtn}
          hitSlop={6}
        >
          <Ionicons name="person-circle-outline" size={16} color={COLORS.accent} />
          <Text style={styles.authorText} numberOfLines={1}>
            Đăng bởi <Text style={styles.authorHighlight}>{letter.author}</Text>{' '}
            <Text style={styles.authorHandleInline}>{letter.handle}</Text>
          </Text>
        </Pressable>

        {!isOwn ? (
          <Pressable
            onPress={() => onToggleFollow?.(letter.handle, letter.author)}
            style={[styles.followChip, isFollowing && styles.followingChip]}
            hitSlop={6}
          >
            <Ionicons
              name={isFollowing ? 'checkmark-outline' : 'person-add-outline'}
              size={12}
              color={isFollowing ? COLORS.sage : COLORS.accent}
            />
            <Text style={[styles.followChipText, isFollowing && styles.followingChipText]}>
              {isFollowing ? 'Đang theo dõi' : 'Theo dõi'}
            </Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.divider} />

      <View style={styles.footer}>
        <View style={styles.actionsLeft}>
          <Pressable
            onPress={() => onToggleLike(letter.id)}
            style={[styles.actionBtn, letter.isLiked && styles.likedBtn]}
            hitSlop={8}
          >
            <Ionicons
              name={letter.isLiked ? 'heart' : 'heart-outline'}
              size={15}
              color={letter.isLiked ? COLORS.live : COLORS.inkMuted}
            />
            <Text style={[styles.actionText, letter.isLiked && styles.likedText]}>
              {letter.likes}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => onPress(letter.id)}
            style={styles.actionBtn}
            hitSlop={8}
          >
            <Ionicons name="chatbubble-outline" size={14} color={COLORS.inkMuted} />
            <Text style={styles.actionText}>{letter.replies.length}</Text>
          </Pressable>

          <Pressable
            onPress={() => onToggleSave(letter.id)}
            style={[styles.actionBtn, letter.isSaved && styles.savedBtn]}
            hitSlop={8}
          >
            <Ionicons
              name={letter.isSaved ? 'bookmark' : 'bookmark-outline'}
              size={14}
              color={letter.isSaved ? COLORS.gold : COLORS.inkMuted}
            />
            <Text style={[styles.actionText, letter.isSaved && styles.savedText]}>
              {letter.isSaved ? 'Đã lưu' : 'Lưu'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => onShare?.(letter)}
            style={styles.actionBtn}
            hitSlop={8}
          >
            <Ionicons name="share-social-outline" size={14} color={COLORS.inkMuted} />
            <Text style={styles.actionText}>Chia sẻ</Text>
          </Pressable>
        </View>

        <View style={styles.actionsRight}>
          {letter.box === 'inbox' && onToggleRead ? (
            <Pressable
              onPress={() => onToggleRead(letter.id)}
              style={styles.smallGhostBtn}
              hitSlop={6}
            >
              <Ionicons
                name={letter.isRead ? 'mail-open-outline' : 'mail-unread-outline'}
                size={14}
                color={COLORS.inkMuted}
              />
            </Pressable>
          ) : null}

          {isOwn && !confirmingDelete ? (
            <>
              <Pressable
                onPress={() => onEdit?.(letter)}
                style={styles.smallGhostBtn}
                hitSlop={6}
                accessibilityLabel="Chỉnh sửa tin"
              >
                <Ionicons name="create-outline" size={15} color={COLORS.accent} />
              </Pressable>
              <Pressable
                onPress={() => setConfirmingDelete(true)}
                style={styles.smallGhostBtn}
                hitSlop={6}
                accessibilityLabel="Xóa tin"
              >
                <Ionicons name="trash-outline" size={15} color={COLORS.danger} />
              </Pressable>
            </>
          ) : null}

          {isOwn && confirmingDelete ? (
            <View style={styles.confirmRow}>
              <Pressable
                onPress={() => {
                  setConfirmingDelete(false);
                  onDelete?.(letter.id);
                }}
                style={styles.confirmDeleteBtn}
              >
                <Text style={styles.confirmDeleteText}>Xóa</Text>
              </Pressable>
              <Pressable
                onPress={() => setConfirmingDelete(false)}
                style={styles.cancelDeleteBtn}
              >
                <Text style={styles.cancelDeleteText}>Hủy</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
}

export default memo(LetterCard);

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: 16,
    marginBottom: 14,
    shadowColor: COLORS.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  breakingCard: {
    borderTopWidth: 3,
    borderTopColor: COLORS.live,
  },
  unreadCard: {
    borderColor: COLORS.accent,
    borderLeftWidth: 4,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
    gap: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    flex: 1,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  typeBreaking: {
    backgroundColor: COLORS.liveSoft,
  },
  typeEvent: {
    backgroundColor: COLORS.eventSoft,
  },
  typeText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.accent,
    letterSpacing: 0.4,
  },
  typeTextBreaking: {
    color: COLORS.live,
  },
  typeTextEvent: {
    color: COLORS.event,
  },
  stampBadge: {
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  stampText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  privateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: COLORS.goldSoft,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  privateText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.gold,
  },
  unreadBadge: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  unreadBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.white,
  },
  timeText: {
    fontSize: 11,
    color: COLORS.inkLight,
  },
  metaStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaItemText: {
    fontSize: 12,
    color: COLORS.inkLight,
    fontWeight: '500',
  },
  liveLocationText: {
    color: COLORS.live,
    fontWeight: '700',
  },
  mapTogglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: COLORS.blueSoft,
  },
  mapTogglePillActive: {
    backgroundColor: COLORS.accent,
  },
  mapToggleText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.accent,
  },
  mapToggleTextActive: {
    color: COLORS.white,
  },
  inlineMapBox: {
    marginBottom: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.ink,
    marginBottom: 6,
    lineHeight: 22,
  },
  body: {
    fontSize: 13.5,
    color: COLORS.inkMuted,
    lineHeight: 20,
  },
  seeMoreBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 8,
  },
  seeMoreChoiceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 3,
  },
  seeMoreText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.accent,
  },
  inlineCommentsBox: {
    marginTop: 10,
    padding: 10,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    gap: 8,
  },
  inlineCommentsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  inlineCommentsTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.inkMuted,
  },
  viewAllCommentsLink: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.accent,
  },
  noInlineCommentText: {
    fontSize: 12,
    color: COLORS.inkLight,
    fontStyle: 'italic',
  },
  inlineReplyItem: {
    backgroundColor: COLORS.surface,
    borderRadius: 9,
    padding: 8,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    gap: 2,
  },
  inlineReplyMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  inlineReplyAuthor: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.ink,
  },
  clickableAuthor: {
    color: COLORS.accent,
  },
  inlineReplyTime: {
    fontSize: 11,
    color: COLORS.inkLight,
  },
  inlineReplyBody: {
    fontSize: 12.5,
    color: COLORS.inkMuted,
    lineHeight: 18,
  },
  authorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  authorLinkBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  authorText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.inkLight,
  },
  authorHighlight: {
    fontWeight: '700',
    color: COLORS.ink,
  },
  authorHandleInline: {
    color: COLORS.accent,
    fontWeight: '600',
  },
  followChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: COLORS.blueSoft,
  },
  followingChip: {
    backgroundColor: COLORS.sageSoft,
  },
  followChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.accent,
  },
  followingChipText: {
    color: COLORS.sage,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.surfaceSoft,
    marginVertical: 11,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  actionsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  actionsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceSoft,
  },
  likedBtn: {
    backgroundColor: COLORS.liveSoft,
  },
  savedBtn: {
    backgroundColor: COLORS.goldSoft,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  likedText: {
    color: COLORS.live,
  },
  savedText: {
    color: COLORS.gold,
  },
  smallGhostBtn: {
    padding: 6,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceSoft,
  },
  confirmRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  confirmDeleteBtn: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: COLORS.danger,
  },
  confirmDeleteText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.white,
  },
  cancelDeleteBtn: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceMuted,
  },
  cancelDeleteText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.ink,
  },
});
