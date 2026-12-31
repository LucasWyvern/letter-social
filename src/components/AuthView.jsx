import { useState } from 'react';
import {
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
import {
  getAllDatabaseUsers,
  loginWithGmailAccount,
  registerAccountWithGmail,
  resetPasswordWithGmail,
  sendGmailOtpCode,
} from '../utils/userDatabase';
import { useResponsive } from '../utils/responsive';

export default function AuthView({ onAuthenticated }) {
  const { isPhone } = useResponsive();
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [simulatedInboxOtp, setSimulatedInboxOtp] = useState(null);
  const [dbUsersCount, setDbUsersCount] = useState(() => getAllDatabaseUsers().length);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMsg('');
    setStatusMsg('');
    setOtpCode('');
    setConfirmPassword('');
    setSimulatedInboxOtp(null);
  };

  const handleSendOtp = (purpose) => {
    setErrorMsg('');
    setStatusMsg('');
    const result = sendGmailOtpCode({ email, purpose });
    if (!result.ok) {
      setErrorMsg(result.error);
      return;
    }
    setSimulatedInboxOtp({
      email: result.email,
      code: result.code,
      purpose,
    });
    setStatusMsg(
      `Đã gửi mã xác nhận gồm 6 chữ số tới ${result.email} (có hiệu lực ${result.expiresInMinutes} phút).`,
    );
  };

  const handleLogin = () => {
    setErrorMsg('');
    setStatusMsg('');
    const result = loginWithGmailAccount({ email, password });
    if (!result.ok) {
      setErrorMsg(result.error);
      return;
    }
    onAuthenticated(result.user);
  };

  const handleRegister = () => {
    setErrorMsg('');
    setStatusMsg('');
    if (password !== confirmPassword) {
      setErrorMsg('Mật khẩu nhập lại không khớp.');
      return;
    }
    const result = registerAccountWithGmail({
      name,
      email,
      password,
      otpCode,
    });
    if (!result.ok) {
      setErrorMsg(result.error);
      return;
    }
    setDbUsersCount(getAllDatabaseUsers().length);
    onAuthenticated(result.user);
  };

  const handleResetPassword = () => {
    setErrorMsg('');
    setStatusMsg('');
    if (password !== confirmPassword) {
      setErrorMsg('Mật khẩu mới nhập lại không khớp.');
      return;
    }
    const result = resetPasswordWithGmail({
      email,
      otpCode,
      newPassword: password,
    });
    if (!result.ok) {
      setErrorMsg(result.error);
      return;
    }
    setMode('login');
    setOtpCode('');
    setPassword('');
    setConfirmPassword('');
    setSimulatedInboxOtp(null);
    setStatusMsg('Đặt lại mật khẩu thành công! Bạn có thể đăng nhập ngay.');
  };

  const fillDemoAccount = () => {
    setMode('login');
    setEmail('longnhat@gmail.com');
    setPassword('123456');
    setErrorMsg('');
    setStatusMsg('Đã điền tài khoản mẫu Long Nhật. Nhấn Đăng nhập để vào hệ thống.');
  };

  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          isPhone && styles.scrollContentPhone,
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <View style={styles.brandRow}>
            <View style={styles.logoBox}>
              <Ionicons name="planet" size={24} color={COLORS.white} />
            </View>
            <View style={styles.brandTextWrap}>
              <Text style={styles.brandTitle}>Interstellar</Text>
              <Text style={styles.brandSub}>
                Cập nhật thời gian thực • {dbUsersCount} tài khoản
              </Text>
            </View>
          </View>

          <View style={styles.modeTabs}>
            <Pressable
              onPress={() => switchMode('login')}
              style={[styles.modeTab, mode === 'login' && styles.modeTabActive]}
            >
              <Text
                style={[
                  styles.modeTabText,
                  mode === 'login' && styles.modeTabTextActive,
                ]}
              >
                Đăng nhập
              </Text>
            </Pressable>
            <Pressable
              onPress={() => switchMode('register')}
              style={[styles.modeTab, mode === 'register' && styles.modeTabActive]}
            >
              <Text
                style={[
                  styles.modeTabText,
                  mode === 'register' && styles.modeTabTextActive,
                ]}
              >
                Đăng ký Gmail
              </Text>
            </Pressable>
            <Pressable
              onPress={() => switchMode('forgot')}
              style={[styles.modeTab, mode === 'forgot' && styles.modeTabActive]}
            >
              <Text
                style={[
                  styles.modeTabText,
                  mode === 'forgot' && styles.modeTabTextActive,
                ]}
              >
                Quên mật khẩu
              </Text>
            </Pressable>
          </View>

          {errorMsg ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={17} color={COLORS.live} />
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          ) : null}

          {statusMsg ? (
            <View style={styles.successBanner}>
              <Ionicons name="checkmark-circle" size={17} color={COLORS.sage} />
              <Text style={styles.successText}>{statusMsg}</Text>
            </View>
          ) : null}

          {simulatedInboxOtp ? (
            <View style={styles.gmailInboxCard}>
              <View style={styles.gmailInboxHeader}>
                <Ionicons name="mail-unread" size={16} color={COLORS.accent} />
                <Text style={styles.gmailInboxTitle}>
                  Hộp thư Gmail ({simulatedInboxOtp.email})
                </Text>
              </View>
              <Text style={styles.gmailInboxBody}>
                Mã xác nhận Interstellar News của bạn là:{' '}
                <Text style={styles.otpHighlight}>{simulatedInboxOtp.code}</Text>
              </Text>
              <Pressable
                onPress={() => setOtpCode(simulatedInboxOtp.code)}
                style={styles.quickFillOtpBtn}
              >
                <Text style={styles.quickFillOtpText}>Điền nhanh mã này</Text>
              </Pressable>
            </View>
          ) : null}

          {mode === 'register' ? (
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Họ tên hiển thị</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Ví dụ: Minh Anh"
                placeholderTextColor={COLORS.inkLight}
              />
            </View>
          ) : null}

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Địa chỉ Gmail</Text>
            <View style={styles.emailRow}>
              <TextInput
                style={[styles.input, styles.emailInput]}
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="tenban@gmail.com"
                placeholderTextColor={COLORS.inkLight}
                autoCapitalize="none"
                keyboardType="email-address"
              />
              {mode !== 'login' ? (
                <Pressable
                  onPress={() =>
                    handleSendOtp(mode === 'register' ? 'register' : 'reset')
                  }
                  style={styles.otpSendBtn}
                >
                  <Ionicons name="mail-outline" size={15} color={COLORS.white} />
                  <Text style={styles.otpSendBtnText}>Gửi mã</Text>
                </Pressable>
              ) : null}
            </View>
          </View>

          {mode !== 'login' ? (
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Mã xác nhận Gmail (6 số)</Text>
              <TextInput
                style={styles.input}
                value={otpCode}
                onChangeText={setOtpCode}
                placeholder="Nhập mã 6 chữ số đã gửi về Gmail"
                placeholderTextColor={COLORS.inkLight}
                keyboardType="number-pad"
                maxLength={6}
              />
            </View>
          ) : null}

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>
              {mode === 'forgot' ? 'Mật khẩu mới (tối thiểu 6 ký tự)' : 'Mật khẩu'}
            </Text>
            <View style={styles.passwordWrap}>
              <TextInput
                style={styles.passwordInput}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Nhập mật khẩu..."
                placeholderTextColor={COLORS.inkLight}
                secureTextEntry={!showPassword}
              />
              <Pressable
                onPress={() => setShowPassword((v) => !v)}
                style={styles.eyeBtn}
                hitSlop={8}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color={COLORS.inkMuted}
                />
              </Pressable>
            </View>
          </View>

          {mode !== 'login' ? (
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Nhập lại mật khẩu</Text>
              <TextInput
                style={styles.input}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Xác nhận lại mật khẩu..."
                placeholderTextColor={COLORS.inkLight}
                secureTextEntry={!showPassword}
              />
            </View>
          ) : null}

          <Pressable
            onPress={
              mode === 'login'
                ? handleLogin
                : mode === 'register'
                  ? handleRegister
                  : handleResetPassword
            }
            style={styles.submitBtn}
          >
            <Ionicons
              name={
                mode === 'login'
                  ? 'log-in-outline'
                  : mode === 'register'
                    ? 'person-add-outline'
                    : 'key-outline'
              }
              size={18}
              color={COLORS.white}
            />
            <Text style={styles.submitBtnText}>
              {mode === 'login'
                ? 'Đăng nhập'
                : mode === 'register'
                  ? 'Xác nhận Gmail & Đăng ký'
                  : 'Xác nhận & Đặt lại mật khẩu'}
            </Text>
          </Pressable>

          {mode === 'login' ? (
            <View style={styles.helperRow}>
              <Pressable onPress={() => switchMode('forgot')}>
                <Text style={styles.linkText}>Quên mật khẩu?</Text>
              </Pressable>
              <Pressable onPress={fillDemoAccount}>
                <Text style={styles.demoLinkText}>
                  Dùng tài khoản mẫu (Long Nhật)
                </Text>
              </Pressable>
            </View>
          ) : null}

          <View style={styles.demoNoteBox}>
            <Text style={styles.demoNoteText}>
              Tài khoản mẫu có sẵn: <Text style={styles.bold}>longnhat@gmail.com</Text> /{' '}
              <Text style={styles.bold}>123456</Text> (hoặc đăng ký tài khoản Gmail mới).
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: COLORS.cosmic,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  scrollContentPhone: {
    padding: 14,
  },
  card: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 24,
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 4,
  },
  logoBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandTextWrap: {
    flex: 1,
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.ink,
  },
  brandSub: {
    fontSize: 12,
    color: COLORS.inkLight,
    marginTop: 2,
  },
  modeTabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceSoft,
    padding: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    gap: 4,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: 'center',
  },
  modeTabActive: {
    backgroundColor: COLORS.cosmic,
  },
  modeTabText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.inkMuted,
  },
  modeTabTextActive: {
    color: COLORS.white,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.liveSoft,
    padding: 11,
    borderRadius: 10,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.live,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.sageSoft,
    padding: 11,
    borderRadius: 10,
  },
  successText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.sage,
  },
  gmailInboxCard: {
    backgroundColor: COLORS.blueSoft,
    borderWidth: 1,
    borderColor: '#93C5FD',
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  gmailInboxHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  gmailInboxTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.ink,
  },
  gmailInboxBody: {
    fontSize: 13,
    color: COLORS.inkMuted,
  },
  otpHighlight: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.accent,
    letterSpacing: 1.5,
  },
  quickFillOtpBtn: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.accent,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  quickFillOtpText: {
    color: COLORS.white,
    fontSize: 11.5,
    fontWeight: '700',
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.inkMuted,
  },
  emailRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  emailInput: {
    flex: 1,
  },
  otpSendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.cosmic,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 10,
  },
  otpSendBtnText: {
    color: COLORS.white,
    fontSize: 12.5,
    fontWeight: '700',
  },
  input: {
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.ink,
  },
  passwordWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: 10,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.ink,
  },
  eyeBtn: {
    paddingHorizontal: 12,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.accent,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 4,
  },
  submitBtnText: {
    color: COLORS.white,
    fontSize: 14.5,
    fontWeight: '700',
  },
  helperRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  linkText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.inkMuted,
  },
  demoLinkText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.accent,
  },
  demoNoteBox: {
    backgroundColor: COLORS.surfaceSoft,
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  demoNoteText: {
    fontSize: 12,
    color: COLORS.inkMuted,
    lineHeight: 18,
    textAlign: 'center',
  },
  bold: {
    fontWeight: '700',
    color: COLORS.ink,
  },
});
