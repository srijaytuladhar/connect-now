import { useController, useWatch, type Control } from 'react-hook-form';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { DateField } from '@/components/DateField';
import { MIN_TAP_SIZE, spacing, typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { parseIsoDate } from '@/lib/dates';

interface PeriodValues {
  startDate: string;
  endDate: string | null;
  current: boolean;
}

interface Props<T extends PeriodValues> {
  control: Control<T>;
  currentLabel: string;
}

/** Start date, "still ongoing" switch and end date, shared by both entry forms. */
export function PeriodFields<T extends PeriodValues>(props: Props<T>) {
  const { currentLabel } = props;
  // Every form passed in has these three fields; react-hook-form cannot express that.
  const control = props.control as unknown as Control<PeriodValues>;
  const { colors } = useAppTheme();
  const start = useController({ control, name: 'startDate' });
  const end = useController({ control, name: 'endDate' });
  const current = useController({ control, name: 'current' });
  const startDate = useWatch({ control, name: 'startDate' });

  return (
    <>
      <DateField
        label="Start date"
        value={start.field.value || null}
        onChange={start.field.onChange}
        error={start.fieldState.error?.message}
        maximumDate={new Date()}
      />
      <View style={styles.row}>
        <Text style={[typography.body, { color: colors.text }]}>{currentLabel}</Text>
        <Switch
          accessibilityLabel={currentLabel}
          value={current.field.value}
          onValueChange={current.field.onChange}
          trackColor={{ true: colors.primary }}
        />
      </View>
      {current.field.value ? null : (
        <DateField
          label="End date"
          value={end.field.value}
          onChange={end.field.onChange}
          error={end.fieldState.error?.message}
          minimumDate={startDate ? parseIsoDate(startDate) : undefined}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: MIN_TAP_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
});
