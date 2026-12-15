import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

export default function LetterCard({ letter, onPress, onToggleLike, onToggleSave }) {
  const isPrivate = letter.visibility === 'private';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.topRow}>
        <View style={styles.badgeRow}>
          <View style={styles.stampBadge}>
            <Ionicons name="pricetag-outline" size={12} color={COLORS.accent} />
            <Text style={styles.stampText}>{letter.category}</Text>
          </View>
          <View style={[styles.visibilityBadge, isPrivate && styles.privateBadge]}>
            <Ionicons
              name={isPrivate ? 'lock-closed-outline' : 'globe-outline'}
              size={12}
              color={isPrivate ? COLORS.gold : COLORS.sage}
            />
            <Text style={[styles.visibilityText, isPrivate && styles.privateText]}>
              {isPrivate ? 'Riêng tư' : 'Công khai'}
            </Text>
          </View>
        </View>
        <Text style={styles.timeText}>{letter.createdAt}</Text>
      </View>

      <View style={styles.routeRow}>
        <Text style={styles.routeText} numberOfLines={1}>
          Từ <Text style={styles.routeHighlight}>{letter.author}</Text>
          {'  →  '}
          Đến <Text style={styles.routeHighlight}>{letter.recipient}</Text>
        </Text>
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {letter.title}
      </Text>
      <Text style={styles.body} numberOfLines={3}>
        {letter.body}
      </Text>

      <View style={styles.divider} />

      <View style={styles.footer}>
        <View style={styles.actionsLeft}>
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onToggleLike(letter.id);
            }}
            style={styles.actionBtn}
            hitSlop={8}
          >
            <Ionicons
              name={letter.isLiked ? 'heart' : 'heart-outline'}
              size={18}
              color={letter.isLiked ? COLORS.accent : COLORS.inkMuted}
            />
            <Text style={[styles.actionText, letter.isLiked && styles.likedText]}>
              {letter.likes}
            </Text>
          </Pressable>

          <View style={styles.actionBtn}>
            <Ionicons name="chatbubble-outline" size={17} color={COLORS.inkMuted} />
            <Text style={styles.actionText}>{letter.replies.length}</Text>
          </View>
        </View>

        <View style={styles.actionsRight}>
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onToggleSave(letter.id);
            }}
            style={styles.actionBtn}
            hitSlop={8}
          >
            <Ionicons
              name={letter.isSaved ? 'bookmark' : 'bookmark-outline'}
              size={18}
              color={letter.isSaved ? COLORS.gold : COLORS.inkMuted}
            />
          </Pressable>
          <Text style={styles.readMore}>Đọc thư →</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 14,
    shadowColor: COLORS.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stampBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  stampText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.accent,
  },
  visibilityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.sageSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  privateBadge: {
    backgroundColor: COLORS.goldSoft,
  },
  visibilityText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.sage,
  },
  privateText: {
    color: COLORS.gold,
  },
  timeText: {
    fontSize: 12,
    color: COLORS.inkLight,
  },
  routeRow: {
    marginBottom: 6,
  },
  routeText: {
    fontSize: 13,
    color: COLORS.inkMuted,
  },
  routeHighlight: {
    fontWeight: '600',
    color: COLORS.ink,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.ink,
    marginBottom: 6,
    lineHeight: 23,
  },
  body: {
    fontSize: 14,
    color: COLORS.inkMuted,
    lineHeight: 21,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.surfaceMuted,
    marginVertical: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  actionsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  likedText: {
    color: COLORS.accent,
  },
  readMore: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.accent,
  },
});
