import { useState } from 'react';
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
import { CATEGORIES, COLORS } from '../theme/colors';

const COMPOSE_CATEGORIES = CATEGORIES.filter((item) => item !== 'Tất cả');
const QUICK_RECIPIENTS = ['Cộng đồng', 'Bạn thân', 'Người lạ', 'Chính mình tương lai'];

export default function ComposeModal({ visible, onClose, onSubmit }) {
  const [recipient, setRecipient] = useState('Cộng đồng');
  const [category, setCategory] = useState('Tâm sự');
  const [visibility, setVisibility] = useState('public');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const resetForm = () => {
    setRecipient('Cộng đồng');
    setCategory('Tâm sự');
    setVisibility('public');
    setTitle('');
    setBody('');
    setErrorMsg('');
  };

  const handleSubmit = () => {
    if (!title.trim() || !body.trim()) {
      const msg = 'Vui lòng nhập đầy đủ tiêu đề và nội dung bức thư.';
      setErrorMsg(msg);
      if (Platform.OS !== 'web') {
        Alert.alert('Thiếu thông tin', msg);
      }
      return;
    }

    onSubmit({
      recipient: recipient.trim() || 'Cộng đồng',
      category,
      visibility,
      title: title.trim(),
      body: body.trim(),
    });
    resetForm();
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => {
              setErrorMsg('');
              onClose();
            }}
            hitSlop={10}
          >
            <Text style={styles.cancelText}>Hủy</Text>
          </Pressable>
          <Text style={styles.headerTitle}>Viết thư mới</Text>
          <Pressable onPress={handleSubmit} style={styles.sendBtn}>
            <Ionicons name="paper-plane-outline" size={16} color={COLORS.white} />
            <Text style={styles.sendBtnText}>Gửi thư</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.formContent}>
          {errorMsg ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle-outline" size={16} color={COLORS.accent} />
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          ) : null}

          <Text style={styles.label}>Người nhận</Text>
          <TextInput
            style={styles.input}
            value={recipient}
            onChangeText={setRecipient}
            placeholder="Nhập tên người nhận hoặc Cộng đồng"
            placeholderTextColor={COLORS.inkLight}
          />
          <View style={styles.chipRow}>
            {QUICK_RECIPIENTS.map((item) => (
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

          <Text style={styles.label}>Chế độ hiển thị</Text>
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
                Gửi riêng tư
              </Text>
            </Pressable>
          </View>

          <Text style={styles.label}>Tem chủ đề</Text>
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

          <Text style={styles.label}>Tiêu đề bức thư</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Ví dụ: Gửi một ngày nắng đẹp..."
            placeholderTextColor={COLORS.inkLight}
          />

          <Text style={styles.label}>Nội dung</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={body}
            onChangeText={(text) => {
              setBody(text);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Hãy viết những điều bạn muốn sẻ chia..."
            placeholderTextColor={COLORS.inkLight}
            multiline
            textAlignVertical="top"
          />
        </ScrollView>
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
  cancelText: {
    fontSize: 16,
    color: COLORS.inkMuted,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.ink,
  },
  sendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  sendBtnText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
  formContent: {
    padding: 16,
    paddingBottom: 40,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.accentSoft,
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  errorText: {
    color: COLORS.accent,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  label: {
    fontSize: 13,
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
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: COLORS.ink,
  },
  textArea: {
    minHeight: 160,
    lineHeight: 22,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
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
    borderColor: COLORS.border,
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
