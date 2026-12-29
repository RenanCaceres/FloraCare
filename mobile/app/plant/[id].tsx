import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api, resolveImageUrl } from '../../src/api/client';
import { useApp } from '../../src/context/AppContext';
import { WateringBadge } from '../../src/components/WateringBadge';
import { HealthBadge } from '../../src/components/HealthBadge';
import { colors, LIGHT_LABELS, radius, shadow, spacing } from '../../src/theme/theme';
import type {
  DiagnosisResult,
  FertilizerRecord,
  Room,
  SpeciesRecord,
  UserPlant,
  WateringLog,
} from '../../src/types';

function formatDate(iso: string | null): string {
  if (!iso) return 'Ainda não registrada';
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function PlantDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const plantId = Number(id);
  const { triggerRefresh } = useApp();

  const [plant, setPlant] = useState<UserPlant | null>(null);
  const [species, setSpecies] = useState<SpeciesRecord | null>(null);
  const [fertilizers, setFertilizers] = useState<FertilizerRecord[]>([]);
  const [history, setHistory] = useState<WateringLog[]>([]);
  const [diagnoses, setDiagnoses] = useState<DiagnosisResult[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);

  const loadDetail = useCallback(async () => {
    if (!Number.isInteger(plantId)) return;
    try {
      const [detail, roomsRes] = await Promise.all([
        api.getPlantDetail(plantId),
        api.getRooms(),
      ]);
      setPlant(detail.plant);
      setSpecies(detail.species);
      setFertilizers(detail.recommended_fertilizers);
      setHistory(detail.watering_history);
      setDiagnoses(detail.diagnoses);
      setRooms(roomsRes.rooms);
    } catch (err) {
      Alert.alert('Erro', (err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [plantId]);

  useFocusEffect(
    useCallback(() => {
      loadDetail();
    }, [loadDetail])
  );

  const handleWater = async () => {
    if (!plant || acting) return;
    setActing(true);
    try {
      const res = await api.waterPlant(plant.id);
      Alert.alert('Check confirmado! 💧', res.message);
      triggerRefresh();
      await loadDetail();
    } catch (err) {
      Alert.alert('Erro', (err as Error).message);
    } finally {
      setActing(false);
    }
  };

  const handleFertilize = async () => {
    if (!plant || acting) return;
    setActing(true);
    try {
      const res = await api.fertilizePlant(plant.id);
      Alert.alert('Adubação registrada! 🌱', res.message);
      triggerRefresh();
      await loadDetail();
    } catch (err) {
      Alert.alert('Erro', (err as Error).message);
    } finally {
      setActing(false);
    }
  };

  const adjustInterval = async (delta: number) => {
    if (!plant) return;
    const nextDays = Math.max(1, Math.min(60, plant.watering_interval_days + delta));
    try {
      await api.updatePlant(plant.id, { watering_interval_days: nextDays });
      triggerRefresh();
      await loadDetail();
    } catch (err) {
      Alert.alert('Erro', (err as Error).message);
    }
  };

  const moveRoom = async (roomId: number) => {
    if (!plant || plant.room_id === roomId) return;
    try {
      await api.updatePlant(plant.id, { room_id: roomId });
      triggerRefresh();
      await loadDetail();
    } catch (err) {
      Alert.alert('Erro', (err as Error).message);
    }
  };

  const handleDelete = () => {
    Alert.alert('Excluir planta?', 'Esta ação remove a planta e seu histórico de regas.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deletePlant(plantId);
            triggerRefresh();
            router.back();
          } catch (err) {
            Alert.alert('Erro', (err as Error).message);
          }
        },
      },
    ]);
  };

  if (loading || !plant) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const imgUri = resolveImageUrl(plant.photo_path);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen
        options={{
          title: plant.nickname,
          headerRight: () => (
            <Pressable onPress={handleDelete} style={{ paddingHorizontal: 8 }}>
              <Ionicons name="trash-outline" size={20} color={colors.white} />
            </Pressable>
          ),
        }}
      />

      {/* Hero Photo & Badges */}
      <View style={styles.heroCard}>
        {imgUri ? (
          <Image source={{ uri: imgUri }} style={styles.heroImg} />
        ) : (
          <View style={styles.heroPlaceholder}>
            <Ionicons name="leaf" size={56} color={colors.primarySoft} />
          </View>
        )}

        <View style={styles.heroBody}>
          <View style={styles.badgesRow}>
            <WateringBadge state={plant.watering_state} />
            <HealthBadge status={plant.health_status} />
          </View>

          <Text style={styles.title}>{plant.nickname}</Text>
          <Text style={styles.subtitle}>
            {plant.species_name || 'Espécie personalizada'}
            {plant.scientific_name ? ` (${plant.scientific_name})` : ''}
          </Text>
          <Text style={styles.roomLine}>📍 Cômodo: {plant.room_name}</Text>
        </View>
      </View>

      {/* Main Watering & Fertilizing Check Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>💧 Controle de Rega & Adubação</Text>

        <View style={styles.intervalRow}>
          <Text style={styles.intervalLabel}>Regar a cada:</Text>
          <View style={styles.stepper}>
            <Pressable style={styles.stepBtn} onPress={() => adjustInterval(-1)}>
              <Ionicons name="remove" size={18} color={colors.primary} />
            </Pressable>
            <Text style={styles.stepValue}>{plant.watering_interval_days} dias</Text>
            <Pressable style={styles.stepBtn} onPress={() => adjustInterval(1)}>
              <Ionicons name="add" size={18} color={colors.primary} />
            </Pressable>
          </View>
        </View>

        <Text style={styles.metaText}>
          Última rega: {formatDate(plant.last_watered_at)}
        </Text>
        <Text style={styles.metaText}>
          Próxima rega: {formatDate(plant.next_watering_at)}
        </Text>

        <Pressable
          style={[styles.waterCheckBtn, acting && { opacity: 0.7 }]}
          onPress={handleWater}
          disabled={acting}
        >
          <Ionicons name="checkmark-done-circle" size={22} color={colors.white} />
          <Text style={styles.waterCheckText}>
            Marcar como Regada ✓ (reiniciar {plant.watering_interval_days}d)
          </Text>
        </Pressable>

        <View style={styles.secondaryActions}>
          <Pressable style={styles.fertBtn} onPress={handleFertilize} disabled={acting}>
            <Ionicons name="nutrition-outline" size={18} color={colors.primary} />
            <Text style={styles.fertBtnText}>Registrar Adubo</Text>
          </Pressable>

          <Pressable
            style={styles.diagBtn}
            onPress={() =>
              router.push({
                pathname: '/(tabs)/scanner',
                params: {
                  mode: 'diagnose',
                  plantId: String(plant.id),
                  plantName: plant.nickname,
                },
              })
            }
          >
            <Ionicons name="medkit-outline" size={18} color={colors.danger} />
            <Text style={styles.diagBtnText}>Diagnosticar</Text>
          </Pressable>
        </View>
      </View>

      {/* Move Room */}
      {rooms.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🏠 Mover de Cômodo</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.chipRow}>
              {rooms.map((r) => (
                <Pressable
                  key={r.id}
                  onPress={() => moveRoom(r.id)}
                  style={[styles.chip, plant.room_id === r.id && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, plant.room_id === r.id && styles.chipTextActive]}
                  >
                    {r.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </View>
      )}

      {/* Structured Care Guide */}
      {species && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📖 Guia Estruturado de Cuidados</Text>
          <Text style={styles.guideLine}>
            <Text style={styles.bold}>💧 Rega: </Text>
            {species.watering_guide}
          </Text>
          <Text style={styles.guideLine}>
            <Text style={styles.bold}>
              ☀️ Luz ({LIGHT_LABELS[species.light_level] || species.light_level}):{' '}
            </Text>
            {species.light_guide}
          </Text>
          <Text style={styles.guideLine}>
            <Text style={styles.bold}>🪴 Substrato: </Text>
            {species.soil_type}
          </Text>
          <Text style={styles.guideLine}>
            <Text style={styles.bold}>🌱 Adubação: </Text>
            {species.fertilizer_guide}
          </Text>
          {species.toxicity_notes ? (
            <Text style={styles.guideLine}>
              <Text style={styles.bold}>🐾 Pets: </Text>
              {species.toxicity_notes}
            </Text>
          ) : null}
        </View>
      )}

      {/* Recommended Fertilizers */}
      {fertilizers.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🧪 Adubos Recomendados</Text>
          {fertilizers.slice(0, 3).map((f) => (
            <View key={f.id} style={styles.fertBox}>
              <Text style={styles.bold}>
                {f.name} ({f.npk_ratio})
              </Text>
              <Text style={styles.metaText}>{f.dosage}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Diagnosis History */}
      {diagnoses.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🩺 Histórico de Diagnósticos ({diagnoses.length})</Text>
          {diagnoses.map((d, idx) => (
            <View key={d.id || idx} style={styles.diagItem}>
              <View style={styles.badgesRow}>
                <HealthBadge status={d.health_status} />
                <Text style={styles.smallMuted}>{formatDate(d.created_at || null)}</Text>
              </View>
              <Text style={styles.guideLine}>{d.summary}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Shared Watering History */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📜 Histórico de Regas (2 celulares)</Text>
        {history.length === 0 ? (
          <Text style={styles.metaText}>Nenhuma rega registrada ainda.</Text>
        ) : (
          history.slice(0, 12).map((h) => (
            <View key={h.id} style={styles.logRow}>
              <Ionicons
                name={h.action_type === 'water' ? 'water' : 'nutrition'}
                size={16}
                color={h.action_type === 'water' ? colors.water : colors.primarySoft}
              />
              <Text style={styles.logText}>
                {h.action_type === 'water' ? 'Regada' : 'Adubada'} por{' '}
                <Text style={styles.bold}>{h.performed_by}</Text>
              </Text>
              <Text style={styles.smallMuted}>{formatDate(h.performed_at)}</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: 40 },
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  heroImg: { width: '100%', height: 210, backgroundColor: colors.surfaceAlt },
  heroPlaceholder: {
    width: '100%',
    height: 150,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBody: { padding: spacing.lg, gap: 6 },
  badgesRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 13, color: colors.textSecondary },
  roomLine: { fontSize: 13, fontWeight: '700', color: colors.primaryLight, marginTop: 2 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
    ...shadow.card,
  },
  cardTitle: { fontSize: 16, fontWeight: '800', color: colors.primary },
  intervalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  intervalLabel: { fontSize: 14, fontWeight: '700', color: colors.text },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValue: { fontSize: 16, fontWeight: '800', color: colors.primary, minWidth: 64, textAlign: 'center' },
  metaText: { fontSize: 13, color: colors.textSecondary },
  waterCheckBtn: {
    backgroundColor: colors.water,
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  waterCheckText: { color: colors.white, fontSize: 15, fontWeight: '800' },
  secondaryActions: { flexDirection: 'row', gap: 8 },
  fertBtn: {
    flex: 1,
    backgroundColor: colors.primaryMuted,
    borderRadius: radius.md,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  fertBtnText: { fontSize: 13, fontWeight: '700', color: colors.primary },
  diagBtn: {
    flex: 1,
    backgroundColor: colors.dangerBg,
    borderRadius: radius.md,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  diagBtnText: { fontSize: 13, fontWeight: '700', color: colors.danger },
  chipRow: { flexDirection: 'row', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceAlt,
  },
  chipActive: { backgroundColor: colors.primary },
  chipText: { fontSize: 12, fontWeight: '700', color: colors.primary },
  chipTextActive: { color: colors.white },
  guideLine: { fontSize: 13, color: colors.textSecondary, lineHeight: 20 },
  bold: { fontWeight: '800', color: colors.text },
  fertBox: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 3,
  },
  diagItem: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 6,
  },
  logRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logText: { flex: 1, fontSize: 13, color: colors.textSecondary },
  smallMuted: { fontSize: 11, color: colors.textMuted },
});
