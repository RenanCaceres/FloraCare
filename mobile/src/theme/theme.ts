export const colors = {
  // Brand Botanical Palette
  primary: '#1B4332',        // Deep Forest Emerald
  primaryLight: '#2D6A4F',   // Lush Leaf Green
  primarySoft: '#40916C',    // Vibrant Botanical Green
  primaryPale: '#D8F3DC',    // Soft Mint Tint
  primaryMuted: '#EBF5EE',   // Ultra-light Mint Surface

  // Neutrals
  background: '#F5F7F4',     // Warm Botanical Off-White
  surface: '#FFFFFF',
  surfaceAlt: '#EEF2EC',
  border: '#DCE4DA',
  text: '#16251C',
  textSecondary: '#4F6356',
  textMuted: '#7B8F82',

  // Watering & Health Semantic Colors
  water: '#0284C7',
  waterBg: '#E0F2FE',

  danger: '#C93B3B',
  dangerBg: '#FEECEC',

  warning: '#C97A10',
  warningBg: '#FEF3DC',

  success: '#1E7E4E',
  successBg: '#E3F6EC',

  info: '#4B5563',
  infoBg: '#F3F4F6',

  white: '#FFFFFF',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
};

export const radius = {
  sm: 8,
  md: 14,
  lg: 18,
  xl: 24,
  full: 999,
};

export const shadow = {
  card: {
    shadowColor: '#0F2A1D',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
};

export const LIGHT_LABELS: Record<string, string> = {
  sol_pleno: 'Sol Pleno',
  meia_sombra: 'Meia-Sombra',
  luz_indireta: 'Luz Indireta',
  sombra: 'Sombra',
};

export const HUMIDITY_LABELS: Record<string, string> = {
  baixa: 'Umidade Baixa',
  media: 'Umidade Média',
  alta: 'Umidade Alta',
};

export const CATEGORY_LABELS: Record<string, string> = {
  folhagem: 'Folhagem',
  flor: 'Flor',
  suculenta: 'Suculenta',
  cacto: 'Cacto',
  orquidea: 'Orquídea',
  erva: 'Erva / Tempero',
  frutifera: 'Frutífera / Horta',
  trepadeira: 'Trepadeira / Pendente',
  palmeira: 'Palmeira',
};

export const HEALTH_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  saudavel: { label: 'Saudável', color: colors.success, bg: colors.successBg },
  atencao: { label: 'Atenção', color: colors.warning, bg: colors.warningBg },
  doente: { label: 'Doente', color: '#D9534F', bg: '#FDECEC' },
  critico: { label: 'Crítico / Risco', color: colors.danger, bg: colors.dangerBg },
};
