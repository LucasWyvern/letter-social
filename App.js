import { useMemo, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ComposeModal from './src/components/ComposeModal';
import LetterCard from './src/components/LetterCard';
import LetterDetailModal from './src/components/LetterDetailModal';
import ProfileView from './src/components/ProfileView';
import { CURRENT_USER, INITIAL_LETTERS } from './src/data/mockLetters';
import { CATEGORIES, COLORS } from './src/theme/colors';

const TABS = [
  { key: 'feed', label: 'Bảng tin', icon: 'newspaper-outline', activeIcon: 'newspaper' },
  { key: 'inbox', label: 'Hộp thư', icon: 'mail-outline', activeIcon: 'mail' },
  { key: 'sent', label: 'Đã gửi', icon: 'paper-plane-outline', activeIcon: 'paper-plane' },
  { key: 'profile', label: 'Hồ sơ', icon: 'person-outline', activeIcon: 'person' },
];

export default function App() {
  const [letters, setLetters] = useState(INITIAL_LETTERS);
  const [activeTab, setActiveTab] = useState('feed');
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLetterId, setSelectedLetterId] = useState(null);
  const [composeVisible, setComposeVisible] = useState(false);

  const selectedLetter = useMemo(
    () => letters.find((item) => item.id === selectedLetterId) || null,
    [letters, selectedLetterId],
  );

  const filteredLetters = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return letters.filter((letter) => {
      const matchesTab =
        activeTab === 'feed'
          ? letter.visibility === 'public'
          : activeTab === 'inbox'
            ? letter.recipient === CURRENT_USER.name || letter.box === 'inbox'
            : activeTab === 'sent'
              ? letter.author === CURRENT_USER.name
              : true;

      if (!matchesTab) return false;

      const matchesCategory =
        selectedCategory === 'Tất cả' || letter.category === selectedCategory;

      if (!matchesCategory) return false;

      if (!query) return true;

      return (
        letter.title.toLowerCase().includes(query) ||
        letter.body.toLowerCase().includes(query) ||
        letter.author.toLowerCase().includes(query) ||
        letter.recipient.toLowerCase().includes(query)
      );
    });
  }, [letters, activeTab, selectedCategory, searchQuery]);

  const handleToggleLike = (letterId) => {
    setLetters((prev) =>
      prev.map((item) =>
        item.id === letterId
          ? {
              ...item,
              isLiked: !item.isLiked,
              likes: item.isLiked ? item.likes - 1 : item.likes + 1,
            }
          : item,
      ),
    );
  };

  const handleToggleSave = (letterId) => {
    setLetters((prev) =>
      prev.map((item) =>
        item.id === letterId ? { ...item, isSaved: !item.isSaved } : item,
      ),
    );
  };

  const handleAddReply = (letterId, replyBody) => {
    const newReply = {
      id: `r-${Date.now()}`,
      author: CURRENT_USER.name,
      body: replyBody,
      createdAt: 'Vừa xong',
    };

    setLetters((prev) =>
      prev.map((item) =>
        item.id === letterId
          ? { ...item, replies: [...item.replies, newReply] }
          : item,
      ),
    );
  };

  const handleCreateLetter = ({ recipient, category, visibility, title, body }) => {
    const newLetter = {
      id: `l-${Date.now()}`,
      author: CURRENT_USER.name,
      handle: CURRENT_USER.handle,
      recipient,
      title,
      body,
      category,
      visibility,
      box: 'sent',
      createdAt: 'Vừa xong',
      likes: 0,
      isLiked: false,
      isSaved: false,
      replies: [],
    };

    setLetters((prev) => [newLetter, ...prev]);
    setSelectedCategory('Tất cả');
    setSearchQuery('');
    setActiveTab(visibility === 'public' ? 'feed' : 'sent');
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <StatusBar style="dark" />
        <View style={styles.shell}>
          <View style={styles.topHeader}>
            <View>
              <Text style={styles.brandTitle}>LetterSocial</Text>
              <Text style={styles.brandSubtitle}>
                Mạng xã hội thư tay & sẻ chia
              </Text>
            </View>
            <Pressable
              onPress={() => setComposeVisible(true)}
              style={styles.headerComposeBtn}
            >
              <Ionicons name="create-outline" size={18} color={COLORS.white} />
              <Text style={styles.headerComposeText}>Viết thư</Text>
            </Pressable>
          </View>

          {activeTab !== 'profile' && (
            <View style={styles.controlsArea}>
              <View style={styles.searchBar}>
                <Ionicons name="search-outline" size={18} color={COLORS.inkLight} />
                <TextInput
                  style={styles.searchInput}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Tìm tiêu đề, nội dung, tác giả..."
                  placeholderTextColor={COLORS.inkLight}
                />
                {searchQuery ? (
                  <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
                    <Ionicons
                      name="close-circle"
                      size={18}
                      color={COLORS.inkLight}
                    />
                  </Pressable>
                ) : null}
              </View>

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
                      onPress={() => setSelectedCategory(category)}
                      style={[
                        styles.categoryChip,
                        isActive && styles.categoryChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.categoryText,
                          isActive && styles.categoryTextActive,
                        ]}
                      >
                        {category}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          )}

          <View style={styles.contentArea}>
            {activeTab === 'profile' ? (
              <ProfileView
                user={CURRENT_USER}
                letters={letters}
                onSelectLetter={(item) => setSelectedLetterId(item.id)}
                onToggleLike={handleToggleLike}
                onToggleSave={handleToggleSave}
              />
            ) : (
              <FlatList
                data={filteredLetters}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => (
                  <LetterCard
                    letter={item}
                    onPress={() => setSelectedLetterId(item.id)}
                    onToggleLike={handleToggleLike}
                    onToggleSave={handleToggleSave}
                  />
                )}
                ListEmptyComponent={
                  <View style={styles.emptyState}>
                    <Ionicons
                      name="mail-unread-outline"
                      size={40}
                      color={COLORS.inkLight}
                    />
                    <Text style={styles.emptyTitle}>Chưa có bức thư nào</Text>
                    <Text style={styles.emptyDesc}>
                      Thử đổi bộ lọc hoặc nhấn "Viết thư" để gửi lá thư đầu tiên.
                    </Text>
                  </View>
                }
              />
            )}
          </View>

          {activeTab !== 'profile' && (
            <Pressable
              onPress={() => setComposeVisible(true)}
              style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
            >
              <Ionicons name="add" size={24} color={COLORS.white} />
            </Pressable>
          )}

          <View style={styles.bottomNav}>
            {TABS.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <Pressable
                  key={tab.key}
                  onPress={() => setActiveTab(tab.key)}
                  style={styles.navItem}
                >
                  <Ionicons
                    name={isActive ? tab.activeIcon : tab.icon}
                    size={21}
                    color={isActive ? COLORS.accent : COLORS.inkMuted}
                  />
                  <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <LetterDetailModal
          letter={selectedLetter}
          visible={Boolean(selectedLetter)}
          onClose={() => setSelectedLetterId(null)}
          onToggleLike={handleToggleLike}
          onToggleSave={handleToggleSave}
          onAddReply={handleAddReply}
        />

        <ComposeModal
          visible={composeVisible}
          onClose={() => setComposeVisible(false)}
          onSubmit={handleCreateLetter}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  shell: {
    flex: 1,
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    backgroundColor: COLORS.bg,
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.ink,
    letterSpacing: -0.4,
  },
  brandSubtitle: {
    fontSize: 12,
    color: COLORS.inkMuted,
    marginTop: 2,
  },
  headerComposeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  headerComposeText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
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
    marginHorizontal: 16,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.ink,
    paddingVertical: 0,
  },
  categoryScroll: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 6,
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryChipActive: {
    backgroundColor: COLORS.ink,
    borderColor: COLORS.ink,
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
  listContent: {
    padding: 16,
    paddingBottom: 92,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 36,
    marginTop: 24,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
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
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 78,
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.ink,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  fabPressed: {
    transform: [{ scale: 0.95 }],
  },
  bottomNav: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
    paddingVertical: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 4,
  },
  navLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  navLabelActive: {
    color: COLORS.accent,
    fontWeight: '700',
  },
});
