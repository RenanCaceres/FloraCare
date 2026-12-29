import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  CATEGORY_LABELS,
  colors,
  HUMIDITY_LABELS,
  LIGHT_LABELS,
  radius,
  shadow,
  spacing,
} from '../theme/theme';
import { resolveImageUrl } from '../api/client';
import type { IdentificationResult } from '../types';

const SOURCE_LABELS: Record<string, string> = {
  base_estruturada_local: 'Base Estruturada',
  plantnet_v2: 'Pl@ntNet v2',
  inaturalist_ptbr: 'iNaturalist PT-BR',
  gbif_taxonomy: 'GBIF Taxonomy',
  perenual_v2: 'Perenual API',
  trefle_v1: 'Trefle API',
  ia_gemini: 'Gemini IA',
  ia_openai: 'OpenAI IA',
};

export function SpeciesResultCard({
  result,
  onAddPlant,
}: {
  result: IdentificationResult;
  onAddPlant: () => void;
}) {
  const { species } = result;
  const imgUri = resolveImageUrl(result.uploaded_photo_path || species.image_url);

  return (
    <View style={styles.container}>
      {/* Hero Species Card */}
      <View style={styles.heroCard}>
        {imgUri ? <Image source={{ uri: imgUri }} style={styles.heroImg} /> : null}
        <View style={styles.heroBody}>
          <View style={styles.badgeRow}>
            <View style={styles.confBadge}>
              <Ionicons name="sparkles" size={13} color={colors.primary} />
              <Text style={styles.confText}>{result.confidence}% confiança</Text>
            </View>
            <View style={styles.catBadge}>
              <Text style={styles.catText}>
                {CATEGORY_LABELS[species.category] || species.category}
              </Text>
            </View>
          </View>

          <Text style={styles.commonName}>{species.common_name}</Text>
          <Text style={styles.sciName}>
            {species.scientific_name}
            {species.family ? ` • ${species.family}` : ''}
          </Text>

          {species.description ? (
            <Text style={styles.description}>{species.description}</Text>
          ) : null}

          <Pressable onPress={onAddPlant} style={styles.addBtn}>
            <Ionicons name="add-circle" size={20} color={colors.white} />
            <Text style={styles.addBtnText}>Adicionar a um Cômodo da Casa</Text>
          </Pressable>
        </View>
      </View>

      {/* Initial health observation */}
      {result.initial_health_observation ? (
        <View style={styles.obsBanner}>
          <Ionicons name="pulse-outline" size={18} color={colors.primary} />
          <Text style={styles.obsText}>{result.initial_health_observation}</Text>
        </View>
      ) : null}

      {/* Quick Metrics Grid */}
      <View style={styles.metricsGrid}>
        <View style={styles.metricBox}>
          <Ionicons name="water" size={20} color={colors.water} />
          <Text style={styles.metricVal}>A cada {species.watering_interval_days}d</Text>
          <Text style={styles.metricLbl}>
            Verão {species.watering_summer_days}d / Inv. {species.watering_winter_days}d
          </Text>
        </View>

        <View style={styles.metricBox}>
          <Ionicons name="sunny" size={20} color={colors.warning} />
          <Text style={styles.metricVal}>
            {LIGHT_LABELS[species.light_level] || species.light_level}
          </Text>
          <Text style={styles.metricLbl}>Luminosidade</Text>
        </View>

        <View style={styles.metricBox}>
          <Ionicons name="thermometer-outline" size={20} color={colors.primarySoft} />
          <Text style={styles.metricVal}>
            {species.temp_min_c}°–{species.temp_max_c}°C
          </Text>
          <Text style={styles.metricLbl}>
            {HUMIDITY_LABELS[species.humidity_level] || species.humidity_level}
          </Text>
        </View>

        <View style={styles.metricBox}>
          <Ionicons
            name="paw"
            size={20}
            color={species.toxicity_pets ? colors.danger : colors.success}
          />
          <Text
            style={[
              styles.metricVal,
              { color: species.toxicity_pets ? colors.danger : colors.success },
            ]}
          >
            {species.toxicity_pets ? 'Tóxica p/ Pets' : 'Pet Friendly'}
          </Text>
          <Text style={styles.metricLbl}>Segurança</Text>
        </View>
      </View>

      {/* Structured Care Guides */}
      <View style={styles.guideCard}>
        <Text style={styles.guideTitle}>Guia Completo de Cuidados</Text>
        <GuideItem icon="water-outline" title="Como Regar" text={species.watering_guide} />
        <GuideItem icon="sunny-outline" title="Luz Ideal" text={species.light_guide} />
        <GuideItem icon="layers-outline" title="Substrato" text={species.soil_type} />
        <GuideItem
          icon="nutrition-outline"
          title={`Adubação (a cada ${species.fertilizer_frequency_days} dias)`}
          text={species.fertilizer_guide}
        />
        {species.pruning_guide ? (
          <GuideItem icon="cut-outline" title="Poda" text={species.pruning_guide} />
        ) : null}
        {species.propagation_guide ? (
          <GuideItem icon="git-branch-outline" title="Como Fazer Mudas" text={species.propagation_guide} />
        ) : null}
        {species.toxicity_notes ? (
          <GuideItem icon="alert-circle-outline" title="Pets e Crianças" text={species.toxicity_notes} />
        ) : null}
      </View>

      {/* Structured Fertilizers from SQLite */}
      {result.recommended_fertilizers.length > 0 && (
        <View style={styles.guideCard}>
          <Text style={styles.guideTitle}>Adubos Recomendados (Base Estruturada)</Text>
          {result.recommended_fertilizers.map((fert) => (
            <View key={fert.id} style={styles.fertItem}>
              <View style={styles.fertTop}>
                <Text style={styles.fertName}>{fert.name}</Text>
                <Text style={styles.fertNpk}>{fert.npk_ratio}</Text>
              </View>
              <Text style={styles.fertDesc}>{fert.purpose}</Text>
              <Text style={styles.fertDose}>Dose: {fert.dosage}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Sources */}
      <View style={styles.sourcesRow}>
        {result.sources_used.map((s) => (
          <View key={s} style={styles.sourceChip}>
            <Text style={styles.sourceChipText}>{SOURCE_LABELS[s] || s}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function GuideItem({
  icon,
  title,
  text,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  text: string;
}) {
  if (!text) return null;
  return (
    <View style={styles.guideRow}>
      <Ionicons name={icon} size={18} color={colors.primaryLight} style={{ marginTop: 2 }} />
      <View style={{ flex: 1 }}>
        <Text style={styles.guideItemTitle}>{title}</Text>
        <Text style={styles.guideItemText}>{text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  heroImg: {
    width: '100%',
    height: 190,
    backgroundColor: colors.surfaceAlt,
  },
  heroBody: {
    padding: spacing.lg,
    gap: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  confBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primaryPale,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  confText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  catBadge: {
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  catText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  commonName: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
  },
  sciName: {
    fontSize: 14,
    fontStyle: 'italic',
    color: colors.textSecondary,
  },
  description: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    marginTop: 2,
  },
  addBtn: {
    marginTop: 8,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 13,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addBtnText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
  obsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.primaryMuted,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  obsText: {
    flex: 1,
    fontSize: 13,
    color: colors.primary,
    fontWeight: '600',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metricBox: {
    width: '48.5%',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  metricVal: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
  },
  metricLbl: {
    fontSize: 11,
    color: colors.textMuted,
  },
  guideCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
    ...shadow.card,
  },
  guideTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.primary,
  },
  guideRow: {
    flexDirection: 'row',
    gap: 10,
  },
  guideItemTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  guideItemText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
    marginTop: 2,
  },
  fertItem: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  fertTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  fertName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    flex: 1,
  },
  fertNpk: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    backgroundColor: colors.primaryPale,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  fertDesc: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 17,
  },
  fertDose: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primaryLight,
    marginTop: 2,
  },
  sourcesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  sourceChip: {
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  sourceChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
  },
});
