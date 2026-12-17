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
import { COLORS } from '../theme/colors';
import { useResponsive } from '../utils/responsive';
import { AVATAR_COLORS, getInitials } from '../utils/userHelpers';

export default function EditProfileModal({ visible, user, onClose, onSave }) {
  const [name, setName] = useState(user.name);
  const [handle, setHandle] = useState(user.handle);
  const [bio, setBio] = useState(user.bio);
  const [location, setLocation] = useState(user.location);
  const [avatarColor, setAvatarColor] = useState(user.avatarColor || COLORS.accent);
  const [errorMsg, setErrorMsg] = useState('');
  const { isPhone } = useResponsive();

  useEffect(() => {
    if (!visible) return;
    setName(user.name);
    setHandle(user.handle);
    setBio(user.bio);
    setLocation(user.location);
    setAvatarColor(user.avatarColor || COLORS.accent);
    setErrorMsg('');
  }, [visible, user]);

  const handleSubmit = () => {
    const trimmedName = name.trim();
    const rawHandle = handle.trim().replace(/\s+/g, '');

    if (!trimmedName || !rawHandle) {
      const msg = 'Vui lòng nhập đầy đủ tên hiển thị và biệt danh (@handle).';
      setErrorMsg(msg);
      if (Platform.OS !== 'web') {
        Alert.alert('Thiếu thông tin', msg);
      }
      return;
    }

    const normalizedHandle = rawHandle.startsWith('@') ? rawHandle : `@${rawHandle}`;

    onSave({
      name: trimmedName,
      handle: normalizedHandle,
      bio: bio.trim(),
      location: location.trim(),
      avatarColor,
    });
    onClose();
  };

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
            <Pressable onPress={onClose} hitSlop={10}>
              <Text style={styles.cancelText}>Hủy</Text>
            </Pressable>
            <Text style={styles.headerTitle}>Chỉnh sửa hồ sơ</Text>
            <Pressable onPress={handleSubmit} style={styles.saveBtn}>
              <Ionicons name="checkmark-outline" size={16} color={COLORS.white} />
              <Text style={styles.saveBtnText}>Lưu</Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.formContent}>
            <View style={styles.previewCard}>
              <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
                <Text style={styles.avatarText}>{getInitials(name)}</Text>
              </View>
              <Text style={styles.previewHint}>Chọn màu ảnh đại diện</Text>
              <View style={styles.colorRow}>
                {AVATAR_COLORS.map((color) => {
                  const isSelected = avatarColor === color;
                  return (
                    <Pressable
                      key={color}
                      onPress={() => setAvatarColor(color)}
                      style={[
                        styles.colorSwatch,
                        { backgroundColor: color },
                        isSelected && styles.colorSwatchActive,
                      ]}
                    >
                      {isSelected ? (
                        <Ionicons name="checkmark" size={16} color={COLORS.white} />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {errorMsg ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle-outline" size={16} color={COLORS.live} />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            ) : null}

            <Text style={styles.label}>Tên hiển thị</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Nhập họ tên của bạn"
              placeholderTextColor={COLORS.inkLight}
            />

            <Text style={styles.label}>Biệt danh (Handle)</Text>
            <TextInput
              style={styles.input}
              value={handle}
              onChangeText={(text) => {
                setHandle(text);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Ví dụ: @longnhat"
              placeholderTextColor={COLORS.inkLight}
              autoCapitalize="none"
            />

            <Text style={styles.label}>Địa điểm</Text>
            <TextInput
              style={styles.input}
              value={location}
              onChangeText={setLocation}
              placeholder="Ví dụ: TP. Hồ Chí Minh"
              placeholderTextColor={COLORS.inkLight}
            />

            <Text style={styles.label}>Giới thiệu bản thân</Text>
            <TextInput
              style={[styles.input, styles.bioInput]}
              value={bio}
              onChangeText={setBio}
              placeholder="Viết vài dòng giới thiệu..."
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
    maxWidth: 560,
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
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  saveBtnText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  formContent: {
    padding: 16,
    paddingBottom: 36,
  },
  previewCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: 18,
    alignItems: 'center',
    marginBottom: 8,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: '700',
  },
  previewHint: {
    fontSize: 12,
    color: COLORS.inkMuted,
    marginBottom: 10,
  },
  colorRow: {
    flexDirection: 'row',
    gap: 12,
  },
  colorSwatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorSwatchActive: {
    borderWidth: 2,
    borderColor: COLORS.white,
    shadowColor: COLORS.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.liveSoft,
    padding: 12,
    borderRadius: 12,
    marginTop: 10,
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
  bioInput: {
    minHeight: 100,
    lineHeight: 21,
  },
});
