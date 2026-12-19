import { HeaderHeightContext } from 'expo-router/react-navigation';
import { useContext, type ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { TabClearanceContext } from '@/constants/tabBar';
import { spacing } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

interface ScreenProps {
  children: ReactNode;
  /** Which sides still need padding once headers and tab bars are accounted for. */
  edges?: Edge[];
}

/** Scrollable, keyboard-safe page used by every screen. */
export function Screen({ children, edges = ['left', 'right', 'bottom'] }: ScreenProps) {
  const { colors } = useAppTheme();
  const headerHeight = useContext(HeaderHeightContext) ?? 0;
  const clearance = useContext(TabClearanceContext);

  return (
    <SafeAreaView edges={edges} style={[styles.fill, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior="padding"
        keyboardVerticalOffset={headerHeight}
        style={styles.fill}
      >
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: spacing.md + clearance }]}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets={false}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: {
    flexGrow: 1,
    padding: spacing.md,
    gap: spacing.md,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
});
