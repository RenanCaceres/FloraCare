import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api/client';
import { useApp } from '../../src/context/AppContext';
import { colors, radius, spacing } from '../../src/theme/theme';
import type { Room, SpeciesRecord } from '../../src/types';

export default function NewPlantScreen() {
  const params = useLocalSearchParams<{
    roomId?: string;
    speciesId?: string;
    speciesName?: string;
    scientificName?: string;
    wateringDays?: string;
    fertDays?: string;
    photoUri?: string;
  }>();

  const { triggerRefresh } = useApp();

  const [rooms, setRooms] = useState<Room[]>([]);
  const [speciesList, setSpeciesList] = useState<SpeciesRecord[]>([]);
  const [speciesSearch, setSpeciesSearch] = useState('');

  const [nickname, setNickname] = useState(params.speciesName || '');
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(
    params.roomId ? Number(params.roomId) : null
  );
  const [selectedSpeciesId, setSelectedSpeciesId] = useState<number | null>(
    params.speciesId ? Number(params.speciesId) : null
  );
  const [speciesName, setSpeciesName] = useState(params.speciesName || '');
  const [scientificName, setScientificName] = useState(params.scientificName || '');
  const [wateringDays, setWateringDays] = useState(
    params.wateringDays ? Math.max(1, Number(params.wateringDays)) : 4
  );
  const [fertDays, setFertDays] = useState(
    params.fertDays ? Math.max(7, Number(params.fertDays)) : 30
  );
  const [wateredToday, setWateredToday] = useState(true);
  const [notes, setNotes] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(params.photoUri || null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [rRes, sRes] = await Promise.all([api.getRooms(), api.getSpecies()]);
        setRooms(rRes.rooms);
        setSpeciesList(sRes.species);
        if (!params.roomId && rRes.rooms[0]) {
          setSelectedRoomId(rRes.rooms[0].id);
        }
      } catch {
        // handled on save
      }
    })();
  }, [params.roomId]);

  const pickPhoto = async (fromCamera: boolean) => {
    const perm = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;

    const res = fromCamera
      ? await ImagePicker.launchCameraAsync({ quality: 0.75, allowsEditing: true })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.75,
          allowsEditing: true,
        });

    if (!res.canceled && res.assets[0]?.uri) {
      setPhotoUri(res.assets[0].uri);
    }
  };

  const selectSpecies = (sp: SpeciesRecord) => {
    setSelectedSpeciesId(sp.id);
    setSpeciesName(sp.common_name);
    setScientificName(sp.scientific_name);
    setWateringDays(sp.watering_interval_days);
    setFertDays(sp.fertilizer_frequency_days);
    if (!nickname.trim()) {
      setNickname(sp.common_name);
    }
  };

  const handleSave = async () => {
    if (!nickname.trim()) {
      Alert.alert('Nome obrigatório', 'Dê um apelido ou nome para a planta (ex: Jiboia da Sala).');
      return;
    }

    setSaving(true);
    try {
      await api.createPlant({
        nickname: nickname.trim(),
        room_id: selectedRoomId,
        species_id: selectedSpeciesId,
        species_name: speciesName.trim(),
        scientific_name: scientificName.trim(),
        watering_interval_days: wateringDays,
        watered_today: wateredToday,
        fertilizing_interval_days: fertDays,
        notes: notes.trim(),
        photoUri,
      });
      triggerRefresh();
      Alert.alert('Planta cadastrada! 🌿', 'Já sincronizada no servidor para ambos os celulares.');
      router.back();
    } catch (err) {
      Alert.alert('Erro ao salvar', (err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const filteredSpecies = speciesList
    .filter((s) => {
      if (!speciesSearch.trim()) return true;
      const q = speciesSearch.toLowerCase();
      return (
        s.common_name.toLowerCase().includes(q) || s.scientific_name.toLowerCase().includes(q)
      );
    })
    .slice(0, 12);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Photo */}
      <View style={styles.photoRow}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.photoPreview} />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Ionicons name="leaf-outline" size={34} color={colors.primarySoft} />
          </View>
        )}
        <View style={{ flex: 1, gap: 8 }}>
          <Text style={styles.labelNoMargin}>Foto da sua planta (opcional)</Text>
          <View style={styles.photoBtns}>
            <Pressable style={styles.smallBtn} onPress={() => pickPhoto(true)}>
              <Ionicons name="camera-outline" size={16} color={colors.primary} />
              <Text style={styles.smallBtnText}>Câmera</Text>
            </Pressable>
            <Pressable style={styles.smallBtn} onPress={() => pickPhoto(false)}>
              <Ionicons name="images-outline" size={16} color={colors.primary} />
              <Text style={styles.smallBtnText}>Galeria</Text>
            </Pressable>
          </View>
        </View>
      </View>

      {/* Nickname */}
      <Text style={styles.label}>Nome / Apelido da Planta *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Jiboia da Estante, Manjericão da Janela..."
        value={nickname}
        onChangeText={setNickname}
        placeholderTextColor={colors.textMuted}
      />

      {/* Room Picker */}
      <Text style={styles.label}>Em qual cômodo ela fica?</Text>
      <View style={styles.chipGrid}>
        {rooms.map((room) => (
          <Pressable
            key={room.id}
            onPress={() => setSelectedRoomId(room.id)}
            style={[styles.chip, selectedRoomId === room.id && styles.chipActive]}
          >
            <Text style={[styles.chipText, selectedRoomId === room.id && styles.chipTextActive]}>
              {room.name}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Species Selector from Structured DB */}
      <Text style={styles.label}>Espécie da Base Estruturada (preenche rega/adubo automático)</Text>
      <TextInput
        style={styles.input}
        placeholder="Filtrar espécies (ex: Jiboia, Suculenta, Orquídea)..."
        value={speciesSearch}
        onChangeText={setSpeciesSearch}
        placeholderTextColor={colors.textMuted}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
        <View style={styles.chipRow}>
          {filteredSpecies.map((sp) => {
            const active = selectedSpeciesId === sp.id;
            return (
              <Pressable
                key={sp.id}
                onPress={() => selectSpecies(sp)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {sp.common_name} ({sp.watering_interval_days}d)
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* Watering Interval */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.labelNoMargin}>💧 Intervalo de Rega</Text>
            <Text style={styles.helper}>O app avisa e reinicia a contagem ao dar check</Text>
          </View>
          <View style={styles.stepper}>
            <Pressable
              style={styles.stepBtn}
              onPress={() => setWateringDays((d) => Math.max(1, d - 1))}
            >
              <Ionicons name="remove" size={18} color={colors.primary} />
            </Pressable>
            <Text style={styles.stepVal}>{wateringDays}d</Text>
            <Pressable
              style={styles.stepBtn}
              onPress={() => setWateringDays((d) => Math.min(60, d + 1))}
            >
              <Ionicons name="add" size={18} color={colors.primary} />
            </Pressable>
          </View>
        </View>

        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.labelNoMargin}>Já reguei hoje?</Text>
            <Text style={styles.helper}>
              {wateredToday
                ? `Próxima rega será daqui a ${wateringDays} dias.`
                : 'Vai aparecer como "Regar hoje!" imediatamente.'}
            </Text>
          </View>
          <Switch
            value={wateredToday}
            onValueChange={setWateredToday}
            trackColor={{ true: colors.primarySoft }}
          />
        </View>
      </View>

      {/* Notes */}
      <Text style={styles.label}>Observações (opcional)</Text>
      <TextInput
        style={[styles.input, { height: 74, textAlignVertical: 'top' }]}
        placeholder="Ex: Vaso autoirrigável / perto da janela sul..."
        value={notes}
        onChangeText={setNotes}
        multiline
        placeholderTextColor={colors.textMuted}
      />

      <Pressable
        style={[styles.saveBtn, saving && { opacity: 0.6 }]}
        onPress={handleSave}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color={colors.white} />
        ) : (
          <>
            <Ionicons name="checkmark-circle" size={20} color={colors.white} />
            <Text style={styles.saveBtnText}>Salvar Planta na Casa</Text>
          </>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: 10, paddingBottom: 40 },
  photoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  photoPreview: { width: 76, height: 76, borderRadius: radius.md },
  photoPlaceholder: {
    width: 76,
    height: 76,
    borderRadius: radius.md,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoBtns: { flexDirection: 'row', gap: 8 },
  smallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primaryMuted,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.md,
  },
  smallBtnText: { fontSize: 12, fontWeight: '700', color: colors.primary },
  label: { fontSize: 13, fontWeight: '800', color: colors.text, marginTop: 6 },
  labelNoMargin: { fontSize: 14, fontWeight: '800', color: colors.text },
  helper: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    color: colors.text,
  },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chipRow: { flexDirection: 'row', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 12, fontWeight: '700', color: colors.primary },
  chipTextActive: { color: colors.white },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 14,
    marginTop: 6,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepVal: { fontSize: 16, fontWeight: '800', color: colors.primary, minWidth: 38, textAlign: 'center' },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  saveBtn: {
    marginTop: 12,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  saveBtnText: { color: colors.white, fontSize: 16, fontWeight: '800' },
});
