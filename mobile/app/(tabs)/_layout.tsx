import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../src/theme/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.white,
        headerTitleStyle: { fontWeight: '800', fontSize: 18 },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Regas',
          headerTitle: 'FloraCare • Regas de Hoje',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="water" size={size} color={String(color || colors.textMuted)} />
          ),
        }}
      />
      <Tabs.Screen
        name="rooms"
        options={{
          title: 'Cômodos',
          headerTitle: 'Meus Cômodos',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={String(color || colors.textMuted)} />
          ),
        }}
      />
      <Tabs.Screen
        name="scanner"
        options={{
          title: 'Identificar',
          headerTitle: 'Identificar & Diagnosticar',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="scan-circle" size={size + 4} color={String(color || colors.textMuted)} />
          ),
        }}
      />
      <Tabs.Screen
        name="library"
        options={{
          title: 'Base',
          headerTitle: 'Base Botânica Estruturada',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="book" size={size} color={String(color || colors.textMuted)} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Servidor',
          headerTitle: 'Servidor & Celulares',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings" size={size} color={String(color || colors.textMuted)} />
          ),
        }}
      />
    </Tabs>
  );
}
