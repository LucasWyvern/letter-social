import { useCallback, useEffect, useMemo, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ComposeModal from './src/components/ComposeModal';
import EditProfileModal from './src/components/EditProfileModal';
import Header from './src/components/Header';
import LetterDetailView from './src/components/LetterDetailView';
import LiveMapView from './src/components/LiveMapView';
import MessagesView from './src/components/MessagesView';
import NewsFeed from './src/components/NewsFeed';
import ProfileView from './src/components/ProfileView';
import RightPanel from './src/components/RightPanel';
import SidebarNav from './src/components/SidebarNav';
import {
  AUTHOR_PROFILES,
  CURRENT_USER,
  INITIAL_CONVERSATIONS,
  INITIAL_FOLLOWERS,
  INITIAL_FOLLOWING,
  INITIAL_LETTERS,
} from './src/data/mockLetters';
import { CATEGORIES, COLORS } from './src/theme/colors';
import { useResponsive } from './src/utils/responsive';

const TABS = [
  { key: 'feed', label: 'Bảng tin', icon: 'newspaper-outline', activeIcon: 'newspaper' },
  { key: 'map', label: 'Bản đồ', icon: 'map-outline', activeIcon: 'map' },
  { key: 'inbox', label: 'Nội bộ', icon: 'notifications-outline', activeIcon: 'notifications' },
  { key: 'messages', label: 'Tin nhắn', icon: 'chatbubbles-outline', activeIcon: 'chatbubbles' },
  { key: 'sent', label: 'Đã đăng', icon: 'flash-outline', activeIcon: 'flash' },
  { key: 'profile', label: 'Hồ sơ', icon: 'person-outline', activeIcon: 'person' },
];

const TAB_TITLES = {
  feed: 'Tin tức & Sự kiện mới nhất',
  inbox: 'Tin tức nội bộ tòa soạn',
  sent: 'Bản tin đã đăng',
};

export default function App() {
  const {
    isPhone,
    isTablet,
    isLaptop,
    isPC,
    isDesktop,
    feedColumns,
    containerPadding,
  } = useResponsive();

  const [user, setUser] = useState(CURRENT_USER);
  const [letters, setLetters] = useState(INITIAL_LETTERS);
  const [conversations, setConversations] = useState(INITIAL_CONVERSATIONS);
  const [selectedConversationId, setSelectedConversationId] = useState('c-1');
  const [followingHandles, setFollowingHandles] = useState(INITIAL_FOLLOWING);
  const [followerHandles] = useState(INITIAL_FOLLOWERS);
  const [activeTab, setActiveTab] = useState('feed');
  const [subViews, setSubViews] = useState([]);
  const [showFeed, setShowFeed] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [onlySaved, setOnlySaved] = useState(false);
  const [onlyFollowing, setOnlyFollowing] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [composeVisible, setComposeVisible] = useState(false);
  const [editingLetter, setEditingLetter] = useState(null);
  const [editProfileVisible, setEditProfileVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  console.log('Render App');

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = `Interstellar News - ${letters.length} tin tức & sự kiện`;
    }
  }, [letters.length]);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = setTimeout(() => setToastMessage(''), 2600);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const showToast = useCallback((message) => {
    setToastMessage(message);
  }, []);

  const allProfiles = useMemo(() => {
    const map = { ...AUTHOR_PROFILES, [user.handle]: user };
    letters.forEach((item) => {
      if (!map[item.handle]) {
        map[item.handle] = {
          name: item.author,
          handle: item.handle,
          role: 'Phóng viên Interstellar News',
          bio: '',
          location: item.recipient || '',
          avatarColor: COLORS.accent,
          followers: [],
          following: [],
        };
      }
    });
    return map;
  }, [letters, user]);

  const unreadInboxCount = useMemo(
    () => letters.filter((item) => item.box === 'inbox' && !item.isRead).length,
    [letters],
  );

  const unreadMessagesCount = useMemo(
    () => conversations.reduce((sum, item) => sum + item.unreadCount, 0),
    [conversations],
  );

  const currentSubView =
    subViews.length > 0 ? subViews[subViews.length - 1] : null;

  const detailLetter = useMemo(() => {
    if (!currentSubView || currentSubView.type !== 'article') return null;
    return letters.find((item) => item.id === currentSubView.letterId) || null;
  }, [letters, currentSubView]);

  const viewedAuthorProfile = useMemo(() => {
    if (!currentSubView || currentSubView.type !== 'author') return null;
    return (
      allProfiles[currentSubView.handle] || {
        name: currentSubView.handle,
        handle: currentSubView.handle,
        role: 'Thành viên Interstellar News',
        bio: '',
        location: '',
        avatarColor: COLORS.accent,
        followers: [],
        following: [],
      }
    );
  }, [allProfiles, currentSubView]);

  const latestBreakingPost = useMemo(() => {
    if (activeTab !== 'feed') return null;
    return (
      letters.find(
        (item) => item.visibility === 'public' && item.postType === 'breaking',
      ) || null
    );
  }, [letters, activeTab]);

  const filteredLetters = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matched = letters.filter((letter) => {
      const matchesTab =
        activeTab === 'feed'
          ? letter.visibility === 'public'
          : activeTab === 'inbox'
            ? letter.recipient === user.name || letter.box === 'inbox'
            : activeTab === 'sent'
              ? letter.handle === user.handle
              : true;

      if (!matchesTab) return false;

      if (selectedCategory !== 'Tất cả' && letter.category !== selectedCategory) {
        return false;
      }

      if (onlySaved && !letter.isSaved) return false;

      if (onlyFollowing && !followingHandles.includes(letter.handle)) {
        return false;
      }

      if (!query) return true;

      return (
        letter.title.toLowerCase().includes(query) ||
        letter.body.toLowerCase().includes(query) ||
        letter.author.toLowerCase().includes(query) ||
        letter.recipient.toLowerCase().includes(query)
      );
    });

    return [...matched].sort((a, b) => {
      if (sortBy === 'popular') return b.likes - a.likes;
      if (sortBy === 'discussed') return b.replies.length - a.replies.length;
      return b.order - a.order;
    });
  }, [
    letters,
    activeTab,
    selectedCategory,
    onlySaved,
    onlyFollowing,
    followingHandles,
    searchQuery,
    sortBy,
    user.name,
    user.handle,
  ]);

  const totalLikesInFeed = useMemo(
    () => filteredLetters.reduce((sum, item) => sum + item.likes, 0),
    [filteredLetters],
  );

  const hasActiveFilters =
    selectedCategory !== 'Tất cả' || onlySaved || onlyFollowing || Boolean(searchQuery);

  const handleResetFilters = useCallback(() => {
    setSelectedCategory('Tất cả');
    setOnlySaved(false);
    setOnlyFollowing(false);
    setSearchQuery('');
    setSortBy('newest');
  }, []);

  const handleSelectTab = useCallback(
    (tabKey) => {
      setSubViews([]);
      setActiveTab(tabKey);
      if (tabKey === 'messages' && isPhone) {
        setSelectedConversationId(null);
      }
      if (tabKey !== 'profile' && tabKey !== 'messages' && tabKey !== 'map') {
        setShowFeed(true);
      }
    },
    [isPhone],
  );

  const handleSelectConversation = useCallback((conversationId) => {
    setSelectedConversationId(conversationId);
    if (!conversationId) return;
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === conversationId ? { ...conv, unreadCount: 0 } : conv,
      ),
    );
  }, []);

  const handleSendMessage = useCallback(
    (conversationId, messageText) => {
      const now = new Date();
      const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes(),
      ).padStart(2, '0')}`;
      const newMsg = {
        id: `m-${Date.now()}`,
        senderHandle: user.handle,
        text: messageText,
        time: timeLabel,
      };
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === conversationId
            ? {
                ...conv,
                unreadCount: 0,
                messages: [...conv.messages, newMsg],
              }
            : conv,
        ),
      );
    },
    [user.handle],
  );

  const handleMarkAllMessagesRead = useCallback(() => {
    setConversations((prev) =>
      prev.map((conv) => ({ ...conv, unreadCount: 0 })),
    );
    showToast('Đã đánh dấu tất cả tin nhắn là đã đọc.');
  }, [showToast]);

  const handleMessageUser = useCallback(
    (targetUser) => {
      const existing = conversations.find(
        (conv) => conv.participantHandle === targetUser.handle,
      );
      let targetId = existing?.id;
      if (!existing) {
        targetId = `c-${Date.now()}`;
        const newConv = {
          id: targetId,
          participantName: targetUser.name,
          participantHandle: targetUser.handle,
          participantRole: targetUser.role || 'Phóng viên',
          avatarColor: targetUser.avatarColor || COLORS.accent,
          unreadCount: 0,
          messages: [],
        };
        setConversations((prev) => [newConv, ...prev]);
      } else {
        setConversations((prev) =>
          prev.map((conv) =>
            conv.id === existing.id ? { ...conv, unreadCount: 0 } : conv,
          ),
        );
      }
      setSubViews([]);
      setSelectedConversationId(targetId);
      setActiveTab('messages');
    },
    [conversations],
  );

  const handlePopSubView = useCallback(() => {
    setSubViews((prev) => prev.slice(0, -1));
  }, []);

  const handleOpenLetter = useCallback((letterOrId) => {
    const id = typeof letterOrId === 'string' ? letterOrId : letterOrId.id;
    setSubViews((prev) => [...prev, { type: 'article', letterId: id }]);
    setLetters((prev) =>
      prev.map((item) =>
        item.id === id && !item.isRead ? { ...item, isRead: true } : item,
      ),
    );
  }, []);

  const handleOpenProfile = useCallback(
    (handle) => {
      if (!handle) return;
      if (handle === user.handle) {
        setSubViews([]);
        setActiveTab('profile');
        return;
      }
      setSubViews((prev) => {
        const top = prev[prev.length - 1];
        if (top && top.type === 'author' && top.handle === handle) return prev;
        return [...prev, { type: 'author', handle }];
      });
    },
    [user.handle],
  );

  const handleOpenRandomLetter = useCallback(() => {
    const publicPosts = letters.filter((item) => item.visibility === 'public');
    const pool = publicPosts.length > 0 ? publicPosts : letters;
    if (pool.length === 0) {
      showToast('Hiện chưa có bản tin nào để mở.');
      return;
    }
    const randomItem = pool[Math.floor(Math.random() * pool.length)];
    handleOpenLetter(randomItem.id);
  }, [letters, handleOpenLetter, showToast]);

  const handleToggleLike = useCallback((letterId) => {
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
  }, []);

  const handleToggleSave = useCallback(
    (letterId) => {
      setLetters((prev) =>
        prev.map((item) => {
          if (item.id !== letterId) return item;
          showToast(
            item.isSaved ? 'Đã bỏ lưu bản tin.' : 'Đã lưu bản tin vào Hồ sơ.',
          );
          return { ...item, isSaved: !item.isSaved };
        }),
      );
    },
    [showToast],
  );

  const handleToggleFollow = useCallback(
    (authorHandle, authorName) => {
      setFollowingHandles((prev) => {
        const isCurrentlyFollowing = prev.includes(authorHandle);
        showToast(
          isCurrentlyFollowing
            ? `Đã bỏ theo dõi ${authorName}.`
            : `Đang theo dõi ${authorName}.`,
        );
        return isCurrentlyFollowing
          ? prev.filter((item) => item !== authorHandle)
          : [...prev, authorHandle];
      });
    },
    [showToast],
  );

  const handleShareLetter = useCallback(
    async (letter) => {
      const shareText = `[Interstellar News] "${letter.title}" — ${letter.author} (${letter.recipient})\n\n${letter.body}`;
      try {
        if (
          Platform.OS === 'web' &&
          typeof navigator !== 'undefined' &&
          navigator.clipboard
        ) {
          await navigator.clipboard.writeText(shareText);
          showToast('Đã sao chép bản tin để chia sẻ!');
        } else {
          await Share.share({
            title: letter.title,
            message: shareText,
          });
        }
      } catch {
        showToast('Không thể chia sẻ lúc này, bạn thử lại sau nhé.');
      }
    },
    [showToast],
  );

  const handleToggleRead = useCallback((letterId) => {
    setLetters((prev) =>
      prev.map((item) =>
        item.id === letterId ? { ...item, isRead: !item.isRead } : item,
      ),
    );
  }, []);

  const handleMarkAllRead = useCallback(() => {
    setLetters((prev) =>
      prev.map((item) =>
        item.box === 'inbox' ? { ...item, isRead: true } : item,
      ),
    );
    showToast('Đã đánh dấu tất cả tin nội bộ là đã đọc.');
  }, [showToast]);

  const handleAddReply = useCallback(
    (letterId, replyBody) => {
      const newReply = {
        id: `r-${Date.now()}`,
        author: user.name,
        authorHandle: user.handle,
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
      showToast('Đã đăng bình luận mới.');
    },
    [user.name, user.handle, showToast],
  );

  const handleDeleteReply = useCallback(
    (letterId, replyId) => {
      setLetters((prev) =>
        prev.map((item) =>
          item.id === letterId
            ? {
                ...item,
                replies: item.replies.filter((reply) => reply.id !== replyId),
              }
            : item,
        ),
      );
      showToast('Đã xóa bình luận.');
    },
    [showToast],
  );

  const handleStartCompose = useCallback(() => {
    setEditingLetter(null);
    setComposeVisible(true);
  }, []);

  const handleStartEdit = useCallback((letter) => {
    setEditingLetter(letter);
    setComposeVisible(true);
  }, []);

  const handleDeleteLetter = useCallback(
    (letterId) => {
      setLetters((prev) => prev.filter((item) => item.id !== letterId));
      setSubViews((prev) =>
        prev.filter(
          (view) => !(view.type === 'article' && view.letterId === letterId),
        ),
      );
      showToast('Đã xóa bản tin.');
    },
    [showToast],
  );

  const handleSaveLetter = useCallback(
    ({
      id,
      postType,
      recipient,
      eventTime,
      locationMeta,
      category,
      visibility,
      title,
      body,
    }) => {
      if (id) {
        setLetters((prev) =>
          prev.map((item) =>
            item.id === id
              ? {
                  ...item,
                  postType,
                  recipient,
                  eventTime,
                  locationMeta,
                  category,
                  visibility,
                  title,
                  body,
                }
              : item,
          ),
        );
        setEditingLetter(null);
        showToast('Đã cập nhật bản tin.');
        return;
      }

      setLetters((prev) => {
        const maxOrder = prev.reduce((max, item) => Math.max(max, item.order || 0), 0);
        const newPost = {
          id: `n-${Date.now()}`,
          author: user.name,
          handle: user.handle,
          recipient,
          eventTime,
          locationMeta,
          postType,
          title,
          body,
          category,
          visibility,
          box: 'sent',
          createdAt: 'Vừa xong',
          order: maxOrder + 1,
          likes: 0,
          isLiked: false,
          isSaved: false,
          isRead: true,
          replies: [],
        };
        return [newPost, ...prev];
      });
      handleResetFilters();
      setSubViews([]);
      setShowFeed(true);
      setActiveTab(visibility === 'public' ? 'feed' : 'sent');
      showToast('Đã phát bản tin mới kèm vị trí lên Interstellar News!');
    },
    [user.name, user.handle, handleResetFilters, showToast],
  );

  const handleUpdateProfile = useCallback(
    (updatedProfile) => {
      const prevName = user.name;
      const prevHandle = user.handle;
      setUser(updatedProfile);
      setLetters((prev) =>
        prev.map((item) => {
          const isOwnPost = item.handle === prevHandle;
          const isAddressedToUser = item.recipient === prevName;
          const updatedReplies = item.replies.map((reply) =>
            reply.author === prevName || reply.authorHandle === prevHandle
              ? {
                  ...reply,
                  author: updatedProfile.name,
                  authorHandle: updatedProfile.handle,
                }
              : reply,
          );
          return {
            ...item,
            author: isOwnPost ? updatedProfile.name : item.author,
            handle: isOwnPost ? updatedProfile.handle : item.handle,
            recipient: isAddressedToUser ? updatedProfile.name : item.recipient,
            replies: updatedReplies,
          };
        }),
      );
      showToast('Đã cập nhật hồ sơ cá nhân!');
    },
    [user.name, user.handle, showToast],
  );

  const shellMaxWidth = isPC ? 1480 : isLaptop ? 1260 : isTablet ? 960 : 600;
  const isSubViewOpen = Boolean(currentSubView);
  const showMainFeedLayer =
    activeTab !== 'profile' &&
    activeTab !== 'messages' &&
    activeTab !== 'map' &&
    !isSubViewOpen;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <StatusBar style="dark" />
        <View style={[styles.viewportShell, { maxWidth: shellMaxWidth }]}>
          {isDesktop ? (
            <SidebarNav
              tabs={TABS}
              activeTab={activeTab}
              unreadCount={unreadInboxCount}
              unreadMessagesCount={unreadMessagesCount}
              user={user}
              isPC={isPC}
              onSelectTab={handleSelectTab}
              onOpenCompose={handleStartCompose}
            />
          ) : null}

          <View style={styles.mainColumn}>
            <Header
              totalPosts={letters.length}
              unreadCount={unreadInboxCount}
              isDesktop={isDesktop}
              isPhone={isPhone}
              onOpenInbox={() => handleSelectTab('inbox')}
              onOpenRandom={handleOpenRandomLetter}
              onOpenCompose={handleStartCompose}
            />

            {toastMessage ? (
              <View style={styles.toastBanner}>
                <Ionicons name="checkmark-circle" size={16} color={COLORS.white} />
                <Text style={styles.toastText}>{toastMessage}</Text>
              </View>
            ) : null}

            <View style={styles.workspaceBody}>
              <View style={styles.centerColumn}>
                <View
                  style={[
                    styles.feedLayer,
                    !showMainFeedLayer && styles.hiddenLayer,
                  ]}
                >
                  <View
                    style={[
                      styles.controlsArea,
                      { paddingHorizontal: containerPadding },
                    ]}
                  >
                    <View style={styles.searchBar}>
                      <Ionicons
                        name="search-outline"
                        size={18}
                        color={COLORS.inkLight}
                      />
                      <TextInput
                        style={styles.searchInput}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        placeholder="Tìm tin tức, sự kiện, khu vực hoặc phóng viên..."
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

                    <View style={styles.quickActionBar}>
                      <View style={styles.quickActionsLeft}>
                        <Pressable
                          onPress={() => setShowFeed((prev) => !prev)}
                          style={[styles.toolBtn, !showFeed && styles.toolBtnActive]}
                        >
                          <Ionicons
                            name={showFeed ? 'eye-off-outline' : 'eye-outline'}
                            size={14}
                            color={!showFeed ? COLORS.white : COLORS.ink}
                          />
                          <Text
                            style={[
                              styles.toolBtnText,
                              !showFeed && styles.toolBtnTextActive,
                            ]}
                          >
                            {showFeed ? 'Ẩn bảng tin' : 'Hiện bảng tin'}
                          </Text>
                        </Pressable>

                        <Pressable
                          onPress={() => setOnlyFollowing((prev) => !prev)}
                          style={[styles.toolBtn, onlyFollowing && styles.toolBtnBlue]}
                        >
                          <Ionicons
                            name="people-outline"
                            size={14}
                            color={onlyFollowing ? COLORS.white : COLORS.inkMuted}
                          />
                          <Text
                            style={[
                              styles.toolBtnText,
                              onlyFollowing && styles.toolBtnTextActive,
                            ]}
                          >
                            Đang theo dõi
                          </Text>
                        </Pressable>

                        <Pressable
                          onPress={() => setOnlySaved((prev) => !prev)}
                          style={[styles.toolBtn, onlySaved && styles.toolBtnGold]}
                        >
                          <Ionicons
                            name={onlySaved ? 'bookmark' : 'bookmark-outline'}
                            size={14}
                            color={onlySaved ? COLORS.white : COLORS.inkMuted}
                          />
                          <Text
                            style={[
                              styles.toolBtnText,
                              onlySaved && styles.toolBtnTextActive,
                            ]}
                          >
                            Đã lưu
                          </Text>
                        </Pressable>

                        {hasActiveFilters ? (
                          <Pressable
                            onPress={handleResetFilters}
                            style={styles.resetFilterBtn}
                          >
                            <Ionicons
                              name="refresh-outline"
                              size={14}
                              color={COLORS.live}
                            />
                            <Text style={styles.resetFilterText}>Xóa lọc</Text>
                          </Pressable>
                        ) : null}
                      </View>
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

                  <View style={styles.contentArea}>
                    {showFeed ? (
                      <NewsFeed
                        title={TAB_TITLES[activeTab]}
                        letters={filteredLetters}
                        breakingPost={latestBreakingPost}
                        totalLikes={totalLikesInFeed}
                        numColumns={feedColumns}
                        horizontalPadding={containerPadding}
                        currentUserHandle={user.handle}
                        followingHandles={followingHandles}
                        sortBy={sortBy}
                        onChangeSort={setSortBy}
                        onSelectLetter={handleOpenLetter}
                        onOpenProfile={handleOpenProfile}
                        onToggleLike={handleToggleLike}
                        onToggleSave={handleToggleSave}
                        onToggleFollow={handleToggleFollow}
                        onShareLetter={handleShareLetter}
                        onEditLetter={handleStartEdit}
                        onDeleteLetter={handleDeleteLetter}
                        onToggleRead={handleToggleRead}
                        onMarkAllRead={handleMarkAllRead}
                        showMarkAllRead={
                          activeTab === 'inbox' && unreadInboxCount > 0
                        }
                        onResetFilters={handleResetFilters}
                        onOpenCompose={handleStartCompose}
                      />
                    ) : (
                      <View style={styles.hiddenFeedBox}>
                        <Ionicons
                          name="eye-off-outline"
                          size={40}
                          color={COLORS.inkLight}
                        />
                        <Text style={styles.hiddenFeedTitle}>
                          Bảng tin đang được ẩn
                        </Text>
                        <Text style={styles.hiddenFeedDesc}>
                          Component NewsFeed đã unmount khỏi cây giao diện (xem
                          Console để quan sát effect cleanup).
                        </Text>
                        <Pressable
                          onPress={() => setShowFeed(true)}
                          style={styles.showFeedBtn}
                        >
                          <Ionicons
                            name="eye-outline"
                            size={16}
                            color={COLORS.white}
                          />
                          <Text style={styles.showFeedBtnText}>Hiện bảng tin</Text>
                        </Pressable>
                      </View>
                    )}
                  </View>
                </View>

                {currentSubView?.type === 'article' && detailLetter ? (
                  <LetterDetailView
                    letter={detailLetter}
                    currentUserName={user.name}
                    currentUserHandle={user.handle}
                    isFollowing={followingHandles.includes(detailLetter.handle)}
                    onBack={handlePopSubView}
                    onOpenProfile={handleOpenProfile}
                    onToggleLike={handleToggleLike}
                    onToggleSave={handleToggleSave}
                    onToggleFollow={handleToggleFollow}
                    onShare={handleShareLetter}
                    onEdit={handleStartEdit}
                    onDelete={handleDeleteLetter}
                    onAddReply={handleAddReply}
                    onDeleteReply={handleDeleteReply}
                  />
                ) : null}

                {currentSubView?.type === 'author' && viewedAuthorProfile ? (
                  <ProfileView
                    profileUser={viewedAuthorProfile}
                    currentUser={user}
                    isOwnProfile={false}
                    isFollowingProfile={followingHandles.includes(
                      viewedAuthorProfile.handle,
                    )}
                    letters={letters}
                    followingHandles={followingHandles}
                    followerHandles={followerHandles}
                    allProfiles={allProfiles}
                    numColumns={feedColumns}
                    horizontalPadding={containerPadding}
                    onBack={handlePopSubView}
                    onSelectLetter={handleOpenLetter}
                    onOpenProfile={handleOpenProfile}
                    onToggleLike={handleToggleLike}
                    onToggleSave={handleToggleSave}
                    onToggleFollow={handleToggleFollow}
                    onShareLetter={handleShareLetter}
                    onEditLetter={handleStartEdit}
                    onDeleteLetter={handleDeleteLetter}
                    onEditProfile={() => setEditProfileVisible(true)}
                    onMessageUser={handleMessageUser}
                  />
                ) : null}

                {!isSubViewOpen && activeTab === 'map' ? (
                  <LiveMapView
                    letters={letters}
                    onSelectLetter={handleOpenLetter}
                    onOpenCompose={handleStartCompose}
                  />
                ) : null}

                {!isSubViewOpen && activeTab === 'messages' ? (
                  <MessagesView
                    conversations={conversations}
                    selectedConversationId={selectedConversationId}
                    currentUserHandle={user.handle}
                    onSelectConversation={handleSelectConversation}
                    onSendMessage={handleSendMessage}
                    onOpenProfile={handleOpenProfile}
                    onMarkAllMessagesRead={handleMarkAllMessagesRead}
                  />
                ) : null}

                {!isSubViewOpen && activeTab === 'profile' ? (
                  <ProfileView
                    profileUser={user}
                    currentUser={user}
                    isOwnProfile
                    isFollowingProfile={false}
                    letters={letters}
                    followingHandles={followingHandles}
                    followerHandles={followerHandles}
                    allProfiles={allProfiles}
                    numColumns={feedColumns}
                    horizontalPadding={containerPadding}
                    onSelectLetter={handleOpenLetter}
                    onOpenProfile={handleOpenProfile}
                    onToggleLike={handleToggleLike}
                    onToggleSave={handleToggleSave}
                    onToggleFollow={handleToggleFollow}
                    onShareLetter={handleShareLetter}
                    onEditLetter={handleStartEdit}
                    onDeleteLetter={handleDeleteLetter}
                    onEditProfile={() => setEditProfileVisible(true)}
                  />
                ) : null}
              </View>

              {isPC ? (
                <RightPanel
                  letters={letters}
                  selectedCategory={selectedCategory}
                  onSelectCategory={(cat) => {
                    setSubViews([]);
                    setSelectedCategory(cat);
                    setActiveTab('feed');
                    setShowFeed(true);
                  }}
                  onSelectLetter={handleOpenLetter}
                />
              ) : null}
            </View>

            {!isDesktop && showMainFeedLayer ? (
              <Pressable
                onPress={handleStartCompose}
                style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
                accessibilityLabel="Đăng tin mới"
              >
                <Ionicons name="add" size={24} color={COLORS.white} />
              </Pressable>
            ) : null}

            {!isDesktop ? (
              <View style={styles.bottomNav}>
                {TABS.map((tab) => {
                  const isActive = !isSubViewOpen && activeTab === tab.key;
                  const badgeCount =
                    tab.key === 'inbox'
                      ? unreadInboxCount
                      : tab.key === 'messages'
                        ? unreadMessagesCount
                        : 0;
                  return (
                    <Pressable
                      key={tab.key}
                      onPress={() => handleSelectTab(tab.key)}
                      style={styles.navItem}
                    >
                      <View style={styles.navIconWrap}>
                        <Ionicons
                          name={isActive ? tab.activeIcon : tab.icon}
                          size={20}
                          color={isActive ? COLORS.accent : COLORS.inkMuted}
                        />
                        {badgeCount > 0 ? (
                          <View style={styles.navBadge}>
                            <Text style={styles.navBadgeText}>{badgeCount}</Text>
                          </View>
                        ) : null}
                      </View>
                      <Text
                        style={[
                          styles.navLabel,
                          isActive && styles.navLabelActive,
                        ]}
                      >
                        {tab.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : null}
          </View>
        </View>

        <ComposeModal
          visible={composeVisible}
          editingLetter={editingLetter}
          onClose={() => {
            setComposeVisible(false);
            setEditingLetter(null);
          }}
          onSubmit={handleSaveLetter}
        />

        <EditProfileModal
          visible={editProfileVisible}
          user={user}
          onClose={() => setEditProfileVisible(false)}
          onSave={handleUpdateProfile}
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
  viewportShell: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    backgroundColor: COLORS.bg,
  },
  mainColumn: {
    flex: 1,
    minWidth: 0,
    backgroundColor: COLORS.bg,
  },
  workspaceBody: {
    flex: 1,
    flexDirection: 'row',
  },
  centerColumn: {
    flex: 1,
    minWidth: 0,
  },
  feedLayer: {
    flex: 1,
  },
  hiddenLayer: {
    display: 'none',
  },
  toastBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: COLORS.cosmic,
  },
  toastText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '600',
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
  categoryScroll: {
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
  hiddenFeedDesc: {
    fontSize: 13,
    color: COLORS.inkMuted,
    textAlign: 'center',
    lineHeight: 20,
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
    borderTopColor: COLORS.borderLight,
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
  navIconWrap: {
    position: 'relative',
  },
  navBadge: {
    position: 'absolute',
    top: -4,
    right: -8,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.live,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  navBadgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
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
