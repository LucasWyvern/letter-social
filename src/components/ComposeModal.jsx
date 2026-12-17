import { useEffect, useState } from 'react';
import {
  Alert,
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
import { CATEGORIES, COLORS, POST_TYPES } from '../theme/colors';
import { useResponsive } from '../utils/responsive';

const COMPOSE_CATEGORIES = CATEGORIES.filter((item) => item !== 'Tất cả');
const QUICK_REGIONS = ['Toàn quốc', 'TP. Hồ Chí Minh', 'Hà Nội', 'Trực tuyến'];

export default function ComposeModal({ visible, editingLetter, onClose, onSubmit }) {
  const [postType, setPostType] = useState('news');
  const [recipient, setRecipient] = useState('Toàn quốc');
  const [eventTime, setEventTime] = useState('Vừa cập nhật');
  const [category, setCategory] = useState('Tin nóng');
  const [visibility, setVisibility] = useState('public');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const { isPhone } = useResponsive();

  useEffect(() => {
    if (!visible) return;
    if (editingLetter) {
      setPostType(editingLetter.postType || 'news');
      setRecipient(editingLetter.recipient || 'Toàn quốc');
      setEventTime(editingLetter.eventTime || 'Vừa cập nhật');
      setCategory(editingLetter.category || 'Tin nóng');
      setVisibility(editingLetter.visibility || 'public');
      setTitle(editingLetter.title);
      setBody(editingLetter.body);
      setErrorMsg('');
    } else {
      setPostType('news');
      setRecipient('Toàn quốc');
      setEventTime('Vừa cập nhật');
      setCategory('Tin nóng');
      setVisibility('public');
      setTitle('');
      setBody('');
      setErrorMsg('');
    }
  }, [visible, editingLetter]);

  const handleSubmit = () => {
    if (!title.trim() || !body.trim()) {
      const msg = 'Vui lòng nhập đầy đủ tiêu đề và nội dung bản tin.';
      setErrorMsg(msg);
      if (Platform.OS !== 'web') {
        Alert.alert('Thiếu thông tin', msg);
      }
      return;
    }

    onSubmit({
      id: editingLetter?.id || null,
      postType,
      recipient: recipient.trim() || 'Toàn quốc',
      eventTime: eventTime.trim() || 'Vừa cập nhật',
      category,
      visibility,
      title: title.trim(),
      body: body.trim(),
    });
    onClose();
  };

  const isEditing = Boolean(editingLetter);

  return (
    <Modal
      visible={visible}
      animationType={isPhone ? 'slide' : 'fade'}
      transparent={!isPhone}
      onRequestClose={onClose}
    >
      <View style={[styles.backdrop, !isPhone && styles.backdropCentered]}>
        <KeyboardAvoidingView
          style={[styles.container, !isPhone && styles.dialogCard]}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={[styles.header, !isPhone && styles.dialogHeader]}>
            <Pressable
              onPress={() => {
                setErrorMsg('');
                onClose();
              }}
              hitSlop={10}
            >
              <Text style={styles.cancelText}>Hủy</Text>
            </Pressable>
            <Text style={styles.headerTitle}>
              {isEditing ? 'Chỉnh sửa bản tin' : 'Đăng tin tức / sự kiện'}
            </Text>
            <Pressable onPress={handleSubmit} style={styles.sendBtn}>
              <Ionicons
                name={isEditing ? 'checkmark-outline' : 'flash-outline'}
                size={16}
                color={COLORS.white}
              />
              <Text style={styles.sendBtnText}>
                {isEditing ? 'Lưu' : 'Phát tin'}
              </Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.formContent}>
            {errorMsg ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle-outline" size={16} color={COLORS.live} />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            ) : null}

            <Text style={styles.label}>Loại bản tin</Text>
            <View style={styles.chipRow}>
              {POST_TYPES.map((item) => {
                const isActive = postType === item.key;
                return (
                  <Pressable
                    key={item.key}
                    onPress={() => setPostType(item.key)}
                    style={[styles.typeChip, isActive && styles.typeChipActive]}
                  >
                    <Ionicons
                      name={item.icon}
                      size={14}
                      color={isActive ? COLORS.white : COLORS.inkMuted}
                    />
                    <Text
                      style={[
                        styles.typeChipText,
                        isActive && styles.typeChipTextActive,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.label}>Khu vực / Địa điểm</Text>
            <TextInput
              style={styles.input}
              value={recipient}
              onChangeText={setRecipient}
              placeholder="Ví dụ: Toàn quốc, TP. Hồ Chí Minh, Trực tuyến"
              placeholderTextColor={COLORS.inkLight}
            />
            <View style={styles.chipRow}>
              {QUICK_REGIONS.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setRecipient(item)}
                  style={[styles.chip, recipient === item && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, recipient === item && styles.chipTextActive]}
                  >
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.label}>Thời gian / Trạng thái sự kiện</Text>
            <TextInput
              style={styles.input}
              value={eventTime}
              onChangeText={setEventTime}
              placeholder="Ví dụ: Đang diễn ra • 19:30 hoặc Vừa cập nhật"
              placeholderTextColor={COLORS.inkLight}
            />

            <Text style={styles.label}>Phạm vi hiển thị</Text>
            <View style={styles.visibilityRow}>
              <Pressable
                onPress={() => setVisibility('public')}
                style={[
                  styles.visOption,
                  visibility === 'public' && styles.visOptionActive,
                ]}
              >
                <Ionicons
                  name="globe-outline"
                  size={16}
                  color={visibility === 'public' ? COLORS.sage : COLORS.inkMuted}
                />
                <Text
                  style={[
                    styles.visText,
                    visibility === 'public' && styles.visTextActive,
                  ]}
                >
                  Công khai lên Bảng tin
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setVisibility('private')}
                style={[
                  styles.visOption,
                  visibility === 'private' && styles.visOptionPrivate,
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={16}
                  color={visibility === 'private' ? COLORS.gold : COLORS.inkMuted}
                />
                <Text
                  style={[
                    styles.visText,
                    visibility === 'private' && styles.visTextPrivate,
                  ]}
                >
                  Tin nội bộ
                </Text>
              </Pressable>
            </View>

            <Text style={styles.label}>Chuyên mục</Text>
            <View style={styles.chipRow}>
              {COMPOSE_CATEGORIES.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setCategory(item)}
                  style={[styles.chip, category === item && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, category === item && styles.chipTextActive]}
                  >
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.label}>Tiêu đề tin tức / sự kiện</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={(text) => {
                setTitle(text);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Ví dụ: Trực tiếp sự kiện ra mắt công nghệ mới..."
              placeholderTextColor={COLORS.inkLight}
            />

            <Text style={styles.label}>Nội dung chi tiết</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={body}
              onChangeText={(text) => {
                setBody(text);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Nhập thông tin nhanh, chính xác và ngắn gọn..."
              placeholderTextColor={COLORS.inkLight}
              multiline
              textAlignVertical="top"
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  backdropCentered: {
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 660,
    maxHeight: '90%',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 54 : 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    backgroundColor: COLORS.surface,
  },
  dialogHeader: {
    paddingTop: 14,
  },
  cancelText: {
    fontSize: 15,
    color: COLORS.inkMuted,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.ink,
  },
  sendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  sendBtnText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  formContent: {
    padding: 16,
    paddingBottom: 36,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.liveSoft,
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },
  errorText: {
    color: COLORS.live,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.inkMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 14,
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.ink,
  },
  textArea: {
    minHeight: 140,
    lineHeight: 21,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.surface,
  },
  typeChipActive: {
    backgroundColor: COLORS.cosmic,
    borderColor: COLORS.cosmic,
  },
  typeChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  typeChipTextActive: {
    color: COLORS.white,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.surface,
  },
  chipActive: {
    backgroundColor: COLORS.accentSoft,
    borderColor: COLORS.accent,
  },
  chipText: {
    fontSize: 13,
    color: COLORS.inkMuted,
    fontWeight: '500',
  },
  chipTextActive: {
    color: COLORS.accent,
    fontWeight: '700',
  },
  visibilityRow: {
    flexDirection: 'row',
    gap: 10,
  },
  visOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.surface,
  },
  visOptionActive: {
    borderColor: COLORS.sage,
    backgroundColor: COLORS.sageSoft,
  },
  visOptionPrivate: {
    borderColor: COLORS.gold,
    backgroundColor: COLORS.goldSoft,
  },
  visText: {
    fontSize: 13,
    color: COLORS.inkMuted,
    fontWeight: '600',
  },
  visTextActive: {
    color: COLORS.sage,
  },
  visTextPrivate: {
    color: COLORS.gold,
  },
});
