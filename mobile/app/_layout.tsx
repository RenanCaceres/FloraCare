import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from '../src/context/AppContext';
import { colors } from '../src/theme/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.primary },
            headerTintColor: colors.white,
            headerTitleStyle: { fontWeight: '700' },
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="room/[id]" options={{ title: 'Cômodo' }} />
          <Stack.Screen name="plant/[id]" options={{ title: 'Detalhes da Planta' }} />
          <Stack.Screen
            name="plant/new"
            options={{ title: 'Adicionar Planta', presentation: 'modal' }}
          />
        </Stack>
      </AppProvider>
    </SafeAreaProvider>
  );
}
