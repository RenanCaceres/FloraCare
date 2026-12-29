import React, { useCallback, useState } from 'react';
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
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api/client';
import { useApp } from '../../src/context/AppContext';
import { PlantCard } from '../../src/components/PlantCard';
import { colors, HUMIDITY_LABELS, LIGHT_LABELS, radius, spacing } from '../../src/theme/theme';
import type { Room, UserPlant } from '../../src/types';

export default function RoomDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const roomId = Number(id);
  const { triggerRefresh } = useApp();

  const [room, setRoom] = useState<Room | null>(null);
  const [plants, setPlants] = useState<UserPlant[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadRoom = useCallback(async (isPull = false) => {
    if (!Number.isInteger(roomId)) return;
    if (isPull) setRefreshing(true);
    try {
      const res = await api.getRoomDetail(roomId);
      setRoom(res.room);
      setPlants(res.plants);
    } catch (err) {
      Alert.alert('Erro', (err as Error).message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [roomId]);

  useFocusEffect(
    useCallback(() => {
      loadRoom();
    }, [loadRoom])
  );

  const handleWaterCheck = async (plant: UserPlant) => {
    try {
      const res = await api.waterPlant(plant.id);
      Alert.alert('Rega confirmada! 💧', res.message);
      triggerRefresh();
      await loadRoom();
    } catch (err) {
      Alert.alert('Erro', (err as Error).message);
    }
  };

  const handleDeleteRoom = () => {
    Alert.alert(
      'Remover cômodo?',
      'As plantas deste cômodo não serão apagadas, ficarão apenas como "Sem cômodo".',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.deleteRoom(roomId);
              triggerRefresh();
              router.back();
            } catch (err) {
              Alert.alert('Erro', (err as Error).message);
            }
          },
        },
      ]
    );
  };

  if (loading && !room) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          title: room?.name || 'Cômodo',
          headerRight: () => (
            <Pressable onPress={handleDeleteRoom} style={{ paddingHorizontal: 8 }}>
              <Ionicons name="trash-outline" size={20} color={colors.white} />
            </Pressable>
          ),
        }}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadRoom(true)}
            colors={[colors.primary]}
          />
        }
      >
        {room && (
          <View style={styles.headerCard}>
            <Text style={styles.title}>{room.name}</Text>
            <Text style={styles.meta}>
              ☀️ {LIGHT_LABELS[room.light_level] || room.light_level} • 💧{' '}
              {HUMIDITY_LABELS[room.humidity_level] || room.humidity_level}
            </Text>
            {room.description ? <Text style={styles.desc}>{room.description}</Text> : null}
          </View>
        )}

        <Text style={styles.sectionTitle}>
          Plantas neste cômodo ({plants.length})
        </Text>

        {plants.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="leaf-outline" size={40} color={colors.primarySoft} />
            <Text style={styles.emptyText}>Nenhuma planta neste cômodo ainda.</Text>
            <Pressable
              style={styles.addBtn}
              onPress={() =>
                router.push({
                  pathname: '/plant/new',
                  params: { roomId: String(roomId) },
                })
              }
            >
              <Ionicons name="add" size={18} color={colors.white} />
              <Text style={styles.addBtnText}>Colocar Planta Aqui</Text>
            </Pressable>
          </View>
        ) : (
          plants.map((plant) => (
            <PlantCard
              key={plant.id}
              plant={plant}
              showRoom={false}
              onPress={() => router.push(`/plant/${plant.id}`)}
              onWaterCheck={handleWaterCheck}
            />
          ))
        )}
      </ScrollView>

      <Pressable
        style={styles.fab}
        onPress={() =>
          router.push({
            pathname: '/plant/new',
            params: { roomId: String(roomId) },
          })
        }
      >
        <Ionicons name="add" size={28} color={colors.white} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: spacing.lg, paddingBottom: 90 },
  headerCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
    gap: 6,
  },
  title: { fontSize: 20, fontWeight: '800', color: colors.text },
  meta: { fontSize: 13, fontWeight: '600', color: colors.primaryLight },
  desc: { fontSize: 13, color: colors.textSecondary, lineHeight: 19 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.text, marginBottom: spacing.sm },
  emptyBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyText: { fontSize: 14, color: colors.textSecondary },
  addBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  addBtnText: { color: colors.white, fontWeight: '700', fontSize: 14 },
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
  },
});
