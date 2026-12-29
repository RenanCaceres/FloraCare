import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, HUMIDITY_LABELS, LIGHT_LABELS, radius, shadow, spacing } from '../theme/theme';
import type { Room } from '../types';

const ICON_MAP: Record<string, keyof typeof Ionicons.glyphMap> = {
  sofa: 'tv-outline',
  sunny: 'sunny-outline',
  restaurant: 'restaurant-outline',
  bed: 'bed-outline',
  water: 'water-outline',
  desktop: 'desktop-outline',
  leaf: 'leaf-outline',
  home: 'home-outline',
};

export function RoomCard({ room, onPress }: { room: Room; onPress: () => void }) {
  const iconName = ICON_MAP[room.icon] || 'home-outline';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.92 }]}
    >
      <View style={styles.header}>
        <View style={styles.iconBox}>
          <Ionicons name={iconName} size={24} color={colors.primary} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.name}>{room.name}</Text>
          <Text style={styles.meta}>
            {LIGHT_LABELS[room.light_level] || room.light_level} •{' '}
            {HUMIDITY_LABELS[room.humidity_level] || room.humidity_level}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </View>

      {room.description ? (
        <Text style={styles.desc} numberOfLines={2}>
          {room.description}
        </Text>
      ) : null}

      <View style={styles.footer}>
        <View style={styles.pill}>
          <Ionicons name="leaf-outline" size={14} color={colors.primaryLight} />
          <Text style={styles.pillText}>
            {room.plant_count} {room.plant_count === 1 ? 'planta' : 'plantas'}
          </Text>
        </View>

        {room.due_watering_count > 0 ? (
          <View style={[styles.pill, styles.pillWater]}>
            <Ionicons name="water" size={14} color={colors.water} />
            <Text style={[styles.pillText, { color: colors.water }]}>
              {room.due_watering_count} para regar
            </Text>
          </View>
        ) : room.plant_count > 0 ? (
          <View style={[styles.pill, styles.pillOk]}>
            <Ionicons name="checkmark-circle" size={14} color={colors.success} />
            <Text style={[styles.pillText, { color: colors.success }]}>Em dia</Text>
          </View>
        ) : null}

        {(room.health_alert_count || 0) > 0 && (
          <View style={[styles.pill, styles.pillAlert]}>
            <Ionicons name="medkit" size={14} color={colors.danger} />
            <Text style={[styles.pillText, { color: colors.danger }]}>
              {room.health_alert_count} alerta
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  name: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  meta: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  desc: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 10,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  pillWater: {
    backgroundColor: colors.waterBg,
  },
  pillOk: {
    backgroundColor: colors.successBg,
  },
  pillAlert: {
    backgroundColor: colors.dangerBg,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryLight,
  },
});
