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
import { Route, Routes, Link, useLocation, useNavigate } from 'react-router-dom';
import AuthView from './src/components/AuthView';
import ComposeModal from './src/components/ComposeModal';
import EditProfileModal from './src/components/EditProfileModal';
import Footer from './src/components/Footer';
import Header from './src/components/Header';
import LetterDetailView from './src/components/LetterDetailView';
import MessagesView from './src/components/MessagesView';
import Navigation from './src/components/Navigation';
import ProfileView from './src/components/ProfileView';
import SidebarNav from './src/components/SidebarNav';
import AboutPage from './src/pages/AboutPage';
import CreatePostPage from './src/pages/CreatePostPage';
import HomePage from './src/pages/HomePage';
import MapPage from './src/pages/MapPage';
import ProfilePage from './src/pages/ProfilePage';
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
import {
  getAllDatabaseUsers,
  getCurrentSessionUser,
  logoutUserSession,
  updateUserProfileInDb,
} from './src/utils/userDatabase';

const TABS = [
  { key: 'feed', label: 'Bảng tin', icon: 'newspaper-outline', activeIcon: 'newspaper' },
  { key: 'map', label: 'Bản đồ', icon: 'map-outline', activeIcon: 'map' },
  { key: 'messages', label: 'Tin nhắn', icon: 'chatbubbles-outline', activeIcon: 'chatbubbles' },
  { key: 'sent', label: 'Đã đăng', icon: 'flash-outline', activeIcon: 'flash' },
  { key: 'profile', label: 'Hồ sơ', icon: 'person-outline', activeIcon: 'person' },
];

const TAB_TITLES = {
  feed: 'Dòng thời gian trực tiếp',
  sent: 'Bài viết đã đăng',
};

const ROUTE_BY_TAB = {
  feed: '/',
  create: '/create',
  map: '/map',
  messages: '/messages',
  sent: '/sent',
  profile: '/profile',
  about: '/about',
};

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    isPhone,
    isTablet,
    isLaptop,
    isPC,
    isDesktop,
    feedColumns,
    containerPadding,
  } = useResponsive();

  const [authUser, setAuthUser] = useState(() => getCurrentSessionUser());
  const user = authUser || CURRENT_USER;
  const [letters, setLetters] = useState(INITIAL_LETTERS);
  const [conversations, setConversations] = useState(INITIAL_CONVERSATIONS);
  const [selectedConversationId, setSelectedConversationId] = useState(null);
  const [followingHandles, setFollowingHandles] = useState(INITIAL_FOLLOWING);
  const [followerHandles] = useState(INITIAL_FOLLOWERS);
  const [subViews, setSubViews] = useState([]);
  const [showFeed, setShowFeed] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [likedOnly, setLikedOnly] = useState(false);
  const [onlySaved, setOnlySaved] = useState(false);
  const [onlyFollowing, setOnlyFollowing] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [composeVisible, setComposeVisible] = useState(false);
  const [editingLetter, setEditingLetter] = useState(null);
  const [editProfileVisible, setEditProfileVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const activeTab = useMemo(() => {
    const p = location.pathname;
    if (p === '/') return 'feed';
    if (p === '/create') return 'create';
    if (p === '/map') return 'map';
    if (p === '/messages') return 'messages';
    if (p === '/sent') return 'sent';
    if (p === '/profile') return 'profile';
    if (p === '/about') return 'about';
    return 'notfound';
  }, [location.pathname]);

  useEffect(() => {
    setSubViews([]);
  }, [location.pathname]);

  console.log('Render App');

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = `Interstellar - ${letters.length} bài đăng`;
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
    const map = { ...AUTHOR_PROFILES };
    getAllDatabaseUsers().forEach((dbUser) => {
      map[dbUser.handle] = dbUser;
    });
    map[user.handle] = user;
    letters.forEach((item) => {
      if (!map[item.handle]) {
        map[item.handle] = {
          name: item.author,
          handle: item.handle,
          role: 'Thành viên Interstellar',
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

  const tabScopedLetters = useMemo(() => {
    return letters.filter((letter) =>
      activeTab === 'feed'
        ? letter.visibility === 'public'
        : activeTab === 'sent'
          ? letter.handle === user.handle
          : true,
    );
  }, [letters, activeTab, user.handle]);

  const filteredLetters = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matched = tabScopedLetters.filter((letter) => {
      if (selectedCategory !== 'Tất cả' && letter.category !== selectedCategory) {
        return false;
      }

      if (likedOnly && !letter.isLiked) return false;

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
    tabScopedLetters,
    selectedCategory,
    likedOnly,
    onlySaved,
    onlyFollowing,
    followingHandles,
    searchQuery,
    sortBy,
  ]);

  const totalLikesInFeed = useMemo(
    () => filteredLetters.reduce((sum, item) => sum + item.likes, 0),
    [filteredLetters],
  );

  const hasActiveFilters =
    selectedCategory !== 'Tất cả' ||
    likedOnly ||
    onlySaved ||
    onlyFollowing ||
    Boolean(searchQuery);

  const handleResetFilters = useCallback(() => {
    setSelectedCategory('Tất cả');
    setLikedOnly(false);
    setOnlySaved(false);
    setOnlyFollowing(false);
    setSearchQuery('');
    setSortBy('newest');
  }, []);

  const handleSelectTab = useCallback(
    (tabKey) => {
      setSubViews([]);
      navigate(ROUTE_BY_TAB[tabKey] || '/');
      if (tabKey !== 'profile' && tabKey !== 'messages' && tabKey !== 'map') {
        setShowFeed(true);
      }
    },
    [navigate],
  );

  const handleAuthenticated = useCallback(
    (loggedInUser) => {
      setAuthUser(loggedInUser);
      setSubViews([]);
      navigate('/');
      setShowFeed(true);
      showToast(`Chào mừng ${loggedInUser.name} đã đăng nhập!`);
    },
    [navigate, showToast],
  );

  const handleLogout = useCallback(() => {
    logoutUserSession();
    setAuthUser(null);
    setSubViews([]);
    setShowForm(false);
    navigate('/');
    setSelectedConversationId(null);
  }, [navigate]);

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
          participantRole: targetUser.role || 'Thành viên Interstellar',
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
      navigate('/messages');
    },
    [conversations, navigate],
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
        navigate('/profile');
        return;
      }
      setSubViews((prev) => {
        const top = prev[prev.length - 1];
        if (top && top.type === 'author' && top.handle === handle) return prev;
        return [...prev, { type: 'author', handle }];
      });
    },
    [navigate, user.handle],
  );

  const handleOpenInlineCreate = useCallback(() => {
    setShowForm(true);
  }, []);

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
      const shareText = `[Interstellar] "${letter.title}" — ${letter.author} (${letter.recipient})\n\n${letter.body}`;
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
      setSelectedLocation(null);
      setShowFeed(true);
      navigate(visibility === 'public' ? '/' : '/sent');
      showToast('Đã đăng bài mới lên Interstellar!');
    },
    [user.name, user.handle, handleResetFilters, navigate, showToast],
  );

  const handleUpdateProfile = useCallback(
    (updatedProfile) => {
      const prevName = user.name;
      const prevHandle = user.handle;
      const persisted = authUser?.email
        ? updateUserProfileInDb(authUser.email, updatedProfile) || {
            ...authUser,
            ...updatedProfile,
          }
        : updatedProfile;

      setAuthUser(persisted);
      setLetters((prev) =>
        prev.map((item) => {
          const isOwnPost = item.handle === prevHandle;
          const isAddressedToUser = item.recipient === prevName;
          const updatedReplies = item.replies.map((reply) =>
            reply.author === prevName || reply.authorHandle === prevHandle
              ? {
                  ...reply,
                  author: persisted.name,
                  authorHandle: persisted.handle,
                }
              : reply,
          );
          return {
            ...item,
            author: isOwnPost ? persisted.name : item.author,
            handle: isOwnPost ? persisted.handle : item.handle,
            recipient: isAddressedToUser ? persisted.name : item.recipient,
            replies: updatedReplies,
          };
        }),
      );
      showToast('Đã cập nhật & lưu hồ sơ vào cơ sở dữ liệu!');
    },
    [authUser, user.name, user.handle, showToast],
  );

  if (!authUser) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.authSafeArea} edges={['top', 'bottom']}>
          <StatusBar style="light" />
          <AuthView onAuthenticated={handleAuthenticated} />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  const shellMaxWidth = isPC ? 1400 : isLaptop ? 1200 : isTablet ? 960 : 600;
  const isSubViewOpen = Boolean(currentSubView);

  const renderHomeFeed = (feedTitle) => (
    <HomePage
      title={feedTitle}
      searchQuery={searchQuery}
      onChangeSearchQuery={setSearchQuery}
      showForm={showForm}
      onToggleForm={() => setShowForm((v) => !v)}
      showFeed={showFeed}
      onToggleFeed={() => setShowFeed((prev) => !prev)}
      likedOnly={likedOnly}
      onToggleLikedOnly={() => setLikedOnly((prev) => !prev)}
      onlyFollowing={onlyFollowing}
      onToggleOnlyFollowing={() => setOnlyFollowing((prev) => !prev)}
      onlySaved={onlySaved}
      onToggleOnlySaved={() => setOnlySaved((prev) => !prev)}
      hasActiveFilters={hasActiveFilters}
      onResetFilters={handleResetFilters}
      selectedCategory={selectedCategory}
      onSelectCategory={setSelectedCategory}
      filteredLetters={filteredLetters}
      tabScopedLetters={tabScopedLetters}
      latestBreakingPost={latestBreakingPost}
      totalLikesInFeed={totalLikesInFeed}
      feedColumns={feedColumns}
      containerPadding={containerPadding}
      userHandle={user.handle}
      followingHandles={followingHandles}
      sortBy={sortBy}
      onChangeSort={setSortBy}
      showMarkAllRead={false}
      onSelectLetter={handleOpenLetter}
      onOpenProfile={handleOpenProfile}
      onToggleLike={handleToggleLike}
      onToggleSave={handleToggleSave}
      onToggleFollow={handleToggleFollow}
      onShareLetter={handleShareLetter}
      onEditLetter={handleStartEdit}
      onDeleteLetter={handleDeleteLetter}
      onToggleRead={handleToggleRead}
      onSaveLetter={handleSaveLetter}
      onOpenCompose={handleOpenInlineCreate}
      initialLocation={selectedLocation}
    />
  );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <StatusBar style="dark" />
        <View style={[styles.viewportShell, { maxWidth: shellMaxWidth }]}>
          {isDesktop ? (
            <SidebarNav
              tabs={TABS}
              activeTab={activeTab}
              unreadMessagesCount={unreadMessagesCount}
              user={user}
              isPC={isPC}
              onSelectTab={handleSelectTab}
            />
          ) : null}

          <View style={styles.mainColumn}>
            <Header
              isDesktop={isDesktop}
              isPhone={isPhone}
              onOpenCompose={() => navigate('/create')}
              onLogout={handleLogout}
            />

            <Navigation />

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
                    isSubViewOpen && styles.hiddenLayer,
                  ]}
                >
                  <Routes>
                    <Route path="/" element={renderHomeFeed(TAB_TITLES.feed)} />
                    <Route
                      path="/create"
                      element={
                        <CreatePostPage
                          onAddPost={handleSaveLetter}
                          selectedLocation={selectedLocation}
                          onClearLocation={() => setSelectedLocation(null)}
                          totalLetters={letters.length}
                          totalLikes={totalLikesInFeed}
                        />
                      }
                    />
                    <Route
                      path="/map"
                      element={
                        <MapPage
                          letters={letters}
                          selectedLocation={selectedLocation}
                          onChooseLocation={setSelectedLocation}
                          onSelectLetter={handleOpenLetter}
                        />
                      }
                    />
                    <Route
                      path="/messages"
                      element={
                        <MessagesView
                          conversations={conversations}
                          selectedConversationId={selectedConversationId}
                          currentUserHandle={user.handle}
                          onSelectConversation={handleSelectConversation}
                          onSendMessage={handleSendMessage}
                          onOpenProfile={handleOpenProfile}
                          onMarkAllMessagesRead={handleMarkAllMessagesRead}
                        />
                      }
                    />
                    <Route path="/sent" element={renderHomeFeed(TAB_TITLES.sent)} />
                    <Route
                      path="/profile"
                      element={
                        <ProfilePage
                          user={user}
                          letters={letters}
                          followingHandles={followingHandles}
                          followerHandles={followerHandles}
                          allProfiles={allProfiles}
                          feedColumns={feedColumns}
                          containerPadding={containerPadding}
                          onSelectLetter={handleOpenLetter}
                          onOpenProfile={handleOpenProfile}
                          onToggleLike={handleToggleLike}
                          onToggleSave={handleToggleSave}
                          onToggleFollow={handleToggleFollow}
                          onShareLetter={handleShareLetter}
                          onEditLetter={handleStartEdit}
                          onDeleteLetter={handleDeleteLetter}
                          onOpenEditProfile={() => setEditProfileVisible(true)}
                        />
                      }
                    />
                    <Route
                      path="/about"
                      element={
                        <AboutPage
                          user={user}
                          totalLetters={letters.length}
                          totalLikes={totalLikesInFeed}
                        />
                      }
                    />
                    <Route
                      path="*"
                      element={
                        <ScrollView
                          contentContainerStyle={[
                            styles.notFoundBox,
                            { paddingHorizontal: containerPadding },
                          ]}
                        >
                          <Ionicons name="compass-outline" size={44} color={COLORS.inkLight} />
                          <Text style={styles.notFoundTitle}>Không tìm thấy trang.</Text>
                          <Text style={styles.notFoundDesc}>
                            Đường dẫn "{location.pathname}" không tồn tại trong Interstellar.
                          </Text>
                          <Link to="/" style={styles.notFoundLink}>
                            Quay về Trang chủ
                          </Link>
                          <Footer
                            totalLetters={letters.length}
                            totalLikes={totalLikesInFeed}
                            onScrollTop={() => navigate('/')}
                          />
                        </ScrollView>
                      }
                    />
                  </Routes>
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
              </View>
            </View>

            {!isDesktop ? (
              <View style={styles.bottomNav}>
                {TABS.map((tab) => {
                  const isActive = !isSubViewOpen && activeTab === tab.key;
                  const badgeCount = tab.key === 'messages' ? unreadMessagesCount : 0;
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
  authSafeArea: {
    flex: 1,
    backgroundColor: COLORS.cosmic,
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
    minHeight: 0,
    backgroundColor: COLORS.bg,
  },
  workspaceBody: {
    flex: 1,
    minHeight: 0,
    flexDirection: 'row',
  },
  centerColumn: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
  },
  feedLayer: {
    flex: 1,
    minHeight: 0,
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
  notFoundBox: {
    paddingVertical: 40,
    alignItems: 'center',
    gap: 10,
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.ink,
  },
  notFoundDesc: {
    fontSize: 13.5,
    color: COLORS.inkMuted,
    textAlign: 'center',
  },
  notFoundLink: {
    marginTop: 4,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: COLORS.accent,
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
    textDecorationLine: 'none',
  },
});
