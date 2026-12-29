import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api/client';
import { useApp } from '../../src/context/AppContext';
import {
  CATEGORY_LABELS,
  colors,
  LIGHT_LABELS,
  radius,
  shadow,
  spacing,
} from '../../src/theme/theme';
import type { DiseaseRecord, FertilizerRecord, SpeciesRecord } from '../../src/types';

type TabKey = 'species' | 'diseases' | 'fertilizers';

export default function LibraryScreen() {
  const { ready } = useApp();
  const [tab, setTab] = useState<TabKey>('species');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [species, setSpecies] = useState<SpeciesRecord[]>([]);
  const [diseases, setDiseases] = useState<DiseaseRecord[]>([]);
  const [fertilizers, setFertilizers] = useState<FertilizerRecord[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!ready) return;
    setLoading(true);
    try {
      const [sp, dis, fert] = await Promise.all([
        api.getSpecies(query),
        api.getDiseases(query),
        api.getFertilizers(),
      ]);
      setSpecies(sp.species);
      setDiseases(dis.diseases);
      setFertilizers(fert.fertilizers);
    } catch {
      // handled cleanly
    } finally {
      setLoading(false);
    }
  }, [ready, query]);

  useEffect(() => {
    const t = setTimeout(loadData, 200);
    return () => clearTimeout(t);
  }, [loadData]);

  const toggleExpand = (key: string) => {
    setExpandedId((prev) => (prev === key ? null : key));
  };

  return (
    <View style={styles.screen}>
      {/* Sub-tabs */}
      <View style={styles.topArea}>
        <View style={styles.tabRow}>
          <TabBtn
            label={`Espécies (${species.length})`}
            active={tab === 'species'}
            onPress={() => setTab('species')}
          />
          <TabBtn
            label={`Doenças (${diseases.length})`}
            active={tab === 'diseases'}
            onPress={() => setTab('diseases')}
          />
          <TabBtn
            label={`Adubos (${fertilizers.length})`}
            active={tab === 'fertilizers'}
            onPress={() => setTab('fertilizers')}
          />
        </View>

        {tab !== 'fertilizers' && (
          <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color={colors.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder={
                tab === 'species'
                  ? 'Buscar planta (ex: Jiboia, Orquídea, Manjericão)...'
                  : 'Buscar doença ou praga (ex: cochonilha, podridão, oídio)...'
              }
              value={query}
              onChangeText={setQuery}
              placeholderTextColor={colors.textMuted}
            />
            {query ? (
              <Pressable onPress={() => setQuery('')}>
                <Ionicons name="close-circle" size={18} color={colors.textMuted} />
              </Pressable>
            ) : null}
          </View>
        )}
      </View>

      {loading && species.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.listContent}>
          {/* SPECIES TAB */}
          {tab === 'species' &&
            species.map((sp) => {
              const key = `sp-${sp.id}`;
              const open = expandedId === key;
              return (
                <Pressable key={key} onPress={() => toggleExpand(key)} style={styles.card}>
                  <View style={styles.cardTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cardTitle}>{sp.common_name}</Text>
                      <Text style={styles.cardSub}>{sp.scientific_name}</Text>
                    </View>
                    <View style={styles.waterPill}>
                      <Ionicons name="water" size={13} color={colors.water} />
                      <Text style={styles.waterPillText}>{sp.watering_interval_days}d</Text>
                    </View>
                  </View>

                  <View style={styles.tagRow}>
                    <Tag text={CATEGORY_LABELS[sp.category] || sp.category} />
                    <Tag text={LIGHT_LABELS[sp.light_level] || sp.light_level} />
                    <Tag
                      text={sp.toxicity_pets ? '⚠️ Tóxica pets' : '✅ Pet-friendly'}
                      danger={sp.toxicity_pets}
                    />
                  </View>

                  {open && (
                    <View style={styles.expandBox}>
                      <Text style={styles.desc}>{sp.description}</Text>
                      <DetailLine label="💧 Rega:" value={sp.watering_guide} />
                      <DetailLine label="☀️ Luz:" value={sp.light_guide} />
                      <DetailLine label="🪴 Substrato:" value={sp.soil_type} />
                      <DetailLine
                        label={`🌱 Adubo (a cada ${sp.fertilizer_frequency_days}d):`}
                        value={sp.fertilizer_guide}
                      />
                      {sp.pruning_guide ? (
                        <DetailLine label="✂️ Poda:" value={sp.pruning_guide} />
                      ) : null}
                      {sp.toxicity_notes ? (
                        <DetailLine label="🐾 Pets:" value={sp.toxicity_notes} />
                      ) : null}

                      <Pressable
                        style={styles.addBtn}
                        onPress={() =>
                          router.push({
                            pathname: '/plant/new',
                            params: {
                              speciesId: String(sp.id),
                              speciesName: sp.common_name,
                              scientificName: sp.scientific_name,
                              wateringDays: String(sp.watering_interval_days),
                              fertDays: String(sp.fertilizer_frequency_days),
                            },
                          })
                        }
                      >
                        <Ionicons name="add-circle-outline" size={18} color={colors.white} />
                        <Text style={styles.addBtnText}>Adicionar esta espécie em um cômodo</Text>
                      </Pressable>
                    </View>
                  )}
                </Pressable>
              );
            })}

          {/* DISEASES TAB */}
          {tab === 'diseases' &&
            diseases.map((dis) => {
              const key = `dis-${dis.id}`;
              const open = expandedId === key;
              return (
                <Pressable key={key} onPress={() => toggleExpand(key)} style={styles.card}>
                  <View style={styles.cardTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cardTitle}>{dis.name}</Text>
                      <Text style={styles.cardSub}>{dis.scientific_name}</Text>
                    </View>
                    {dis.is_dying_risk && (
                      <View style={styles.dangerPill}>
                        <Text style={styles.dangerPillText}>Risco Morte</Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.tagRow}>
                    <Tag text={dis.category} />
                    <Tag text={`Gravidade: ${dis.severity}`} danger={dis.severity === 'critica' || dis.severity === 'alta'} />
                    <Tag text={`Agir em ${dis.urgency_hours}h`} />
                  </View>

                  {open && (
                    <View style={styles.expandBox}>
                      <Text style={styles.desc}>{dis.description}</Text>

                      <Text style={styles.miniHeading}>Sinais visuais:</Text>
                      {dis.visual_signs.map((s, i) => (
                        <Text key={i} style={styles.bullet}>• {s}</Text>
                      ))}

                      <Text style={styles.miniHeading}>Como salvar (passo a passo):</Text>
                      {dis.rescue_steps.map((s, i) => (
                        <Text key={i} style={styles.bullet}>
                          {i + 1}. {s}
                        </Text>
                      ))}

                      {dis.organic_treatments.length > 0 && (
                        <>
                          <Text style={styles.miniHeading}>Tratamento orgânico / caseiro:</Text>
                          {dis.organic_treatments.map((t, i) => (
                            <Text key={i} style={styles.bullet}>🌿 {t}</Text>
                          ))}
                        </>
                      )}

                      {dis.recommended_fertilizer_note ? (
                        <View style={styles.noteBox}>
                          <Text style={styles.noteText}>
                            🌱 Adubação: {dis.recommended_fertilizer_note}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  )}
                </Pressable>
              );
            })}

          {/* FERTILIZERS TAB */}
          {tab === 'fertilizers' &&
            fertilizers.map((fert) => {
              const key = `fert-${fert.id}`;
              const open = expandedId === key;
              return (
                <Pressable key={key} onPress={() => toggleExpand(key)} style={styles.card}>
                  <View style={styles.cardTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cardTitle}>{fert.name}</Text>
                      <Text style={styles.cardSub}>
                        {fert.type.toUpperCase()} • a cada {fert.frequency_days} dias
                      </Text>
                    </View>
                    <View style={styles.npkPill}>
                      <Text style={styles.npkPillText}>{fert.npk_ratio}</Text>
                    </View>
                  </View>

                  <Text style={styles.desc} numberOfLines={open ? undefined : 2}>
                    {fert.purpose}
                  </Text>

                  {open && (
                    <View style={styles.expandBox}>
                      <DetailLine label="📏 Dosagem:" value={fert.dosage} />
                      <DetailLine label="🪴 Como aplicar:" value={fert.application_method} />
                      <DetailLine label="🗓️ Melhor época:" value={fert.best_seasons} />
                      {fert.warnings ? (
                        <View style={styles.warnBox}>
                          <Text style={styles.warnText}>⚠️ Cuidados: {fert.warnings}</Text>
                        </View>
                      ) : null}
                    </View>
                  )}
                </Pressable>
              );
            })}
        </ScrollView>
      )}
    </View>
  );
}

function TabBtn({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.tabBtn, active && styles.tabBtnActive]}>
      <Text style={[styles.tabBtnText, active && styles.tabBtnTextActive]}>{label}</Text>
    </Pressable>
  );
}

function Tag({ text, danger }: { text: string; danger?: boolean }) {
  return (
    <View style={[styles.tag, danger && { backgroundColor: colors.dangerBg }]}>
      <Text style={[styles.tagText, danger && { color: colors.danger }]}>{text}</Text>
    </View>
  );
}

function DetailLine({ label, value }: { label: string; value: string }) {
  return (
    <Text style={styles.detailLine}>
      <Text style={{ fontWeight: '800', color: colors.text }}>{label} </Text>
      {value}
    </Text>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topArea: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 10,
  },
  tabRow: { flexDirection: 'row', gap: 6 },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
  },
  tabBtnActive: { backgroundColor: colors.primary },
  tabBtnText: { fontSize: 12, fontWeight: '700', color: colors.primary },
  tabBtnTextActive: { color: colors.white },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: { flex: 1, paddingVertical: 9, fontSize: 14, color: colors.text },
  listContent: { padding: spacing.lg, gap: spacing.md, paddingBottom: 40 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
    ...shadow.card,
  },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  cardTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  cardSub: { fontSize: 12, fontStyle: 'italic', color: colors.textSecondary, marginTop: 2 },
  waterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.waterBg,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  waterPillText: { fontSize: 12, fontWeight: '800', color: colors.water },
  dangerPill: {
    backgroundColor: colors.dangerBg,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  dangerPillText: { fontSize: 11, fontWeight: '800', color: colors.danger },
  npkPill: {
    backgroundColor: colors.primaryPale,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  npkPillText: { fontSize: 11, fontWeight: '800', color: colors.primary },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  tagText: { fontSize: 11, fontWeight: '700', color: colors.textSecondary },
  expandBox: {
    marginTop: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 6,
  },
  desc: { fontSize: 13, color: colors.textSecondary, lineHeight: 19 },
  detailLine: { fontSize: 13, color: colors.textSecondary, lineHeight: 19 },
  miniHeading: { fontSize: 13, fontWeight: '800', color: colors.primary, marginTop: 4 },
  bullet: { fontSize: 13, color: colors.textSecondary, lineHeight: 19 },
  noteBox: {
    backgroundColor: colors.primaryMuted,
    padding: 10,
    borderRadius: radius.md,
    marginTop: 4,
  },
  noteText: { fontSize: 12, fontWeight: '700', color: colors.primary },
  warnBox: {
    backgroundColor: colors.warningBg,
    padding: 10,
    borderRadius: radius.md,
    marginTop: 4,
  },
  warnText: { fontSize: 12, fontWeight: '700', color: colors.warning },
  addBtn: {
    marginTop: 8,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  addBtnText: { color: colors.white, fontWeight: '700', fontSize: 13 },
});
