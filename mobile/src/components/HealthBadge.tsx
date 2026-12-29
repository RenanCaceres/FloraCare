import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { HEALTH_LABELS, radius } from '../theme/theme';
import type { HealthStatus } from '../types';

export function HealthBadge({ status }: { status: HealthStatus | string }) {
  const cfg = HEALTH_LABELS[status] || HEALTH_LABELS.saudavel;

  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
      <View style={[styles.dot, { backgroundColor: cfg.color }]} />
      <Text style={[styles.text, { color: cfg.color }]}>{cfg.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
  },
});
