import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api/client';
import { useApp } from '../../src/context/AppContext';
import { PlantCard } from '../../src/components/PlantCard';
import { colors, radius, shadow, spacing } from '../../src/theme/theme';
import type { DashboardPayload, UserPlant } from '../../src/types';

function formatShortTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function DashboardScreen() {
  const { ready, refreshTick, triggerRefresh, syncRemindersForPlants, serverUrl } = useApp();
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(
    async (isPull = false) => {
      if (!ready) return;
      if (isPull) setRefreshing(true);
      else setLoading((prev) => (data ? prev : true));

      try {
        setError(null);
        const res = await api.getDashboard();
        setData(res);

        // Keep native local reminders aligned with server schedule on every load
        const allPlants = [
          ...res.queues.overdue,
          ...res.queues.due_today,
          ...res.queues.tomorrow,
          ...res.queues.upcoming,
        ];
        syncRemindersForPlants(allPlants).catch(() => {});
      } catch (err) {
        setError((err as Error).message || 'Não foi possível conectar ao servidor.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [ready, syncRemindersForPlants]
  );

  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [loadDashboard])
  );

  useEffect(() => {
    if (ready) loadDashboard();
  }, [refreshTick, ready, loadDashboard]);

  const handleWaterCheck = async (plant: UserPlant) => {
    try {
      const res = await api.waterPlant(plant.id);
      Alert.alert('Rega registrada! 💧', res.message);
      triggerRefresh();
      await loadDashboard();
    } catch (err) {
      Alert.alert('Erro ao registrar rega', (err as Error).message);
    }
  };

  if (!ready || (loading && !data)) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Sincronizando com seu servidor...</Text>
      </View>
    );
  }

  if (error && !data) {
    return (
      <View style={styles.center}>
        <Ionicons name="cloud-offline-outline" size={56} color={colors.danger} />
        <Text style={styles.errorTitle}>Servidor inacessível</Text>
        <Text style={styles.errorMsg}>{error}</Text>
        <Text style={styles.errorHint}>URL atual: {serverUrl}</Text>
        <View style={styles.errorActions}>
          <Pressable style={styles.primaryBtn} onPress={() => loadDashboard()}>
            <Text style={styles.primaryBtnText}>Tentar novamente</Text>
          </Pressable>
          <Pressable
            style={styles.secondaryBtn}
            onPress={() => router.push('/(tabs)/settings')}
          >
            <Text style={styles.secondaryBtnText}>Configurar IP</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const summary = data!.summary;
  const urgentPlants = [...data!.queues.overdue, ...data!.queues.due_today];
  const upcomingPlants = [...data!.queues.tomorrow, ...data!.queues.upcoming];

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadDashboard(true)}
            colors={[colors.primary]}
          />
        }
      >
        {/* Summary Hero Strip */}
        <View style={styles.heroBanner}>
          <View style={styles.heroStatsRow}>
            <StatPill
              icon="water"
              value={summary.urgent_watering_count}
              label="Regar hoje"
              highlight={summary.urgent_watering_count > 0}
            />
            <StatPill icon="leaf" value={summary.total_plants} label="Plantas" />
            <StatPill icon="home" value={summary.total_rooms} label="Cômodos" />
            <StatPill
              icon="medkit"
              value={summary.health_alert_count}
              label="Alertas"
              danger={summary.health_alert_count > 0}
            />
          </View>
        </View>

        {/* Empty State */}
        {summary.total_plants === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="leaf-outline" size={52} color={colors.primarySoft} />
            <Text style={styles.emptyTitle}>Sua casa ainda não tem plantas cadastradas</Text>
            <Text style={styles.emptyDesc}>
              Tire uma foto na aba Identificar ou adicione manualmente escolhendo um cômodo e o
              intervalo de rega (ex: de 4 em 4 dias).
            </Text>
            <View style={styles.emptyActions}>
              <Pressable
                style={styles.primaryBtn}
                onPress={() => router.push('/plant/new')}
              >
                <Ionicons name="add" size={18} color={colors.white} />
                <Text style={styles.primaryBtnText}>Adicionar Planta</Text>
              </Pressable>
              <Pressable
                style={styles.secondaryBtn}
                onPress={() => router.push('/(tabs)/scanner')}
              >
                <Ionicons name="camera-outline" size={18} color={colors.primary} />
                <Text style={styles.secondaryBtnText}>Identificar Foto</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <>
            {/* Urgent / Today Queue */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                💧 Precisam de Água ({urgentPlants.length})
              </Text>
              {urgentPlants.length === 0 && (
                <Text style={styles.allGoodTag}>Tudo regado!</Text>
              )}
            </View>

            {urgentPlants.length === 0 ? (
              <View style={styles.okCard}>
                <Ionicons name="checkmark-circle" size={28} color={colors.success} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.okTitle}>Nenhuma rega pendente hoje!</Text>
                  <Text style={styles.okDesc}>
                    Todas as suas plantas estão com a contagem em dia.
                  </Text>
                </View>
              </View>
            ) : (
              urgentPlants.map((plant) => (
                <PlantCard
                  key={plant.id}
                  plant={plant}
                  onPress={() => router.push(`/plant/${plant.id}`)}
                  onWaterCheck={handleWaterCheck}
                />
              ))
            )}

            {/* Upcoming Queue */}
            {upcomingPlants.length > 0 && (
              <>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>
                    🗓️ Próximas Regas ({upcomingPlants.length})
                  </Text>
                </View>
                {upcomingPlants.map((plant) => (
                  <PlantCard
                    key={plant.id}
                    plant={plant}
                    onPress={() => router.push(`/plant/${plant.id}`)}
                    onWaterCheck={handleWaterCheck}
                  />
                ))}
              </>
            )}

            {/* Recent Shared Activity between the 2 phones */}
            {data!.recent_activity.length > 0 && (
              <View style={styles.activityCard}>
                <Text style={styles.activityTitle}>🔄 Últimas ações sincronizadas</Text>
                {data!.recent_activity.slice(0, 6).map((act) => (
                  <View key={act.id} style={styles.activityRow}>
                    <Ionicons
                      name={act.action_type === 'water' ? 'water' : 'nutrition'}
                      size={16}
                      color={act.action_type === 'water' ? colors.water : colors.primarySoft}
                    />
                    <Text style={styles.activityText} numberOfLines={1}>
                      <Text style={{ fontWeight: '700' }}>{act.plant_name}</Text>{' '}
                      {act.action_type === 'water' ? 'regada' : 'adubada'} por{' '}
                      <Text style={{ fontWeight: '700' }}>{act.performed_by}</Text>
                    </Text>
                    <Text style={styles.activityDate}>{formatShortTime(act.performed_at)}</Text>
                  </View>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* Floating Add Button */}
      <Pressable
        style={styles.fab}
        onPress={() => router.push('/plant/new')}
      >
        <Ionicons name="add" size={28} color={colors.white} />
      </Pressable>
    </View>
  );
}

function StatPill({
  icon,
  value,
  label,
  highlight,
  danger,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  value: number;
  label: string;
  highlight?: boolean;
  danger?: boolean;
}) {
  return (
    <View
      style={[
        styles.statBox,
        highlight && { backgroundColor: '#0284C7' },
        danger && { backgroundColor: colors.danger },
      ]}
    >
      <Ionicons name={icon} size={18} color={colors.white} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scrollContent: { padding: spacing.lg, paddingBottom: 90 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
    gap: 10,
  },
  loadingText: { color: colors.textSecondary, fontSize: 14 },
  errorTitle: { fontSize: 19, fontWeight: '800', color: colors.text, marginTop: 6 },
  errorMsg: { fontSize: 14, color: colors.textSecondary, textAlign: 'center' },
  errorHint: { fontSize: 12, color: colors.textMuted },
  errorActions: { flexDirection: 'row', gap: 10, marginTop: 12 },

  heroBanner: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: spacing.md,
    marginBottom: spacing.lg,
    ...shadow.card,
  },
  heroStatsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statBox: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: radius.md,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 2,
  },
  statValue: { color: colors.white, fontSize: 20, fontWeight: '800' },
  statLabel: { color: 'rgba(255,255,255,0.88)', fontSize: 10, fontWeight: '700' },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
    marginTop: spacing.xs,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
  },
  allGoodTag: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.success,
  },
  okCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.successBg,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  okTitle: { fontSize: 15, fontWeight: '800', color: colors.success },
  okDesc: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },

  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  emptyTitle: { fontSize: 17, fontWeight: '800', color: colors.text, textAlign: 'center' },
  emptyDesc: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  emptyActions: { flexDirection: 'row', gap: 10, marginTop: 8 },

  primaryBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  primaryBtnText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  secondaryBtn: {
    backgroundColor: colors.primaryMuted,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  secondaryBtnText: { color: colors.primary, fontWeight: '700', fontSize: 14 },

  activityCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  activityTitle: { fontSize: 14, fontWeight: '800', color: colors.primary },
  activityRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  activityText: { flex: 1, fontSize: 12, color: colors.textSecondary },
  activityDate: { fontSize: 11, color: colors.textMuted },

  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
});
