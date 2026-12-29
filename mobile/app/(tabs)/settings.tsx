import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api/client';
import { useApp } from '../../src/context/AppContext';
import { fireLocalTestNotification } from '../../src/services/notifications';
import { colors, radius, shadow, spacing } from '../../src/theme/theme';
import type { RegisteredDevice } from '../../src/types';

export default function SettingsScreen() {
  const {
    serverUrl,
    pin,
    deviceName,
    reminderHour,
    notificationsEnabled,
    pushToken,
    pushStatusNote,
    serverHealth,
    saveSettings,
    checkServerAndRegisterPush,
  } = useApp();

  const [urlInput, setUrlInput] = useState(serverUrl);
  const [pinInput, setPinInput] = useState(pin);
  const [nameInput, setNameInput] = useState(deviceName);
  const [hourInput, setHourInput] = useState(String(reminderHour));
  const [notifToggle, setNotifToggle] = useState(notificationsEnabled);
  const [devices, setDevices] = useState<RegisteredDevice[]>([]);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    setUrlInput(serverUrl);
    setPinInput(pin);
    setNameInput(deviceName);
    setHourInput(String(reminderHour));
    setNotifToggle(notificationsEnabled);
  }, [serverUrl, pin, deviceName, reminderHour, notificationsEnabled]);

  const loadDevices = useCallback(async () => {
    try {
      const res = await api.getDevices();
      setDevices(res.devices);
    } catch {
      setDevices([]);
    }
  }, []);

  useEffect(() => {
    loadDevices();
  }, [loadDevices, serverHealth]);

  const handleSave = async () => {
    const parsedHour = Math.max(0, Math.min(23, parseInt(hourInput, 10) || 8));
    await saveSettings({
      serverUrl: urlInput,
      pin: pinInput,
      deviceName: nameInput,
      reminderHour: parsedHour,
      notificationsEnabled: notifToggle,
    });
    const health = await checkServerAndRegisterPush();
    await loadDevices();
    if (health) {
      Alert.alert(
        'Conectado! ✅',
        `Servidor ${health.service} online! Base com ${health.stats.species} espécies, ${health.stats.diseases} doenças e ${health.stats.fertilizers} adubos.`
      );
    } else {
      Alert.alert(
        'Salvo, mas servidor offline',
        'Configurações salvas. Verifique se o servidor está rodando e se o IP/porta estão acessíveis neste Wi-Fi/VPN.'
      );
    }
  };

  const handleTestLocal = async () => {
    const ok = await fireLocalTestNotification();
    if (ok) {
      Alert.alert('Agendada!', 'Uma notificação local vai tocar neste celular em 2 segundos.');
    } else {
      Alert.alert('Permissão negada', 'Habilite notificações do FloraCare nas configurações do Android.');
    }
  };

  const handleTestServerPush = async () => {
    setTesting(true);
    try {
      const res = await api.sendTestPush();
      Alert.alert(
        'Push enviado',
        `${res.message}\nEntregues: ${res.sent}${res.errors.length ? `\nErros: ${res.errors[0].message}` : ''}`
      );
    } catch (err) {
      Alert.alert('Aviso', (err as Error).message);
    } finally {
      setTesting(false);
    }
  };

  const handleCheckNow = async () => {
    setTesting(true);
    try {
      const res = await api.triggerWateringCheck();
      Alert.alert(
        'Verificação concluída',
        `Plantas precisando de água: ${res.duePlants}\nNotificações enviadas: ${res.sent}`
      );
    } catch (err) {
      Alert.alert('Erro', (err as Error).message);
    } finally {
      setTesting(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Connection Status Banner */}
      <View
        style={[
          styles.statusBanner,
          { backgroundColor: serverHealth ? colors.successBg : colors.dangerBg },
        ]}
      >
        <Ionicons
          name={serverHealth ? 'cloud-done' : 'cloud-offline'}
          size={24}
          color={serverHealth ? colors.success : colors.danger}
        />
        <View style={{ flex: 1 }}>
          <Text
            style={[
              styles.statusTitle,
              { color: serverHealth ? colors.success : colors.danger },
            ]}
          >
            {serverHealth ? 'Home Server Conectado' : 'Home Server Desconectado'}
          </Text>
          <Text style={styles.statusSub}>
            {serverHealth
              ? `${serverHealth.stats.user_plants} plantas • ${serverHealth.stats.rooms} cômodos • ${serverHealth.stats.species} espécies na base`
              : 'Configure o IP do seu servidor abaixo e salve para testar.'}
          </Text>
        </View>
      </View>

      {/* Server & Phone Identity Settings */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Conexão com o Home Server</Text>

        <Text style={styles.label}>URL do Servidor (IP local, Tailscale ou domínio)</Text>
        <TextInput
          style={styles.input}
          value={urlInput}
          onChangeText={setUrlInput}
          placeholder="http://192.168.1.50:3333"
          autoCapitalize="none"
          autoCorrect={false}
          placeholderTextColor={colors.textMuted}
        />

        <Text style={styles.label}>Nome deste celular (aparece no histórico de regas)</Text>
        <TextInput
          style={styles.input}
          value={nameInput}
          onChangeText={setNameInput}
          placeholder="Ex: Celular do Renan"
          placeholderTextColor={colors.textMuted}
        />

        <Text style={styles.label}>PIN da Casa (opcional — igual ao APP_ACCESS_PIN do .env)</Text>
        <TextInput
          style={styles.input}
          value={pinInput}
          onChangeText={setPinInput}
          placeholder="Deixe vazio se não configurou PIN"
          secureTextEntry
          placeholderTextColor={colors.textMuted}
        />

        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.labelNoMargin}>Notificações de Rega</Text>
            <Text style={styles.helper}>Avisa quando alguma planta atingir o dia de regar</Text>
          </View>
          <Switch
            value={notifToggle}
            onValueChange={setNotifToggle}
            trackColor={{ true: colors.primarySoft }}
          />
        </View>

        <Text style={styles.label}>Horário preferido do lembrete (0 a 23h)</Text>
        <TextInput
          style={[styles.input, { width: 100 }]}
          value={hourInput}
          onChangeText={setHourInput}
          keyboardType="number-pad"
          maxLength={2}
        />

        <Pressable style={styles.saveBtn} onPress={handleSave}>
          <Ionicons name="save-outline" size={18} color={colors.white} />
          <Text style={styles.saveBtnText}>Salvar e Testar Conexão</Text>
        </Pressable>
      </View>

      {/* Notifications Status & Testing */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Notificações nos 2 Celulares</Text>
        <Text style={styles.helper}>
          {pushStatusNote || 'Lembretes locais sincronizam automaticamente ao abrir o app.'}
        </Text>
        {pushToken ? (
          <Text style={styles.tokenText} numberOfLines={1}>
            Token: {pushToken}
          </Text>
        ) : null}

        <View style={styles.btnStack}>
          <Pressable style={styles.secBtn} onPress={handleTestLocal}>
            <Ionicons name="notifications-outline" size={18} color={colors.primary} />
            <Text style={styles.secBtnText}>Testar Notificação Local (neste celular)</Text>
          </Pressable>

          <Pressable
            style={[styles.secBtn, testing && { opacity: 0.6 }]}
            onPress={handleTestServerPush}
            disabled={testing}
          >
            <Ionicons name="paper-plane-outline" size={18} color={colors.primary} />
            <Text style={styles.secBtnText}>Testar Push Remoto (todos os celulares)</Text>
          </Pressable>

          <Pressable
            style={[styles.secBtn, testing && { opacity: 0.6 }]}
            onPress={handleCheckNow}
            disabled={testing}
          >
            <Ionicons name="water-outline" size={18} color={colors.water} />
            <Text style={[styles.secBtnText, { color: colors.water }]}>
              Checar Plantas Pendentes e Notificar Agora
            </Text>
          </Pressable>
        </View>

        {devices.length > 0 && (
          <View style={styles.subList}>
            <Text style={styles.subTitle}>Celulares registrados no servidor ({devices.length}):</Text>
            {devices.map((d) => (
              <View key={d.id} style={styles.deviceRow}>
                <Ionicons name="phone-portrait-outline" size={16} color={colors.primary} />
                <Text style={styles.deviceName}>{d.device_name}</Text>
                <Text style={styles.deviceMeta}>
                  {d.platform} • {d.reminder_hour}h
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Active Botanical & AI APIs on Server */}
      {serverHealth && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Motor Botânico & APIs no Servidor</Text>
          <Text style={styles.helper}>
            As chaves ficam seguras apenas no arquivo server/.env (nunca no APK nem no GitHub).
          </Text>
          <ProviderRow name="Base Botânica Estruturada (SQLite)" active={serverHealth.providers.localStructuredDb} />
          <ProviderRow name="iNaturalist PT-BR (Grátis, sem chave)" active={serverHealth.providers.iNaturalist} />
          <ProviderRow name="GBIF Taxonomia (Grátis, sem chave)" active={serverHealth.providers.gbif} />
          <ProviderRow name="Pl@ntNet v2 Espécies + Doenças (500/dia grátis)" active={serverHealth.providers.plantNet} />
          <ProviderRow name="Perenual v2 Cuidados + Pragas (Grátis)" active={serverHealth.providers.perenual} />
          <ProviderRow name="Trefle API (Opcional grátis)" active={serverHealth.providers.trefle} />
          <ProviderRow name="Google Gemini Visão + Diagnóstico IA" active={serverHealth.providers.gemini} />
          <ProviderRow name="OpenAI Visão IA (Alternativa)" active={serverHealth.providers.openai} />
        </View>
      )}
    </ScrollView>
  );
}

function ProviderRow({ name, active }: { name: string; active: boolean }) {
  return (
    <View style={styles.provRow}>
      <Ionicons
        name={active ? 'checkmark-circle' : 'ellipse-outline'}
        size={18}
        color={active ? colors.success : colors.textMuted}
      />
      <Text style={[styles.provText, !active && { color: colors.textMuted }]}>{name}</Text>
      <Text style={[styles.provBadge, { color: active ? colors.success : colors.textMuted }]}>
        {active ? 'Ativo' : 'Opcional (.env)'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: 40 },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  statusTitle: { fontSize: 16, fontWeight: '800' },
  statusSub: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
    ...shadow.card,
  },
  cardTitle: { fontSize: 16, fontWeight: '800', color: colors.primary },
  label: { fontSize: 13, fontWeight: '700', color: colors.text, marginTop: 6 },
  labelNoMargin: { fontSize: 13, fontWeight: '700', color: colors.text },
  helper: { fontSize: 12, color: colors.textSecondary, lineHeight: 18 },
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
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    gap: 12,
  },
  saveBtn: {
    marginTop: 10,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  saveBtnText: { color: colors.white, fontWeight: '800', fontSize: 15 },
  tokenText: {
    fontSize: 11,
    color: colors.textMuted,
    backgroundColor: colors.background,
    padding: 8,
    borderRadius: radius.sm,
  },
  btnStack: { gap: 8, marginTop: 4 },
  secBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primaryMuted,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: radius.md,
  },
  secBtnText: { fontSize: 13, fontWeight: '700', color: colors.primary },
  subList: { marginTop: 8, gap: 6 },
  subTitle: { fontSize: 12, fontWeight: '800', color: colors.text },
  deviceRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  deviceName: { flex: 1, fontSize: 13, fontWeight: '700', color: colors.text },
  deviceMeta: { fontSize: 12, color: colors.textMuted },
  provRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  provText: { flex: 1, fontSize: 13, color: colors.text },
  provBadge: { fontSize: 11, fontWeight: '700' },
});
