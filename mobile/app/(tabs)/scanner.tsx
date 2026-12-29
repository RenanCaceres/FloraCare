import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api/client';
import { useApp } from '../../src/context/AppContext';
import { SpeciesResultCard } from '../../src/components/SpeciesResultCard';
import { DiagnosisResultCard } from '../../src/components/DiagnosisResultCard';
import { colors, radius, shadow, spacing } from '../../src/theme/theme';
import type {
  DiagnosisResult,
  IdentificationResult,
  SymptomRecord,
  UserPlant,
} from '../../src/types';

type ScannerMode = 'identify' | 'diagnose';

const PART_LABELS: Record<string, string> = {
  folhas: '🍃 Folhas',
  caule: '🌿 Caule / Ramos',
  raiz: '🌱 Raízes',
  solo: '🪴 Terra / Substrato',
  geral: '🔍 Geral',
};

export default function ScannerScreen() {
  const params = useLocalSearchParams<{ mode?: string; plantId?: string; plantName?: string }>();
  const { ready, triggerRefresh } = useApp();

  const [mode, setMode] = useState<ScannerMode>(
    params.mode === 'diagnose' ? 'diagnose' : 'identify'
  );
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [hintQuery, setHintQuery] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [linkedPlantId, setLinkedPlantId] = useState<number | null>(
    params.plantId ? Number(params.plantId) : null
  );

  const [symptoms, setSymptoms] = useState<SymptomRecord[]>([]);
  const [myPlants, setMyPlants] = useState<UserPlant[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [idResult, setIdResult] = useState<IdentificationResult | null>(null);
  const [diagResult, setDiagResult] = useState<DiagnosisResult | null>(null);

  useEffect(() => {
    if (params.mode === 'diagnose') setMode('diagnose');
    if (params.plantId) setLinkedPlantId(Number(params.plantId));
  }, [params.mode, params.plantId]);

  const loadAuxData = useCallback(async () => {
    if (!ready) return;
    try {
      const [symRes, plantsRes] = await Promise.all([api.getSymptoms(), api.getPlants()]);
      setSymptoms(symRes.symptoms);
      setMyPlants(plantsRes.plants);
    } catch {
      // Offline/unconfigured handled gracefully
    }
  }, [ready]);

  useEffect(() => {
    loadAuxData();
  }, [loadAuxData]);

  const pickImage = async (fromCamera: boolean) => {
    const perm = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!perm.granted) {
      Alert.alert(
        'Permissão necessária',
        fromCamera
          ? 'Permita acesso à câmera para fotografar sua planta.'
          : 'Permita acesso à galeria para selecionar uma foto.'
      );
      return;
    }

    const res = fromCamera
      ? await ImagePicker.launchCameraAsync({ quality: 0.8, allowsEditing: true })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.8,
          allowsEditing: true,
        });

    if (!res.canceled && res.assets[0]?.uri) {
      setPhotoUri(res.assets[0].uri);
      setIdResult(null);
      setDiagResult(null);
    }
  };

  const toggleSymptom = (slug: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const handleAnalyze = async () => {
    if (mode === 'identify' && !photoUri && !hintQuery.trim()) {
      Alert.alert('Foto ou nome', 'Tire/escolha uma foto da planta ou digite um nome para buscar.');
      return;
    }
    if (mode === 'diagnose' && !photoUri && selectedSymptoms.length === 0 && !notes.trim()) {
      Alert.alert(
        'Envie uma evidência',
        'Tire uma foto da planta/folha afetada OU marque ao menos um sintoma na lista abaixo.'
      );
      return;
    }

    setAnalyzing(true);
    setIdResult(null);
    setDiagResult(null);

    try {
      if (mode === 'identify') {
        const res = await api.identifyPlant({
          photoUri,
          query: hintQuery.trim() || undefined,
        });
        setIdResult(res);
      } else {
        const linked = myPlants.find((p) => p.id === linkedPlantId);
        const res = await api.diagnosePlant({
          photoUri,
          symptoms: selectedSymptoms,
          plantId: linkedPlantId,
          speciesName: linked?.species_name || hintQuery.trim() || undefined,
          notes: notes.trim() || undefined,
        });
        setDiagResult(res.diagnosis);
        if (linkedPlantId) {
          triggerRefresh();
        }
      }
    } catch (err) {
      Alert.alert('Falha na análise', (err as Error).message);
    } finally {
      setAnalyzing(false);
    }
  };

  // Group symptoms by plant part
  const symptomsByPart = symptoms.reduce<Record<string, SymptomRecord[]>>((acc, sym) => {
    const k = sym.plant_part || 'geral';
    if (!acc[k]) acc[k] = [];
    acc[k].push(sym);
    return acc;
  }, {});

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Mode Switcher */}
      <View style={styles.segmentWrap}>
        <Pressable
          onPress={() => {
            setMode('identify');
            setDiagResult(null);
          }}
          style={[styles.segmentBtn, mode === 'identify' && styles.segmentActive]}
        >
          <Ionicons
            name="sparkles"
            size={16}
            color={mode === 'identify' ? colors.white : colors.primary}
          />
          <Text style={[styles.segmentText, mode === 'identify' && styles.segmentTextActive]}>
            Identificar Planta
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            setMode('diagnose');
            setIdResult(null);
          }}
          style={[styles.segmentBtn, mode === 'diagnose' && styles.segmentActiveDanger]}
        >
          <Ionicons
            name="medkit"
            size={16}
            color={mode === 'diagnose' ? colors.white : colors.danger}
          />
          <Text
            style={[
              styles.segmentText,
              { color: colors.danger },
              mode === 'diagnose' && styles.segmentTextActive,
            ]}
          >
            Diagnosticar Doença
          </Text>
        </Pressable>
      </View>

      {/* Photo Capture Box */}
      <View style={styles.photoCard}>
        {photoUri ? (
          <View>
            <Image source={{ uri: photoUri }} style={styles.previewImg} />
            <Pressable
              style={styles.clearPhotoBtn}
              onPress={() => {
                setPhotoUri(null);
                setIdResult(null);
                setDiagResult(null);
              }}
            >
              <Ionicons name="close-circle" size={28} color={colors.white} />
            </Pressable>
          </View>
        ) : (
          <View style={styles.emptyPhoto}>
            <Ionicons
              name={mode === 'identify' ? 'leaf-outline' : 'bandage-outline'}
              size={44}
              color={colors.primarySoft}
            />
            <Text style={styles.emptyPhotoTitle}>
              {mode === 'identify'
                ? 'Fotografe a planta para identificar espécie, cuidados e adubo'
                : 'Fotografe folhas, manchas ou caule para saber se está doente ou morrendo'}
            </Text>
            <Text style={styles.emptyPhotoSub}>
              Combina Base Estruturada + Pl@ntNet + iNaturalist + GBIF + Perenual + IA
            </Text>
          </View>
        )}

        <View style={styles.photoBtns}>
          <Pressable style={styles.photoBtnPrimary} onPress={() => pickImage(true)}>
            <Ionicons name="camera" size={18} color={colors.white} />
            <Text style={styles.photoBtnPrimaryText}>Tirar Foto</Text>
          </Pressable>
          <Pressable style={styles.photoBtnSec} onPress={() => pickImage(false)}>
            <Ionicons name="images-outline" size={18} color={colors.primary} />
            <Text style={styles.photoBtnSecText}>Galeria</Text>
          </Pressable>
        </View>
      </View>

      {/* Identify Mode Input */}
      {mode === 'identify' && (
        <View style={styles.card}>
          <Text style={styles.label}>Ou busque / dê uma dica de nome (opcional)</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Jiboia, Monstera, Orquídea, Manjericão..."
            value={hintQuery}
            onChangeText={setHintQuery}
            placeholderTextColor={colors.textMuted}
          />
        </View>
      )}

      {/* Diagnose Mode Structured Controls */}
      {mode === 'diagnose' && (
        <>
          {myPlants.length > 0 && (
            <View style={styles.card}>
              <Text style={styles.label}>Vincular a uma planta da casa (salva no histórico)</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.chipRow}>
                  <Pressable
                    onPress={() => setLinkedPlantId(null)}
                    style={[styles.chip, linkedPlantId === null && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, linkedPlantId === null && styles.chipTextActive]}>
                      Planta avulsa
                    </Text>
                  </Pressable>
                  {myPlants.map((p) => (
                    <Pressable
                      key={p.id}
                      onPress={() => setLinkedPlantId(p.id)}
                      style={[styles.chip, linkedPlantId === p.id && styles.chipActive]}
                    >
                      <Text
                        style={[styles.chipText, linkedPlantId === p.id && styles.chipTextActive]}
                      >
                        {p.nickname} ({p.room_name})
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </ScrollView>
            </View>
          )}

          {/* Interactive Structured Symptom Matrix */}
          <View style={styles.card}>
            <Text style={styles.label}>
              Sintomas observados ({selectedSymptoms.length} selecionado
              {selectedSymptoms.length === 1 ? '' : 's'}) — funciona mesmo sem foto!
            </Text>

            {Object.entries(symptomsByPart).map(([part, list]) => (
              <View key={part} style={styles.partGroup}>
                <Text style={styles.partTitle}>{PART_LABELS[part] || part}</Text>
                <View style={styles.symWrap}>
                  {list.map((sym) => {
                    const active = selectedSymptoms.includes(sym.slug);
                    return (
                      <Pressable
                        key={sym.slug}
                        onPress={() => toggleSymptom(sym.slug)}
                        style={[styles.symChip, active && styles.symChipActive]}
                      >
                        <Text style={[styles.symText, active && styles.symTextActive]}>
                          {active ? '✓ ' : '+ '}
                          {sym.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}

            <Text style={[styles.label, { marginTop: 12 }]}>Observações extras (opcional)</Text>
            <TextInput
              style={[styles.input, { height: 70, textAlignVertical: 'top' }]}
              placeholder="Ex: Começou depois que mudei de vaso / a terra está muito molhada..."
              value={notes}
              onChangeText={setNotes}
              multiline
              placeholderTextColor={colors.textMuted}
            />
          </View>
        </>
      )}

      {/* Primary Action Button */}
      <Pressable
        style={[
          styles.analyzeBtn,
          mode === 'diagnose' && { backgroundColor: colors.danger },
          analyzing && { opacity: 0.7 },
        ]}
        onPress={handleAnalyze}
        disabled={analyzing}
      >
        {analyzing ? (
          <>
            <ActivityIndicator color={colors.white} />
            <Text style={styles.analyzeText}>Consultando APIs botânicas e IA...</Text>
          </>
        ) : (
          <>
            <Ionicons
              name={mode === 'identify' ? 'search' : 'medkit'}
              size={20}
              color={colors.white}
            />
            <Text style={styles.analyzeText}>
              {mode === 'identify' ? 'Identificar Planta Agora' : 'Gerar Diagnóstico Completo'}
            </Text>
          </>
        )}
      </Pressable>

      {/* Results */}
      {idResult && (
        <View style={{ marginTop: spacing.lg }}>
          <SpeciesResultCard
            result={idResult}
            onAddPlant={() =>
              router.push({
                pathname: '/plant/new',
                params: {
                  speciesId: String(idResult.species.id),
                  speciesName: idResult.species.common_name,
                  scientificName: idResult.species.scientific_name,
                  wateringDays: String(idResult.species.watering_interval_days),
                  fertDays: String(idResult.species.fertilizer_frequency_days),
                  photoUri: photoUri || '',
                },
              })
            }
          />
        </View>
      )}

      {diagResult && (
        <View style={{ marginTop: spacing.lg }}>
          <DiagnosisResultCard diagnosis={diagResult} />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 40, gap: spacing.md },

  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: radius.md,
  },
  segmentActive: { backgroundColor: colors.primary },
  segmentActiveDanger: { backgroundColor: colors.danger },
  segmentText: { fontSize: 13, fontWeight: '800', color: colors.primary },
  segmentTextActive: { color: colors.white },

  photoCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  previewImg: { width: '100%', height: 220, backgroundColor: colors.surfaceAlt },
  clearPhotoBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 16,
  },
  emptyPhoto: {
    padding: spacing.xl,
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primaryMuted,
  },
  emptyPhotoTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primary,
    textAlign: 'center',
  },
  emptyPhotoSub: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  photoBtns: {
    flexDirection: 'row',
    gap: 10,
    padding: spacing.md,
  },
  photoBtnPrimary: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  photoBtnPrimaryText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  photoBtnSec: {
    flex: 1,
    backgroundColor: colors.primaryMuted,
    borderRadius: radius.md,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  photoBtnSecText: { color: colors.primary, fontWeight: '700', fontSize: 14 },

  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  label: { fontSize: 13, fontWeight: '800', color: colors.text },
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

  partGroup: { marginTop: 6, gap: 6 },
  partTitle: { fontSize: 12, fontWeight: '800', color: colors.primaryLight },
  symWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  symChip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  symChipActive: {
    backgroundColor: colors.dangerBg,
    borderColor: colors.danger,
  },
  symText: { fontSize: 12, color: colors.text, fontWeight: '600' },
  symTextActive: { color: colors.danger, fontWeight: '700' },

  analyzeBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...shadow.card,
  },
  analyzeText: { color: colors.white, fontSize: 16, fontWeight: '800' },
});
