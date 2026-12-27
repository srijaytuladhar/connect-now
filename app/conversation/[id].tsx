import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useLocalSearchParams } from 'expo-router';
import { HeaderHeightContext } from 'expo-router/react-navigation';
import { useContext, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StateView } from '@/components/StateView';
import { MIN_TAP_SIZE, radius, spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { goBack } from '@/lib/navigation';
import { useAuthStore } from '@/store/authStore';
import { chatKey, selectMessages, useChatStore } from '@/store/chatStore';
import { useContacts } from '@/store/contactsStore';

const MAX_LENGTH = 500;

export default function ConversationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const contact = useContacts().find((item) => item.id === id);
  const headerHeight = useContext(HeaderHeightContext) ?? 0;
  const userId = useAuthStore((state) => state.currentUserId) ?? '';
  const key = chatKey(userId, id ?? '');
  // Kept in memory only: it is still here when the chat is reopened, gone when the app closes.
  const messages = useChatStore(selectMessages(key));
  const typing = useChatStore((state) => state.typing[key] === true);
  const sendMessage = useChatStore((state) => state.send);
  const [draft, setDraft] = useState('');
  const scroller = useRef<ScrollViewInstance>(null);

  if (!contact) {
    return (
      <StateView
        title="Contact not found"
        message="They may have been removed."
        actionLabel="Go back"
        onAction={goBack}
      />
    );
  }

  const { fullName } = contact.profile;

  const send = () => {
    if (!draft.trim()) return;
    sendMessage(key, draft);
    setDraft('');
  };

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={[styles.fill, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ title: fullName }} />
      <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={headerHeight} style={styles.fill}>
        <ScrollView
          ref={scroller}
          contentContainerStyle={styles.messages}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => scroller.current?.scrollToEnd({ animated: true })}
        >
          {messages.length === 0 ? (
            <Text style={[typography.body, styles.empty, { color: colors.textMuted }]}>
              Say hi to {fullName}. This is a demo: messages are only kept until you close the app.
            </Text>
          ) : null}
          {messages.map((message) => (
            <View
              key={message.id}
              style={[
                styles.bubble,
                message.mine
                  ? [styles.mine, { backgroundColor: colors.primary }]
                  : [styles.theirs, { backgroundColor: colors.surface, borderColor: colors.border }],
              ]}
            >
              <Text style={[typography.body, { color: message.mine ? colors.onPrimary : colors.text }]}>
                {message.text}
              </Text>
            </View>
          ))}
          {typing ? (
            <View
              style={[styles.bubble, styles.theirs, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <Text style={[typography.body, { color: colors.textMuted }]}>typing…</Text>
            </View>
          ) : null}
        </ScrollView>
        <View style={[styles.composer, { borderTopColor: colors.border, backgroundColor: colors.surface }]}>
          <TextInput
            accessibilityLabel="Message"
            value={draft}
            onChangeText={setDraft}
            placeholder="Type a message"
            placeholderTextColor={colors.textMuted}
            maxLength={MAX_LENGTH}
            multiline
            onSubmitEditing={send}
            style={[
              styles.input,
              { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
            ]}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send message"
            disabled={!draft.trim()}
            onPress={send}
            style={[styles.send, { backgroundColor: colors.primary, opacity: draft.trim() ? 1 : 0.4 }]}
          >
            <Ionicons name="send" size={20} color={colors.onPrimary} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  messages: { flexGrow: 1, padding: spacing.md, gap: spacing.sm, justifyContent: 'flex-end' },
  empty: { textAlign: 'center', marginBottom: spacing.md },
  bubble: {
    maxWidth: '80%',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
  },
  mine: { alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  theirs: { alignSelf: 'flex-start', borderBottomLeftRadius: 4, borderWidth: 1 },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    padding: spacing.sm,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    minHeight: MIN_TAP_SIZE,
    maxHeight: 120,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    fontSize: 16,
  },
  send: {
    width: MIN_TAP_SIZE,
    height: MIN_TAP_SIZE,
    borderRadius: MIN_TAP_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
