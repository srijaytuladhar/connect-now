import DateTimePicker from '@react-native-community/datetimepicker';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { MIN_TAP_SIZE, radius, spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { formatDate, parseIsoDate, toIsoDate } from '@/lib/dates';

export interface DateFieldProps {
  label: string;
  /** ISO date (YYYY-MM-DD), or null when nothing is chosen. */
  value: string | null;
  onChange: (value: string) => void;
  error?: string;
  minimumDate?: Date;
  maximumDate?: Date;
}

export function DateField({
  label,
  value,
  onChange,
  error,
  minimumDate,
  maximumDate,
}: DateFieldProps) {
  const { colors, isDark } = useAppTheme();
  const [open, setOpen] = useState(false);

  const initialDate = () => {
    let date = value ? parseIsoDate(value) : new Date();
    if (minimumDate && date < minimumDate) date = minimumDate;
    if (maximumDate && date > maximumDate) date = maximumDate;
    return date;
  };

  const toggle = () => {
    // The iOS wheel only reports changes, so record the date it starts on.
    if (!open && !value && Platform.OS === 'ios') onChange(toIsoDate(initialDate()));
    setOpen(!open);
  };

  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ? formatDate(value) : 'not set'}. Choose date`}
        onPress={toggle}
        style={[
          styles.box,
          { backgroundColor: colors.surface, borderColor: error ? colors.danger : colors.border },
        ]}
      >
        <Text style={[typography.body, { color: value ? colors.text : colors.textMuted }]}>
          {value ? formatDate(value) : 'Choose a date'}
        </Text>
        <Ionicons name="calendar-outline" size={22} color={colors.textMuted} />
      </Pressable>
      {error ? (
        <Text accessibilityRole="alert" style={[typography.caption, { color: colors.danger }]}>
          {error}
        </Text>
      ) : null}
      {open ? (
        <>
          <DateTimePicker
            value={initialDate()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            themeVariant={isDark ? 'dark' : 'light'}
            minimumDate={minimumDate}
            maximumDate={maximumDate}
            onValueChange={(_event, date) => {
              if (Platform.OS !== 'ios') setOpen(false);
              onChange(toIsoDate(date));
            }}
            onDismiss={() => setOpen(false)}
          />
          {Platform.OS === 'ios' ? (
            <Button title="Done" variant="ghost" onPress={() => setOpen(false)} />
          ) : null}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.xs },
  label: typography.label,
  box: {
    minHeight: MIN_TAP_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderRadius: radius.sm,
  },
});
