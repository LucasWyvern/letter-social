import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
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

export default function LetterDetailModal({
  letter,
  visible,
  onClose,
  onToggleLike,
  onToggleSave,
  onAddReply,
}) {
  const [replyText, setReplyText] = useState('');

  if (!letter) return null;

  const handleSendReply = () => {
    const trimmed = replyText.trim();
    if (!trimmed) return;
    onAddReply(letter.id, trimmed);
    setReplyText('');
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={10}>
            <Ionicons name="arrow-back" size={22} color={COLORS.ink} />
            <Text style={styles.headerBackText}>Quay lại</Text>
          </Pressable>
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => onToggleLike(letter.id)}
              style={styles.iconBtn}
              hitSlop={8}
            >
              <Ionicons
                name={letter.isLiked ? 'heart' : 'heart-outline'}
                size={22}
                color={letter.isLiked ? COLORS.accent : COLORS.inkMuted}
              />
            </Pressable>
            <Pressable
              onPress={() => onToggleSave(letter.id)}
              style={styles.iconBtn}
              hitSlop={8}
            >
              <Ionicons
                name={letter.isSaved ? 'bookmark' : 'bookmark-outline'}
                size={22}
                color={letter.isSaved ? COLORS.gold : COLORS.inkMuted}
              />
            </Pressable>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.stationerySheet}>
            <View style={styles.metaHeader}>
              <View style={styles.stampBox}>
                <Ionicons name="mail-open-outline" size={16} color={COLORS.accent} />
                <Text style={styles.stampBoxText}>{letter.category}</Text>
              </View>
              <Text style={styles.dateText}>{letter.createdAt}</Text>
            </View>

            <Text style={styles.recipientLine}>Kính gửi: {letter.recipient}</Text>
            <Text style={styles.letterTitle}>{letter.title}</Text>
            <Text style={styles.letterBody}>{letter.body}</Text>

            <View style={styles.signatureBlock}>
              <Text style={styles.signatureLabel}>Thân mến,</Text>
              <Text style={styles.signatureName}>{letter.author}</Text>
              <Text style={styles.signatureHandle}>{letter.handle}</Text>
            </View>
          </View>

          <View style={styles.repliesSection}>
            <Text style={styles.repliesHeading}>
              Hồi âm ({letter.replies.length})
            </Text>

            {letter.replies.length === 0 ? (
              <Text style={styles.noRepliesText}>
                Chưa có hồi âm nào. Hãy gửi lời nhắn đầu tiên cho bức thư này.
              </Text>
            ) : (
              letter.replies.map((reply) => (
                <View key={reply.id} style={styles.replyCard}>
                  <View style={styles.replyHeader}>
                    <Text style={styles.replyAuthor}>{reply.author}</Text>
                    <Text style={styles.replyTime}>{reply.createdAt}</Text>
                  </View>
                  <Text style={styles.replyBody}>{reply.body}</Text>
                </View>
              ))
            )}
          </View>
        </ScrollView>

        <View style={styles.replyComposer}>
          <TextInput
            style={styles.replyInput}
            placeholder="Viết hồi âm nhẹ nhàng..."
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
            <Ionicons name="send" size={18} color={COLORS.white} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 54 : 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  closeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerBackText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.ink,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconBtn: {
    padding: 4,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  stationerySheet: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    marginBottom: 22,
  },
  metaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  stampBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  stampBoxText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.accent,
  },
  dateText: {
    fontSize: 13,
    color: COLORS.inkLight,
  },
  recipientLine: {
    fontSize: 14,
    fontStyle: 'italic',
    color: COLORS.inkMuted,
    marginBottom: 8,
  },
  letterTitle: {
    fontSize: 21,
    fontWeight: '700',
    color: COLORS.ink,
    marginBottom: 14,
    lineHeight: 28,
  },
  letterBody: {
    fontSize: 15,
    color: COLORS.ink,
    lineHeight: 24,
  },
  signatureBlock: {
    marginTop: 24,
    alignItems: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceMuted,
    paddingTop: 14,
  },
  signatureLabel: {
    fontSize: 13,
    fontStyle: 'italic',
    color: COLORS.inkMuted,
  },
  signatureName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.ink,
    marginTop: 2,
  },
  signatureHandle: {
    fontSize: 12,
    color: COLORS.inkLight,
  },
  repliesSection: {
    gap: 10,
  },
  repliesHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.ink,
    marginBottom: 4,
  },
  noRepliesText: {
    fontSize: 14,
    color: COLORS.inkMuted,
    fontStyle: 'italic',
  },
  replyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },
  replyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  replyAuthor: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.ink,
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
  replyComposer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  replyInput: {
    flex: 1,
    backgroundColor: COLORS.bg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    maxHeight: 90,
    fontSize: 14,
    color: COLORS.ink,
  },
  sendReplyBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendReplyBtnDisabled: {
    opacity: 0.45,
  },
});
