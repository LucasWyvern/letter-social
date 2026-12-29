import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { formatCoords } from '../utils/mapboxLocation';
import { useResponsive } from '../utils/responsive';
import MapboxMapView from './MapboxMapView';

export default function LetterDetailView({
  letter,
  currentUserName,
  currentUserHandle,
  isFollowing,
  onBack,
  onOpenProfile,
  onToggleLike,
  onToggleSave,
  onToggleFollow,
  onShare,
  onEdit,
  onDelete,
  onAddReply,
  onDeleteReply,
}) {
  const [replyText, setReplyText] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const { containerPadding } = useResponsive();

  useEffect(() => {
    setConfirmingDelete(false);
    setReplyText('');
  }, [letter?.id]);

  if (!letter) return null;

  const isOwn = letter.handle === currentUserHandle;
  const isBreaking = letter.postType === 'breaking';
  const isEvent = letter.postType === 'event';

  const handleSendReply = () => {
    const trimmed = replyText.trim();
    if (!trimmed) return;
    onAddReply(letter.id, trimmed);
    setReplyText('');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.topBar, { paddingHorizontal: containerPadding }]}>
        <Pressable onPress={onBack} style={styles.backBtn} hitSlop={10}>
          <Ionicons name="arrow-back" size={19} color={COLORS.ink} />
          <Text style={styles.backText}>Quay lại</Text>
        </Pressable>

        <View style={styles.headerActions}>
          <Pressable
            onPress={() => onToggleLike(letter.id)}
            style={[styles.iconBtn, letter.isLiked && styles.iconBtnLiked]}
            hitSlop={8}
          >
            <Ionicons
              name={letter.isLiked ? 'heart' : 'heart-outline'}
              size={18}
              color={letter.isLiked ? COLORS.live : COLORS.inkMuted}
            />
            <Text style={[styles.iconBtnCount, letter.isLiked && styles.likedText]}>
              {letter.likes}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => onToggleSave(letter.id)}
            style={[styles.iconBtn, letter.isSaved && styles.iconBtnSaved]}
            hitSlop={8}
          >
            <Ionicons
              name={letter.isSaved ? 'bookmark' : 'bookmark-outline'}
              size={18}
              color={letter.isSaved ? COLORS.gold : COLORS.inkMuted}
            />
          </Pressable>

          <Pressable
            onPress={() => onShare?.(letter)}
            style={styles.iconBtn}
            hitSlop={8}
          >
            <Ionicons name="share-social-outline" size={18} color={COLORS.inkMuted} />
          </Pressable>

          {isOwn ? (
            <>
              <Pressable
                onPress={() => onEdit?.(letter)}
                style={styles.iconBtn}
                hitSlop={8}
              >
                <Ionicons name="create-outline" size={18} color={COLORS.accent} />
              </Pressable>
              <Pressable
                onPress={() => setConfirmingDelete((prev) => !prev)}
                style={styles.iconBtn}
                hitSlop={8}
              >
                <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
              </Pressable>
            </>
          ) : null}
        </View>
      </View>

      {confirmingDelete ? (
        <View style={styles.deleteBanner}>
          <Text style={styles.deleteBannerText}>Bạn có chắc muốn xóa bản tin này?</Text>
          <View style={styles.deleteBannerBtns}>
            <Pressable
              onPress={() => setConfirmingDelete(false)}
              style={styles.cancelDeleteBtn}
            >
              <Text style={styles.cancelDeleteText}>Hủy</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setConfirmingDelete(false);
                onDelete?.(letter.id);
              }}
              style={styles.confirmDeleteBtn}
            >
              <Text style={styles.confirmDeleteText}>Xóa bản tin</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: containerPadding },
        ]}
      >
        <View style={styles.articleSheet}>
          <View style={styles.metaHeader}>
            <View style={styles.badgeGroup}>
              <View
                style={[
                  styles.typeBadge,
                  isBreaking && styles.typeBreaking,
                  isEvent && styles.typeEvent,
                ]}
              >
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
              <View style={styles.stampBox}>
                <Text style={styles.stampBoxText}>{letter.category}</Text>
              </View>
            </View>
            <Text style={styles.dateText}>{letter.createdAt}</Text>
          </View>

          <Text style={styles.articleTitle}>{letter.title}</Text>

          <View style={styles.infoGrid}>
            <View
              style={[
                styles.infoPill,
                letter.locationMeta?.isLive && styles.infoPillLive,
              ]}
            >
              <Ionicons
                name={letter.locationMeta?.isLive ? 'radio' : 'location-outline'}
                size={14}
                color={letter.locationMeta?.isLive ? COLORS.live : COLORS.accent}
              />
              <Text
                style={[
                  styles.infoPillText,
                  letter.locationMeta?.isLive && styles.infoPillLiveText,
                ]}
              >
                {letter.locationMeta?.placeName || letter.recipient}
                {letter.locationMeta?.isLive ? ' • LIVE GPS' : ''}
              </Text>
            </View>
            {letter.eventTime ? (
              <View style={styles.infoPill}>
                <Ionicons name="time-outline" size={14} color={COLORS.event} />
                <Text style={styles.infoPillText}>{letter.eventTime}</Text>
              </View>
            ) : null}
            {typeof letter.locationMeta?.lat === 'number' &&
            typeof letter.locationMeta?.lng === 'number' ? (
              <View style={styles.infoPill}>
                <Ionicons name="compass-outline" size={14} color={COLORS.inkMuted} />
                <Text style={styles.infoPillText}>
                  {formatCoords(letter.locationMeta.lat, letter.locationMeta.lng)}
                </Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.articleBody}>{letter.body}</Text>

          {typeof letter.locationMeta?.lat === 'number' &&
          typeof letter.locationMeta?.lng === 'number' ? (
            <View style={styles.detailMapWrap}>
              <MapboxMapView
                lat={letter.locationMeta.lat}
                lng={letter.locationMeta.lng}
                placeName={letter.locationMeta.placeName || letter.recipient}
                isLive={Boolean(letter.locationMeta.isLive)}
                accuracy={letter.locationMeta.accuracy}
                height={230}
                showTokenSettings
              />
            </View>
          ) : null}

          <View style={styles.authorFooter}>
            <Pressable
              onPress={() => onOpenProfile?.(letter.handle)}
              style={styles.authorProfileTrigger}
            >
              <Ionicons name="person-circle" size={36} color={COLORS.accent} />
              <View>
                <Text style={styles.authorLabel}>Phóng viên / Người đăng</Text>
                <Text style={styles.authorName}>{letter.author}</Text>
                <Text style={styles.authorHandle}>
                  {letter.handle} • Nhấn để xem trang cá nhân
                </Text>
              </View>
            </Pressable>

            {!isOwn ? (
              <Pressable
                onPress={() => onToggleFollow?.(letter.handle, letter.author)}
                style={[styles.followBtn, isFollowing && styles.followingBtn]}
              >
                <Ionicons
                  name={isFollowing ? 'checkmark-outline' : 'person-add-outline'}
                  size={15}
                  color={isFollowing ? COLORS.sage : COLORS.accent}
                />
                <Text
                  style={[
                    styles.followBtnText,
                    isFollowing && styles.followingBtnText,
                  ]}
                >
                  {isFollowing ? 'Đang theo dõi' : 'Theo dõi'}
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        <View style={styles.repliesSection}>
          <Text style={styles.repliesHeading}>
            Tất cả bình luận ({letter.replies.length})
          </Text>

          <View style={styles.inlineComposer}>
            <TextInput
              style={styles.replyInput}
              placeholder="Viết bình luận cho bản tin này..."
              placeholderTextColor={COLORS.inkLight}
              value={replyText}
              onChangeText={setReplyText}
              multiline
            />
            <Pressable
              onPress={handleSendReply}
              style={[
                styles.sendReplyBtn,
                !replyText.trim() && styles.sendReplyBtnDisabled,
              ]}
              disabled={!replyText.trim()}
            >
              <Ionicons name="send" size={16} color={COLORS.white} />
              <Text style={styles.sendReplyText}>Gửi</Text>
            </Pressable>
          </View>

          {letter.replies.length === 0 ? (
            <Text style={styles.noRepliesText}>
              Chưa có bình luận nào. Hãy chia sẻ góc nhìn hoặc câu hỏi của bạn.
            </Text>
          ) : (
            letter.replies.map((reply) => (
              <View key={reply.id} style={styles.replyCard}>
                <View style={styles.replyHeader}>
                  <Pressable
                    onPress={() =>
                      reply.authorHandle && onOpenProfile?.(reply.authorHandle)
                    }
                    disabled={!reply.authorHandle}
                  >
                    <Text
                      style={[
                        styles.replyAuthor,
                        reply.authorHandle && styles.replyAuthorLink,
                      ]}
                    >
                      {reply.author}
                    </Text>
                  </Pressable>
                  <View style={styles.replyMetaRight}>
                    <Text style={styles.replyTime}>{reply.createdAt}</Text>
                    {reply.author === currentUserName && onDeleteReply ? (
                      <Pressable
                        onPress={() => onDeleteReply(letter.id, reply.id)}
                        hitSlop={8}
                      >
                        <Ionicons name="trash-outline" size={14} color={COLORS.danger} />
                      </Pressable>
                    ) : null}
                  </View>
                </View>
                <Text style={styles.replyBody}>{reply.body}</Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    backgroundColor: COLORS.surface,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  backText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.ink,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceSoft,
  },
  iconBtnCount: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.inkMuted,
  },
  likedText: {
    color: COLORS.live,
  },
  iconBtnLiked: {
    backgroundColor: COLORS.liveSoft,
  },
  iconBtnSaved: {
    backgroundColor: COLORS.goldSoft,
  },
  deleteBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: COLORS.dangerSoft,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    gap: 10,
  },
  deleteBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.danger,
  },
  deleteBannerBtns: {
    flexDirection: 'row',
    gap: 8,
  },
  cancelDeleteBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
  },
  cancelDeleteText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.ink,
  },
  confirmDeleteBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.danger,
  },
  confirmDeleteText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
  },
  scrollContent: {
    paddingTop: 16,
    paddingBottom: 92,
  },
  articleSheet: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: 20,
    marginBottom: 18,
  },
  metaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    gap: 8,
  },
  badgeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  typeBadge: {
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: 9,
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
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.accent,
  },
  typeTextBreaking: {
    color: COLORS.live,
  },
  typeTextEvent: {
    color: COLORS.event,
  },
  stampBox: {
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  stampBoxText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  dateText: {
    fontSize: 12,
    color: COLORS.inkLight,
  },
  articleTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.ink,
    marginBottom: 12,
    lineHeight: 30,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  infoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.surfaceSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  infoPillLive: {
    backgroundColor: COLORS.liveSoft,
    borderColor: '#FECACA',
  },
  infoPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  infoPillLiveText: {
    color: COLORS.live,
    fontWeight: '700',
  },
  articleBody: {
    fontSize: 15.5,
    color: COLORS.ink,
    lineHeight: 25,
  },
  detailMapWrap: {
    marginTop: 16,
  },
  authorFooter: {
    marginTop: 22,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceSoft,
    paddingTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  authorProfileTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  authorLabel: {
    fontSize: 11,
    color: COLORS.inkLight,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  authorName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.ink,
    marginTop: 1,
  },
  authorHandle: {
    fontSize: 12,
    color: COLORS.accent,
    fontWeight: '600',
  },
  followBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: COLORS.blueSoft,
  },
  followingBtn: {
    backgroundColor: COLORS.sageSoft,
  },
  followBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.accent,
  },
  followingBtnText: {
    color: COLORS.sage,
  },
  repliesSection: {
    gap: 10,
  },
  repliesHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.ink,
  },
  inlineComposer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.surface,
    marginBottom: 4,
  },
  replyInput: {
    flex: 1,
    backgroundColor: COLORS.surfaceSoft,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingHorizontal: 12,
    paddingVertical: 9,
    minHeight: 42,
    maxHeight: 110,
    fontSize: 14,
    color: COLORS.ink,
  },
  sendReplyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 42,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
  },
  sendReplyBtnDisabled: {
    opacity: 0.45,
  },
  sendReplyText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  noRepliesText: {
    fontSize: 13,
    color: COLORS.inkMuted,
    fontStyle: 'italic',
  },
  replyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: 13,
  },
  replyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  replyAuthor: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.ink,
  },
  replyAuthorLink: {
    color: COLORS.accent,
  },
  replyMetaRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  replyTime: {
    fontSize: 12,
    color: COLORS.inkLight,
  },
  replyBody: {
    fontSize: 14,
    color: COLORS.inkMuted,
    lineHeight: 20,
  },
});
