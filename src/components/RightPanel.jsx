import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CATEGORIES, COLORS } from '../theme/colors';

export default function RightPanel({
  letters,
  selectedCategory,
  onSelectCategory,
  onSelectLetter,
}) {
  const hotPosts = letters
    .filter((item) => item.visibility === 'public')
    .slice(0, 4);

  const breakingCount = letters.filter((item) => item.postType === 'breaking').length;
  const eventCount = letters.filter((item) => item.postType === 'event').length;
  const totalLikes = letters.reduce((sum, item) => sum + item.likes, 0);

  return (
    <ScrollView
      style={styles.panel}
      contentContainerStyle={styles.panelContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.widget}>
        <View style={styles.widgetHeader}>
          <Ionicons name="pulse" size={16} color={COLORS.live} />
          <Text style={styles.widgetTitle}>Nhịp đập tin nhanh</Text>
        </View>
        <View style={styles.metricsGrid}>
          <View style={styles.metricBox}>
            <Text style={styles.metricValue}>{letters.length}</Text>
            <Text style={styles.metricLabel}>Tổng bản tin</Text>
          </View>
          <View style={styles.metricBox}>
            <Text style={[styles.metricValue, { color: COLORS.live }]}>
              {breakingCount}
            </Text>
            <Text style={styles.metricLabel}>Tin nóng</Text>
          </View>
          <View style={styles.metricBox}>
            <Text style={[styles.metricValue, { color: COLORS.event }]}>
              {eventCount}
            </Text>
            <Text style={styles.metricLabel}>Sự kiện</Text>
          </View>
          <View style={styles.metricBox}>
            <Text style={[styles.metricValue, { color: COLORS.accent }]}>
              {totalLikes}
            </Text>
            <Text style={styles.metricLabel}>Tương tác</Text>
          </View>
        </View>
      </View>

      <View style={styles.widget}>
        <View style={styles.widgetHeader}>
          <Ionicons name="flame" size={16} color={COLORS.gold} />
          <Text style={styles.widgetTitle}>Tin nóng & Sự kiện trực tiếp</Text>
        </View>
        <View style={styles.hotList}>
          {hotPosts.map((item) => {
            const isBreaking = item.postType === 'breaking';
            const isEvent = item.postType === 'event';
            return (
              <Pressable
                key={item.id}
                onPress={() => onSelectLetter(item)}
                style={styles.hotItem}
              >
                <View style={styles.hotMetaRow}>
                  <Text
                    style={[
                      styles.hotTag,
                      isBreaking && styles.hotTagBreaking,
                      isEvent && styles.hotTagEvent,
                    ]}
                  >
                    {isBreaking ? 'TIN NÓNG' : isEvent ? 'SỰ KIỆN' : item.category}
                  </Text>
                  <Text style={styles.hotTime}>{item.createdAt}</Text>
                </View>
                <Text style={styles.hotTitle} numberOfLines={2}>
                  {item.title}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.widget}>
        <View style={styles.widgetHeader}>
          <Ionicons name="pricetags-outline" size={15} color={COLORS.accent} />
          <Text style={styles.widgetTitle}>Chuyên mục nổi bật</Text>
        </View>
        <View style={styles.tagCloud}>
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <Pressable
                key={category}
                onPress={() => onSelectCategory(category)}
                style={[styles.topicTag, isActive && styles.topicTagActive]}
              >
                <Text
                  style={[styles.topicTagText, isActive && styles.topicTagTextActive]}
                >
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  panel: {
    width: 300,
    backgroundColor: COLORS.bg,
    borderLeftWidth: 1,
    borderLeftColor: COLORS.borderLight,
  },
  panelContent: {
    padding: 16,
    gap: 14,
  },
  widget: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: 14,
  },
  widgetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  widgetTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.ink,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metricBox: {
    width: '48%',
    backgroundColor: COLORS.surfaceSoft,
    borderRadius: 10,
    padding: 10,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.ink,
  },
  metricLabel: {
    fontSize: 11,
    color: COLORS.inkLight,
    marginTop: 2,
  },
  hotList: {
    gap: 10,
  },
  hotItem: {
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceSoft,
    gap: 4,
  },
  hotMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  hotTag: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.accent,
  },
  hotTagBreaking: {
    color: COLORS.live,
  },
  hotTagEvent: {
    color: COLORS.event,
  },
  hotTime: {
    fontSize: 11,
    color: COLORS.inkLight,
  },
  hotTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.ink,
    lineHeight: 18,
  },
  tagCloud: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  topicTag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  topicTagActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  topicTagText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  topicTagTextActive: {
    color: COLORS.white,
  },
});
