import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadow, spacing } from '../theme/theme';
import { resolveImageUrl } from '../api/client';
import type { UserPlant } from '../types';
import { WateringBadge } from './WateringBadge';
import { HealthBadge } from './HealthBadge';

interface PlantCardProps {
  plant: UserPlant;
  onPress: () => void;
  onWaterCheck: (plant: UserPlant) => Promise<void>;
  showRoom?: boolean;
}

export function PlantCard({
  plant,
  onPress,
  onWaterCheck,
  showRoom = true,
}: PlantCardProps) {
  const [watering, setWatering] = useState(false);
  const imgUri = resolveImageUrl(plant.photo_path);
  const urgent = plant.watering_state.needs_watering;

  const handleWater = async () => {
    if (watering) return;
    setWatering(true);
    try {
      await onWaterCheck(plant);
    } finally {
      setWatering(false);
    }
  };

  const barColor =
    plant.watering_state.status === 'overdue'
      ? colors.danger
      : plant.watering_state.status === 'due_today'
        ? colors.water
        : colors.primarySoft;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        urgent && styles.cardUrgent,
        pressed && styles.cardPressed,
      ]}
    >
      <View style={styles.row}>
        {imgUri ? (
          <Image source={{ uri: imgUri }} style={styles.thumb} />
        ) : (
          <View style={styles.thumbPlaceholder}>
            <Ionicons name="leaf" size={28} color={colors.primarySoft} />
          </View>
        )}

        <View style={styles.info}>
          <View style={styles.titleRow}>
            <Text style={styles.nickname} numberOfLines={1}>
              {plant.nickname}
            </Text>
            {plant.health_status !== 'saudavel' && (
              <HealthBadge status={plant.health_status} />
            )}
          </View>

          <Text style={styles.subtitle} numberOfLines={1}>
            {plant.species_name || 'Espécie personalizada'}
            {showRoom ? ` • ${plant.room_name}` : ''}
          </Text>

          <View style={styles.metaRow}>
            <WateringBadge state={plant.watering_state} />
            <Text style={styles.intervalText}>
              a cada {plant.watering_interval_days}d
            </Text>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.max(8, Math.round(plant.watering_state.progress_ratio * 100))}%`,
                  backgroundColor: barColor,
                },
              ]}
            />
          </View>
        </View>

        <Pressable
          onPress={handleWater}
          disabled={watering}
          style={({ pressed }) => [
            styles.checkBtn,
            urgent ? styles.checkBtnUrgent : styles.checkBtnSoft,
            pressed && { opacity: 0.8 },
          ]}
        >
          {watering ? (
            <ActivityIndicator size="small" color={urgent ? colors.white : colors.primary} />
          ) : (
            <>
              <Ionicons
                name={urgent ? 'checkmark-done' : 'water-outline'}
                size={20}
                color={urgent ? colors.white : colors.primary}
              />
              <Text style={[styles.checkLabel, urgent && styles.checkLabelUrgent]}>
                Reguei
              </Text>
            </>
          )}
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  cardUrgent: {
    borderColor: '#93C5FD',
    backgroundColor: '#FBFDFF',
  },
  cardPressed: {
    transform: [{ scale: 0.99 }],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  thumb: {
    width: 62,
    height: 62,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
  },
  thumbPlaceholder: {
    width: 62,
    height: 62,
    borderRadius: radius.md,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  nickname: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    flexShrink: 1,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  intervalText: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '600',
  },
  progressTrack: {
    height: 4,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.full,
    overflow: 'hidden',
    marginTop: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.full,
  },
  checkBtn: {
    width: 64,
    height: 62,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  checkBtnUrgent: {
    backgroundColor: colors.water,
  },
  checkBtnSoft: {
    backgroundColor: colors.primaryMuted,
    borderWidth: 1,
    borderColor: colors.primaryPale,
  },
  checkLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
  checkLabelUrgent: {
    color: colors.white,
  },
});
