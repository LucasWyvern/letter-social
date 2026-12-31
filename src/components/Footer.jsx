import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { COLORS } from '../theme/colors';

export default function Footer({ totalLetters, totalLikes, onScrollTop }) {
  const [feedback, setFeedback] = useState('');
  const [feedbackError, setFeedbackError] = useState('');
  const [sentMessage, setSentMessage] = useState('');

  const handleFeedbackSubmit = () => {
    const trimmed = feedback.trim();
    if (!trimmed) {
      setFeedbackError('Vui lòng nhập nội dung góp ý trước khi gửi.');
      setSentMessage('');
      return;
    }

    setSentMessage(`Cảm ơn bạn đã góp ý: "${trimmed}"`);
    setFeedback('');
    setFeedbackError('');
  };

  return (
    <View style={styles.footer}>
      <Text style={styles.copyright}>© 2026 | Interstellar News</Text>
      <Text style={styles.stats}>
        {totalLetters} bản tin & sự kiện • {totalLikes} lượt tương tác
      </Text>

      <View style={styles.feedbackBox}>
        <Text style={styles.feedbackLabel}>Phản hồi & Góp ý</Text>
        <View style={styles.feedbackRow}>
          <TextInput
            style={styles.feedbackInput}
            value={feedback}
            onChangeText={(text) => {
              setFeedback(text);
              if (feedbackError) setFeedbackError('');
            }}
            placeholder="Nhập góp ý của bạn..."
            placeholderTextColor={COLORS.inkLight}
          />
          <Pressable onPress={handleFeedbackSubmit} style={styles.feedbackBtn}>
            <Text style={styles.feedbackBtnText}>Gửi</Text>
          </Pressable>
        </View>
        {feedbackError ? <Text style={styles.errorText}>{feedbackError}</Text> : null}
        {sentMessage ? <Text style={styles.successText}>{sentMessage}</Text> : null}
      </View>

      <Pressable onPress={onScrollTop} style={styles.footerBtn}>
        <Text style={styles.footerBtnText}>Lên đầu trang</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    marginTop: 8,
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    alignItems: 'center',
    gap: 8,
  },
  copyright: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.ink,
  },
  stats: {
    fontSize: 12,
    color: COLORS.inkLight,
  },
  feedbackBox: {
    width: '100%',
    maxWidth: 460,
    marginTop: 4,
    gap: 6,
  },
  feedbackLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.inkMuted,
    textAlign: 'center',
  },
  feedbackRow: {
    flexDirection: 'row',
    gap: 8,
  },
  feedbackInput: {
    flex: 1,
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
    fontSize: 13,
    color: COLORS.ink,
  },
  feedbackBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: COLORS.cosmic,
    justifyContent: 'center',
    alignItems: 'center',
  },
  feedbackBtnText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
  errorText: {
    fontSize: 12,
    color: COLORS.live,
    fontWeight: '600',
    textAlign: 'center',
  },
  successText: {
    fontSize: 12,
    color: COLORS.sage,
    fontWeight: '600',
    textAlign: 'center',
  },
  footerBtn: {
    marginTop: 4,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceSoft,
  },
  footerBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.ink,
  },
});
