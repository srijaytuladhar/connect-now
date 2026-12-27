import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { FormInput } from '@/components/FormInput';
import { SectionTitle } from '@/components/SectionTitle';
import { typography } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { formatDate, toIsoDate } from '@/lib/dates';
import { showSuccess } from '@/lib/toast';
import { useContactsStore } from '@/store/contactsStore';
import type { Contact } from '@/types';

const MAX_PLACE = 120;

/** When you connected with this person, and where you first met. */
export function ConnectionInfo({ userId, contact }: { userId: string; contact: Contact }) {
  const { colors } = useAppTheme();
  const saveMetAt = useContactsStore((state) => state.saveMetAt);
  const [place, setPlace] = useState(contact.metAt ?? '');
  const changed = place.trim() !== (contact.metAt ?? '');
  const date = new Date(contact.savedAt);
  const connectedOn = Number.isNaN(date.getTime()) ? null : formatDate(toIsoDate(date));

  return (
    <Card>
      <SectionTitle icon="people" title="Our connection" />
      <View style={[styles.map, { backgroundColor: colors.primarySoft }]}>
        <View style={styles.area} />
        <View style={[styles.road, styles.roadA]} />
        <View style={[styles.road, styles.roadB]} />
        <View style={[styles.road, styles.roadC]} />
        <Ionicons name="location" size={52} color={PIN} style={styles.pin} />
        <View
          accessible
          accessibilityLabel={`Where we met: ${contact.metAt || 'not added yet'}`}
          style={[styles.note, styles.where]}
        >
          <Text style={styles.noteLabel}>Where we met</Text>
          <Text numberOfLines={3} style={[styles.noteValue, !contact.metAt && styles.placeholder]}>
            {contact.metAt || 'Not added yet'}
          </Text>
        </View>
        <View
          accessible
          accessibilityLabel={`When we met: ${connectedOn ?? 'unknown'}`}
          style={[styles.note, styles.when]}
        >
          <Text style={styles.noteLabel}>When we met</Text>
          <Text style={styles.noteValue}>{connectedOn ?? 'Unknown'}</Text>
        </View>
      </View>
      <FormInput
        label="Where did you first meet?"
        value={place}
        onChangeText={setPlace}
        placeholder="e.g. Joe's Cafe, Cupertino"
        maxLength={MAX_PLACE}
        returnKeyType="done"
      />
      <Button
        title="Save"
        variant="secondary"
        icon="checkmark"
        disabled={!changed}
        onPress={() => {
          saveMetAt(userId, contact.id, place);
          showSuccess('Saved');
        }}
      />
    </Card>
  );
}

const PIN = '#E2492F';
// The notes are paper-white in both themes, like the cards in the design.
const NOTE = { backgroundColor: '#FFFFFF', borderRadius: 14 } as const;

const styles = StyleSheet.create({
  map: { height: 230, borderRadius: 18, overflow: 'hidden' },
  area: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    top: 18,
    alignSelf: 'center',
    backgroundColor: 'rgba(120, 140, 190, 0.22)',
  },
  road: { position: 'absolute', height: 2, backgroundColor: '#E8C84A', borderRadius: 1 },
  roadA: { width: 160, top: 120, right: -10, transform: [{ rotate: '-35deg' }] },
  roadB: { width: 130, top: 150, left: 70, transform: [{ rotate: '8deg' }] },
  roadC: { width: 110, top: 90, left: -20, transform: [{ rotate: '60deg' }] },
  pin: { position: 'absolute', top: 18, alignSelf: 'center' },
  note: {
    ...NOTE,
    position: 'absolute',
    paddingVertical: 10,
    paddingHorizontal: 14,
    boxShadow: '0px 6px 16px rgba(20, 18, 70, 0.18)',
  },
  where: { left: 12, bottom: 54, width: '66%', transform: [{ rotate: '-4deg' }] },
  when: { right: 12, bottom: 14, width: '58%' },
  noteLabel: { ...typography.caption, color: '#5C6184' },
  noteValue: { fontSize: 17, fontWeight: '700', color: '#161A36' },
  placeholder: { color: '#8A8FAD', fontWeight: '500' },
});
