import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, HEALTH_LABELS, radius, shadow, spacing } from '../theme/theme';
import type { DiagnosisResult } from '../types';

const SOURCE_LABELS: Record<string, string> = {
  base_estruturada_local: 'Base Estruturada',
  plantnet_diseases_v2: 'Pl@ntNet Diseases',
  perenual_diseases: 'Perenual API',
  ia_gemini: 'Gemini IA',
  ia_openai: 'OpenAI IA',
};

export function DiagnosisResultCard({ diagnosis }: { diagnosis: DiagnosisResult }) {
  const statusInfo = HEALTH_LABELS[diagnosis.health_status] || HEALTH_LABELS.atencao;

  return (
    <View style={styles.container}>
      {/* Top Status & Dying Risk Banner */}
      <View style={[styles.banner, { backgroundColor: statusInfo.bg, borderColor: statusInfo.color }]}>
        <View style={styles.bannerTop}>
          <View style={styles.statusChip}>
            <Ionicons
              name={diagnosis.is_dying ? 'warning' : 'medkit'}
              size={18}
              color={statusInfo.color}
            />
            <Text style={[styles.statusTitle, { color: statusInfo.color }]}>
              Estado: {statusInfo.label}
            </Text>
          </View>
          <Text style={[styles.urgency, { color: statusInfo.color }]}>
            {diagnosis.urgency_label}
          </Text>
        </View>

        <View style={styles.riskRow}>
          <Text style={styles.riskLabel}>
            {diagnosis.is_dying
              ? '⚠️ Risco de morte detectado!'
              : 'Risco de perda da planta:'}
          </Text>
          <Text style={[styles.riskPct, { color: statusInfo.color }]}>
            {diagnosis.dying_probability}%
          </Text>
        </View>
        <View style={styles.riskBarTrack}>
          <View
            style={[
              styles.riskBarFill,
              {
                width: `${Math.max(4, diagnosis.dying_probability)}%`,
                backgroundColor: statusInfo.color,
              },
            ]}
          />
        </View>
        <Text style={styles.saveText}>
          {diagnosis.can_be_saved
            ? '✅ Boa notícia: com os cuidados abaixo a planta tem chance de recuperação.'
            : '🚨 Estado extremamente avançado — tente propagar partes ainda verdes/sadias.'}
        </Text>
      </View>

      {/* Summary */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Resumo do Diagnóstico</Text>
        <Text style={styles.bodyText}>{diagnosis.summary}</Text>
      </View>

      {/* Detected Diseases / Pests */}
      {diagnosis.detected_issues.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Doenças, Pragas ou Estresses Identificados</Text>
          {diagnosis.detected_issues.map((issue, idx) => (
            <View key={`${issue.name}-${idx}`} style={styles.issueCard}>
              <View style={styles.issueHeader}>
                <Text style={styles.issueName}>{issue.name}</Text>
                <Text style={styles.issueConf}>{issue.confidence}%</Text>
              </View>
              <Text style={styles.issueMeta}>
                Categoria: {issue.category} • Gravidade: {issue.severity.toUpperCase()}
              </Text>

              {issue.causes?.length > 0 && (
                <View style={styles.subBlock}>
                  <Text style={styles.subTitle}>Causas prováveis:</Text>
                  {issue.causes.map((c, i) => (
                    <Text key={i} style={styles.bullet}>• {c}</Text>
                  ))}
                </View>
              )}

              {issue.organic_treatments?.length > 0 && (
                <View style={styles.subBlock}>
                  <Text style={styles.subTitle}>Tratamento orgânico / caseiro:</Text>
                  {issue.organic_treatments.map((t, i) => (
                    <Text key={i} style={styles.bullet}>🌿 {t}</Text>
                  ))}
                </View>
              )}

              {issue.chemical_treatments?.length > 0 && (
                <View style={styles.subBlock}>
                  <Text style={styles.subTitle}>Tratamento específico:</Text>
                  {issue.chemical_treatments.map((t, i) => (
                    <Text key={i} style={styles.bullet}>🧪 {t}</Text>
                  ))}
                </View>
              )}
            </View>
          ))}
        </View>
      )}

      {/* Rescue Plan */}
      {diagnosis.rescue_plan.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Plano de Resgate Passo a Passo</Text>
          {diagnosis.rescue_plan.map((step, idx) => (
            <View key={idx} style={styles.stepRow}>
              <View style={styles.stepNum}>
                <Text style={styles.stepNumText}>{idx + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Watering & Fertilizer Guidance */}
      <View style={styles.adviceGrid}>
        <View style={[styles.adviceCard, { backgroundColor: colors.waterBg }]}>
          <Text style={[styles.adviceTitle, { color: colors.water }]}>💧 Ajuste de Rega</Text>
          <Text style={styles.adviceBody}>{diagnosis.watering_adjustment_advice}</Text>
        </View>
        <View style={[styles.adviceCard, { backgroundColor: colors.primaryMuted }]}>
          <Text style={[styles.adviceTitle, { color: colors.primary }]}>🌱 Orientação de Adubo</Text>
          <Text style={styles.adviceBody}>{diagnosis.fertilizer_advice}</Text>
        </View>
      </View>

      {/* Prevention */}
      {diagnosis.prevention_tips.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Como Prevenir</Text>
          {diagnosis.prevention_tips.map((tip, idx) => (
            <Text key={idx} style={styles.bullet}>✓ {tip}</Text>
          ))}
        </View>
      )}

      {/* Sources */}
      {diagnosis.sources_used?.length > 0 && (
        <View style={styles.sourcesWrap}>
          <Text style={styles.sourcesLabel}>Fontes consultadas:</Text>
          <View style={styles.sourcesRow}>
            {diagnosis.sources_used.map((src) => (
              <View key={src} style={styles.sourceChip}>
                <Text style={styles.sourceChipText}>{SOURCE_LABELS[src] || src}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  banner: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1.5,
    gap: 8,
  },
  bannerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  urgency: {
    fontSize: 12,
    fontWeight: '700',
  },
  riskRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  riskLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
  },
  riskPct: {
    fontSize: 15,
    fontWeight: '800',
  },
  riskBarTrack: {
    height: 8,
    borderRadius: radius.full,
    backgroundColor: 'rgba(0,0,0,0.08)',
    overflow: 'hidden',
  },
  riskBarFill: {
    height: '100%',
    borderRadius: radius.full,
  },
  saveText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  section: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
    ...shadow.card,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.primary,
  },
  bodyText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 21,
  },
  issueCard: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 6,
  },
  issueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  issueName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    flex: 1,
  },
  issueConf: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.primary,
    backgroundColor: colors.primaryPale,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  issueMeta: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  subBlock: {
    marginTop: 4,
    gap: 3,
  },
  subTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
  },
  bullet: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNumText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '800',
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  adviceGrid: {
    gap: spacing.sm,
  },
  adviceCard: {
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: 4,
  },
  adviceTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  adviceBody: {
    fontSize: 13,
    color: colors.text,
    lineHeight: 19,
  },
  sourcesWrap: {
    gap: 6,
    paddingTop: 4,
  },
  sourcesLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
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
