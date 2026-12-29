import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api/client';
import { useApp } from '../../src/context/AppContext';
import { RoomCard } from '../../src/components/RoomCard';
import { colors, HUMIDITY_LABELS, LIGHT_LABELS, radius, spacing } from '../../src/theme/theme';
import type { HumidityLevel, LightLevel, Room } from '../../src/types';

const ROOM_ICONS: Array<{ key: string; label: string; icon: keyof typeof Ionicons.glyphMap }> = [
  { key: 'sofa', label: 'Sala', icon: 'tv-outline' },
  { key: 'sunny', label: 'Varanda', icon: 'sunny-outline' },
  { key: 'restaurant', label: 'Cozinha', icon: 'restaurant-outline' },
  { key: 'bed', label: 'Quarto', icon: 'bed-outline' },
  { key: 'water', label: 'Banheiro', icon: 'water-outline' },
  { key: 'desktop', label: 'Escritório', icon: 'desktop-outline' },
  { key: 'leaf', label: 'Jardim', icon: 'leaf-outline' },
  { key: 'home', label: 'Outro', icon: 'home-outline' },
];

export default function RoomsScreen() {
  const { ready, triggerRefresh } = useApp();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('home');
  const [lightLevel, setLightLevel] = useState<LightLevel>('luz_indireta');
  const [humidityLevel, setHumidityLevel] = useState<HumidityLevel>('media');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const loadRooms = useCallback(async (isPull = false) => {
    if (!ready) return;
    if (isPull) setRefreshing(true);
    try {
      const res = await api.getRooms();
      setRooms(res.rooms);
    } catch (err) {
      Alert.alert('Erro', (err as Error).message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [ready]);

  useFocusEffect(
    useCallback(() => {
      loadRooms();
    }, [loadRooms])
  );

  const handleCreateRoom = async () => {
    if (!name.trim()) {
      Alert.alert('Nome obrigatório', 'Informe o nome do cômodo (ex: Varanda Gourmet).');
      return;
    }
    setSaving(true);
    try {
      await api.createRoom({
        name: name.trim(),
        icon,
        light_level: lightLevel,
        humidity_level: humidityLevel,
        description: description.trim(),
      });
      setModalOpen(false);
      setName('');
      setDescription('');
      setIcon('home');
      triggerRefresh();
      await loadRooms();
    } catch (err) {
      Alert.alert('Erro ao criar cômodo', (err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (loading && rooms.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadRooms(true)}
            colors={[colors.primary]}
          />
        }
      >
        <Text style={styles.helperText}>
          Organize suas plantas por cômodo. Ambos os celulares enxergam os mesmos cômodos e o status
          de rega sincronizado no servidor.
        </Text>

        {rooms.map((room) => (
          <RoomCard
            key={room.id}
            room={room}
            onPress={() => router.push(`/room/${room.id}`)}
          />
        ))}
      </ScrollView>

      <Pressable style={styles.fab} onPress={() => setModalOpen(true)}>
        <Ionicons name="add" size={28} color={colors.white} />
      </Pressable>

      {/* New Room Modal */}
      <Modal visible={modalOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Novo Cômodo</Text>
              <Pressable onPress={() => setModalOpen(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </Pressable>
            </View>

            <ScrollView style={{ maxHeight: 460 }}>
              <Text style={styles.label}>Nome do cômodo *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Varanda, Sala de TV, Banheiro..."
                value={name}
                onChangeText={setName}
                placeholderTextColor={colors.textMuted}
              />

              <Text style={styles.label}>Ícone</Text>
              <View style={styles.chipGrid}>
                {ROOM_ICONS.map((item) => (
                  <Pressable
                    key={item.key}
                    onPress={() => setIcon(item.key)}
                    style={[styles.chip, icon === item.key && styles.chipActive]}
                  >
                    <Ionicons
                      name={item.icon}
                      size={16}
                      color={icon === item.key ? colors.white : colors.primary}
                    />
                    <Text style={[styles.chipText, icon === item.key && styles.chipTextActive]}>
                      {item.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Luminosidade predominante</Text>
              <View style={styles.chipGrid}>
                {(['sol_pleno', 'meia_sombra', 'luz_indireta', 'sombra'] as LightLevel[]).map(
                  (lvl) => (
                    <Pressable
                      key={lvl}
                      onPress={() => setLightLevel(lvl)}
                      style={[styles.chip, lightLevel === lvl && styles.chipActive]}
                    >
                      <Text
                        style={[styles.chipText, lightLevel === lvl && styles.chipTextActive]}
                      >
                        {LIGHT_LABELS[lvl]}
                      </Text>
                    </Pressable>
                  )
                )}
              </View>

              <Text style={styles.label}>Umidade do ambiente</Text>
              <View style={styles.chipGrid}>
                {(['baixa', 'media', 'alta'] as HumidityLevel[]).map((hum) => (
                  <Pressable
                    key={hum}
                    onPress={() => setHumidityLevel(hum)}
                    style={[styles.chip, humidityLevel === hum && styles.chipActive]}
                  >
                    <Text
                      style={[styles.chipText, humidityLevel === hum && styles.chipTextActive]}
                    >
                      {HUMIDITY_LABELS[hum]}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Observação (opcional)</Text>
              <TextInput
                style={[styles.input, { height: 70, textAlignVertical: 'top' }]}
                placeholder="Ex: Pega sol da manhã até 10h"
                value={description}
                onChangeText={setDescription}
                multiline
                placeholderTextColor={colors.textMuted}
              />
            </ScrollView>

            <Pressable
              style={[styles.saveBtn, saving && { opacity: 0.6 }]}
              onPress={handleCreateRoom}
              disabled={saving}
            >
              <Text style={styles.saveBtnText}>
                {saving ? 'Salvando...' : 'Criar Cômodo'}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: spacing.lg, paddingBottom: 90 },
  helperText: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    lineHeight: 19,
  },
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.xl,
    gap: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  modalTitle: { fontSize: 19, fontWeight: '800', color: colors.text },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.text,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceAlt,
  },
  chipActive: {
    backgroundColor: colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  chipTextActive: {
    color: colors.white,
  },
  saveBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  saveBtnText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '800',
  },
});
