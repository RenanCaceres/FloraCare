const fs = require('fs');
const path = require('path');

// Carrega mobile/.env localmente caso o EAS CLI não tenha injetado as variáveis ainda
const localEnvPath = path.resolve(__dirname, '.env');
if (fs.existsSync(localEnvPath)) {
  const lines = fs.readFileSync(localEnvPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

const hasGoogleServices = fs.existsSync(path.resolve(__dirname, 'google-services.json'));
const easProjectId = process.env.EXPO_PUBLIC_EAS_PROJECT_ID?.trim() || undefined;

module.exports = ({ config }) => ({
  ...config,
  name: 'FloraCare',
  slug: 'floracare',
  scheme: 'floracare',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'com.floracare.app',
    infoPlist: {
      NSCameraUsageDescription:
        'O FloraCare usa a câmera para fotografar suas plantas, identificar espécies e diagnosticar doenças.',
      NSPhotoLibraryUsageDescription:
        'O FloraCare acessa sua galeria para escolher fotos das suas plantas para identificação e diagnóstico.',
    },
  },
  android: {
    package: 'com.floracare.app',
    ...(hasGoogleServices ? { googleServicesFile: './google-services.json' } : {}),
    adaptiveIcon: {
      backgroundColor: '#1B4332',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    permissions: [
      'CAMERA',
      'POST_NOTIFICATIONS',
      'RECEIVE_BOOT_COMPLETED',
      'VIBRATE',
    ],
  },
  plugins: [
    'expo-router',
    [
      'expo-notifications',
      {
        icon: './assets/notification-icon.png',
        color: '#2D6A4F',
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission:
          'Permita acesso à galeria para enviar fotos de plantas para identificação e diagnóstico.',
        cameraPermission:
          'Permita acesso à câmera para fotografar suas plantas e folhas.',
      },
    ],
    [
      'expo-build-properties',
      {
        android: {
          // Permite conectar ao home server via HTTP na rede local / Tailscale (ex: http://192.168.1.50:3333)
          usesCleartextTraffic: true,
        },
      },
    ],
  ],
  extra: {
    apiUrl: process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.50:3333',
    ...(easProjectId ? { eas: { projectId: easProjectId } } : {}),
  },
});
