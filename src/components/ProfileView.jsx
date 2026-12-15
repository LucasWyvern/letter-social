import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import LetterCard from './LetterCard';

export default function ProfileView({
  user,
  letters,
  onSelectLetter,
  onToggleLike,
  onToggleSave,
}) {
  const sentCount = letters.filter((item) => item.author === user.name).length;
  const savedLetters = letters.filter((item) => item.isSaved);
  const totalLikesReceived = letters
    .filter((item) => item.author === user.name)
    .reduce((sum, item) => sum + item.likes, 0);

  return (
    <FlatList
      data={savedLetters}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContent}
      ListHeaderComponent={
        <View>
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>ML</Text>
            </View>
            <Text style={styles.name}>{user.name}</Text>
            <Text style={styles.handle}>{user.handle}</Text>
            <Text style={styles.bio}>{user.bio}</Text>
            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={14} color={COLORS.inkMuted} />
              <Text style={styles.locationText}>{user.location}</Text>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{sentCount}</Text>
                <Text style={styles.statLabel}>Thư đã gửi</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{savedLetters.length}</Text>
                <Text style={styles.statLabel}>Thư đã lưu</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{totalLikesReceived}</Text>
                <Text style={styles.statLabel}>Lượt yêu thích</Text>
              </View>
            </View>
          </View>

          <Text style={styles.savedHeading}>
            Thư đã lưu ({savedLetters.length})
          </Text>
        </View>
      }
      renderItem={({ item }) => (
        <LetterCard
          letter={item}
          onPress={() => onSelectLetter(item)}
          onToggleLike={onToggleLike}
          onToggleSave={onToggleSave}
        />
      )}
      ListEmptyComponent={
        <View style={styles.emptyBox}>
          <Ionicons name="bookmark-outline" size={32} color={COLORS.inkLight} />
          <Text style={styles.emptyText}>
            Bạn chưa lưu bức thư nào. Nhấn biểu tượng dấu trang để lưu lại nhé.
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    padding: 16,
    paddingBottom: 96,
  },
  profileCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: '700',
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.ink,
  },
  handle: {
    fontSize: 14,
    color: COLORS.inkMuted,
    marginTop: 2,
  },
  bio: {
    fontSize: 14,
    color: COLORS.ink,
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
    fontSize: 13,
    color: COLORS.inkMuted,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceMuted,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.ink,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.inkMuted,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: COLORS.border,
  },
  savedHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.ink,
    marginBottom: 12,
  },
  emptyBox: {
    alignItems: 'center',
    padding: 28,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.inkMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
