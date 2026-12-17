import { useMemo, useState } from 'react';
import {
  FlatList,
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
import { useResponsive } from '../utils/responsive';
import { getInitials } from '../utils/userHelpers';

export default function MessagesView({
  conversations,
  selectedConversationId,
  currentUserHandle,
  onSelectConversation,
  onSendMessage,
  onOpenProfile,
  onMarkAllMessagesRead,
}) {
  const { isPhone } = useResponsive();
  const [searchText, setSearchText] = useState('');
  const [draft, setDraft] = useState('');

  const filteredConversations = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    if (!query) return conversations;
    return conversations.filter((conv) => {
      const lastMsg = conv.messages[conv.messages.length - 1]?.text || '';
      return (
        conv.participantName.toLowerCase().includes(query) ||
        conv.participantHandle.toLowerCase().includes(query) ||
        lastMsg.toLowerCase().includes(query)
      );
    });
  }, [conversations, searchText]);

  const activeConversation = useMemo(() => {
    if (!selectedConversationId) {
      return isPhone ? null : filteredConversations[0] || conversations[0] || null;
    }
    return conversations.find((c) => c.id === selectedConversationId) || null;
  }, [conversations, filteredConversations, selectedConversationId, isPhone]);

  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  const handleSend = () => {
    const trimmed = draft.trim();
    if (!trimmed || !activeConversation) return;
    onSendMessage(activeConversation.id, trimmed);
    setDraft('');
  };

  const showListPane = !isPhone || !activeConversation;
  const showChatPane = !isPhone || Boolean(activeConversation);

  return (
    <View style={styles.container}>
      {showListPane ? (
        <View style={[styles.listPane, !isPhone && styles.listPaneSplit]}>
          <View style={styles.listHeader}>
            <View>
              <Text style={styles.listTitle}>Tin nhắn ({conversations.length})</Text>
              <Text style={styles.listSubtitle}>Trao đổi nhanh trong tòa soạn</Text>
            </View>
            {totalUnread > 0 ? (
              <Pressable onPress={onMarkAllMessagesRead} style={styles.markReadBtn}>
                <Ionicons name="checkmark-done-outline" size={14} color={COLORS.sage} />
                <Text style={styles.markReadText}>Đọc hết</Text>
              </Pressable>
            ) : null}
          </View>

          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={16} color={COLORS.inkLight} />
            <TextInput
              style={styles.searchInput}
              value={searchText}
              onChangeText={setSearchText}
              placeholder="Tìm đồng nghiệp hoặc tin nhắn..."
              placeholderTextColor={COLORS.inkLight}
            />
            {searchText ? (
              <Pressable onPress={() => setSearchText('')} hitSlop={8}>
                <Ionicons name="close-circle" size={16} color={COLORS.inkLight} />
              </Pressable>
            ) : null}
          </View>

          <FlatList
            data={filteredConversations}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.convListContent}
            renderItem={({ item }) => {
              const lastMsg = item.messages[item.messages.length - 1];
              const isSelected = activeConversation?.id === item.id;
              return (
                <Pressable
                  onPress={() => onSelectConversation(item.id)}
                  style={[
                    styles.convItem,
                    isSelected && !isPhone && styles.convItemSelected,
                    item.unreadCount > 0 && styles.convItemUnread,
                  ]}
                >
                  <View
                    style={[
                      styles.avatar,
                      { backgroundColor: item.avatarColor || COLORS.accent },
                    ]}
                  >
                    <Text style={styles.avatarText}>
                      {getInitials(item.participantName)}
                    </Text>
                  </View>

                  <View style={styles.convBody}>
                    <View style={styles.convTopRow}>
                      <Text style={styles.convName} numberOfLines={1}>
                        {item.participantName}
                      </Text>
                      <Text style={styles.convTime}>{lastMsg?.time || ''}</Text>
                    </View>
                    <View style={styles.convBottomRow}>
                      <Text
                        style={[
                          styles.convPreview,
                          item.unreadCount > 0 && styles.convPreviewUnread,
                        ]}
                        numberOfLines={1}
                      >
                        {lastMsg?.senderHandle === currentUserHandle ? 'Bạn: ' : ''}
                        {lastMsg?.text || 'Chưa có tin nhắn'}
                      </Text>
                      {item.unreadCount > 0 ? (
                        <View style={styles.unreadPill}>
                          <Text style={styles.unreadPillText}>{item.unreadCount}</Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                </Pressable>
              );
            }}
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Ionicons name="chatbubbles-outline" size={32} color={COLORS.inkLight} />
                <Text style={styles.emptyText}>Không tìm thấy cuộc trò chuyện nào.</Text>
              </View>
            }
          />
        </View>
      ) : null}

      {showChatPane ? (
        <KeyboardAvoidingView
          style={styles.chatPane}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {activeConversation ? (
            <>
              <View style={styles.chatHeader}>
                {isPhone ? (
                  <Pressable
                    onPress={() => onSelectConversation(null)}
                    style={styles.backBtn}
                    hitSlop={8}
                  >
                    <Ionicons name="arrow-back" size={19} color={COLORS.ink} />
                  </Pressable>
                ) : null}

                <Pressable
                  onPress={() => onOpenProfile(activeConversation.participantHandle)}
                  style={styles.chatProfileTrigger}
                >
                  <View
                    style={[
                      styles.chatAvatar,
                      {
                        backgroundColor:
                          activeConversation.avatarColor || COLORS.accent,
                      },
                    ]}
                  >
                    <Text style={styles.chatAvatarText}>
                      {getInitials(activeConversation.participantName)}
                    </Text>
                  </View>
                  <View style={styles.chatHeaderInfo}>
                    <Text style={styles.chatName} numberOfLines={1}>
                      {activeConversation.participantName}
                    </Text>
                    <Text style={styles.chatSub} numberOfLines={1}>
                      {activeConversation.participantHandle} •{' '}
                      {activeConversation.participantRole || 'Phóng viên'}
                    </Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => onOpenProfile(activeConversation.participantHandle)}
                  style={styles.viewProfileChip}
                >
                  <Text style={styles.viewProfileChipText}>Trang cá nhân</Text>
                </Pressable>
              </View>

              <ScrollView
                style={styles.messagesScroll}
                contentContainerStyle={styles.messagesContent}
              >
                {activeConversation.messages.map((msg) => {
                  const isMine = msg.senderHandle === currentUserHandle;
                  return (
                    <View
                      key={msg.id}
                      style={[
                        styles.bubbleWrap,
                        isMine ? styles.bubbleWrapMine : styles.bubbleWrapTheirs,
                      ]}
                    >
                      <View
                        style={[
                          styles.bubble,
                          isMine ? styles.bubbleMine : styles.bubbleTheirs,
                        ]}
                      >
                        <Text
                          style={[
                            styles.bubbleText,
                            isMine && styles.bubbleTextMine,
                          ]}
                        >
                          {msg.text}
                        </Text>
                        <Text
                          style={[
                            styles.bubbleTime,
                            isMine && styles.bubbleTimeMine,
                          ]}
                        >
                          {msg.time}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </ScrollView>

              <View style={styles.composer}>
                <TextInput
                  style={styles.composerInput}
                  value={draft}
                  onChangeText={setDraft}
                  placeholder={`Nhắn cho ${activeConversation.participantName}...`}
                  placeholderTextColor={COLORS.inkLight}
                  multiline
                />
                <Pressable
                  onPress={handleSend}
                  style={[styles.sendBtn, !draft.trim() && styles.sendBtnDisabled]}
                  disabled={!draft.trim()}
                >
                  <Ionicons name="send" size={17} color={COLORS.white} />
                </Pressable>
              </View>
            </>
          ) : (
            <View style={styles.emptyChatState}>
              <Ionicons name="chatbubble-ellipses-outline" size={42} color={COLORS.inkLight} />
              <Text style={styles.emptyChatTitle}>Chọn một cuộc trò chuyện</Text>
              <Text style={styles.emptyChatDesc}>
                Trao đổi tin nóng, ảnh hiện trường và điều phối bài viết trực tiếp.
              </Text>
            </View>
          )}
        </KeyboardAvoidingView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: COLORS.bg,
  },
  listPane: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  listPaneSplit: {
    flex: 0,
    width: 300,
    borderRightWidth: 1,
    borderRightColor: COLORS.borderLight,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
    gap: 8,
  },
  listTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.ink,
  },
  listSubtitle: {
    fontSize: 12,
    color: COLORS.inkLight,
    marginTop: 1,
  },
  markReadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: COLORS.sageSoft,
  },
  markReadText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.sage,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 14,
    marginBottom: 10,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: COLORS.ink,
    paddingVertical: 0,
  },
  convListContent: {
    paddingHorizontal: 10,
    paddingBottom: 80,
  },
  convItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 10,
    borderRadius: 12,
    marginBottom: 4,
  },
  convItemSelected: {
    backgroundColor: COLORS.blueSoft,
  },
  convItemUnread: {
    backgroundColor: COLORS.surfaceSoft,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
  },
  convBody: {
    flex: 1,
    gap: 3,
  },
  convTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  convName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.ink,
  },
  convTime: {
    fontSize: 11,
    color: COLORS.inkLight,
  },
  convBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  convPreview: {
    flex: 1,
    fontSize: 12.5,
    color: COLORS.inkLight,
  },
  convPreviewUnread: {
    color: COLORS.ink,
    fontWeight: '600',
  },
  unreadPill: {
    minWidth: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
  },
  unreadPillText: {
    color: COLORS.white,
    fontSize: 10.5,
    fontWeight: '700',
  },
  chatPane: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  backBtn: {
    padding: 6,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceSoft,
  },
  chatProfileTrigger: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  chatAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatAvatarText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  chatHeaderInfo: {
    flex: 1,
  },
  chatName: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.ink,
  },
  chatSub: {
    fontSize: 11.5,
    color: COLORS.inkLight,
  },
  viewProfileChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  viewProfileChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.accent,
  },
  messagesScroll: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    gap: 10,
  },
  bubbleWrap: {
    flexDirection: 'row',
  },
  bubbleWrapMine: {
    justifyContent: 'flex-end',
  },
  bubbleWrapTheirs: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '78%',
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 9,
    gap: 4,
  },
  bubbleMine: {
    backgroundColor: COLORS.accent,
    borderBottomRightRadius: 4,
  },
  bubbleTheirs: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    fontSize: 14,
    color: COLORS.ink,
    lineHeight: 20,
  },
  bubbleTextMine: {
    color: COLORS.white,
  },
  bubbleTime: {
    fontSize: 10.5,
    color: COLORS.inkLight,
    alignSelf: 'flex-end',
  },
  bubbleTimeMine: {
    color: '#DBEAFE',
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    padding: 12,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  composerInput: {
    flex: 1,
    backgroundColor: COLORS.surfaceSoft,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingHorizontal: 13,
    paddingVertical: 9,
    maxHeight: 96,
    fontSize: 14,
    color: COLORS.ink,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.45,
  },
  emptyBox: {
    alignItems: 'center',
    padding: 28,
    gap: 8,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.inkMuted,
    textAlign: 'center',
  },
  emptyChatState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    gap: 8,
  },
  emptyChatTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.ink,
  },
  emptyChatDesc: {
    fontSize: 13,
    color: COLORS.inkMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
