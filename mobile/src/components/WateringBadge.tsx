import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme/theme';
import type { WateringState } from '../types';

export function WateringBadge({ state }: { state: WateringState }) {
  const palette =
    state.status === 'overdue'
      ? { bg: colors.dangerBg, fg: colors.danger, icon: 'alert-circle' as const }
      : state.status === 'due_today'
        ? { bg: colors.waterBg, fg: colors.water, icon: 'water' as const }
        : state.status === 'tomorrow'
          ? { bg: colors.warningBg, fg: colors.warning, icon: 'time' as const }
          : { bg: colors.successBg, fg: colors.success, icon: 'checkmark-circle' as const };

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      <Ionicons name={palette.icon} size={13} color={palette.fg} />
      <Text style={[styles.text, { color: palette.fg }]}>{state.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
  },
});
