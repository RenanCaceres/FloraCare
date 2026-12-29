export interface SeedFertilizer {
  slug: string;
  name: string;
  npk_ratio: string;
  type: 'organico' | 'mineral' | 'organomineral' | 'foliar' | 'enraizador';
  target_categories: string[];
  purpose: string;
  dosage: string;
  frequency_days: number;
  application_method: string;
  warnings: string;
  best_seasons: string;
}

export const SEED_FERTILIZERS: SeedFertilizer[] = [
  {
    slug: 'npk-10-10-10',
    name: 'NPK 10-10-10 (Manutenção Equilibrada)',
    npk_ratio: '10-10-10',
    type: 'mineral',
    target_categories: ['folhagem', 'trepadeira', 'palmeira', 'flor'],
    purpose: 'Manutenção geral equilibrada de folhas, raízes e vigor para quase todas as plantas ornamentais.',
    dosage: 'Granulado: 1 colher de chá rasa para vaso médio (ou líquido conforme fabricante, ~5 ml/L).',
    frequency_days: 30,
    application_method: 'Espalhe longe do caule (próximo à borda do vaso) com o solo levemente úmido e regue em seguida.',
    warnings: 'Nunca encoste os grânulos no caule nem aplique em solo esturricado — risco de queimar raízes.',
    best_seasons: 'Primavera e Verão (reduzir pela metade no Inverno)'
  },
  {
    slug: 'npk-4-14-8',
    name: 'NPK 4-14-8 (Floração e Frutificação)',
    npk_ratio: '4-14-8',
    type: 'mineral',
    target_categories: ['flor', 'frutifera', 'suculenta'],
    purpose: 'Rico em Fósforo (P) e Potássio (K) para estimular botões florais, flores duradouras e frutos saborosos.',
    dosage: '1 colher de chá rasa por vaso médio ou líquido diluído em água de rega.',
    frequency_days: 20,
    application_method: 'Aplicar na borda do vaso e regar logo após, principalmente antes e durante a floração.',
    warnings: 'Evite superdosagem; em plantas recém-doentes aguarde recuperação.',
    best_seasons: 'Pré-floração, Primavera e Verão'
  },
  {
    slug: 'npk-20-5-5',
    name: 'NPK 20-5-5 / Adubo para Folhagens',
    npk_ratio: '20-5-5',
    type: 'mineral',
    target_categories: ['folhagem', 'trepadeira', 'palmeira'],
    purpose: 'Alto teor de Nitrogênio para folhas mais verdes, grandes, brilhantes e brotação rápida.',
    dosage: 'Seguir rótulo (geralmente 5 ml por litro de água se líquido).',
    frequency_days: 30,
    application_method: 'Diluir na água da rega e aplicar no solo úmido.',
    warnings: 'Excesso de nitrogênio deixa brotos muito macios, atraindo pulgões e inibindo flores.',
    best_seasons: 'Primavera e Verão'
  },
  {
    slug: 'humus-de-minhoca',
    name: 'Húmus de Minhoca',
    npk_ratio: 'Orgânico (~1.5-1-1 + micro)',
    type: 'organico',
    target_categories: ['folhagem', 'erva', 'flor', 'trepadeira', 'frutifera', 'palmeira'],
    purpose: 'Adubo orgânico seguro e completo: melhora a estrutura da terra, nutre lentamente e NÃO queima raízes. Ideal para temperos e ervas!',
    dosage: '2 a 4 colheres de sopa por vaso médio (ou 20% da mistura no replantio).',
    frequency_days: 30,
    application_method: 'Espalhe uma camada fina sobre o substrato e incorpore levemente com um garfo antes de regar.',
    warnings: 'Excelente margem de segurança; apenas evite exagerar a ponto de compactar o solo.',
    best_seasons: 'O ano inteiro'
  },
  {
    slug: 'bokashi',
    name: 'Bokashi (Adubo Orgânico Fermentado)',
    npk_ratio: 'Orgânico (~3-2-2 + microrganismos)',
    type: 'organico',
    target_categories: ['folhagem', 'erva', 'flor', 'frutifera', 'trepadeira', 'orquidea', 'suculenta'],
    purpose: 'Superalimento japonês rico em macro/micronutrientes e microrganismos benéficos que aumentam a imunidade contra fungos.',
    dosage: '1 colher de chá para vasos pequenos, 1 colher de sopa para vasos médios.',
    frequency_days: 30,
    application_method: 'Coloque nas bordas do vaso (longe do caule) e cubra com pouca terra ou regue.',
    warnings: 'Pode formar uma fina penugem branca benéfica de fermentação nos primeiros dias — é normal! Mantenha longe de cães (eles costumam gostar do cheiro).',
    best_seasons: 'O ano inteiro'
  },
  {
    slug: 'torta-mamona-farinha-osso',
    name: 'Torta de Mamona + Farinha de Osso',
    npk_ratio: 'Orgânico (Alto N + P + Cálcio)',
    type: 'organico',
    target_categories: ['flor', 'frutifera', 'folhagem', 'suculenta'],
    purpose: 'Combinação clássica brasileira: nitrogênio orgânico da mamona + fósforo e cálcio da farinha de osso para raízes fortes e flores exuberantes.',
    dosage: '1 colher de sopa da mistura para vaso médio.',
    frequency_days: 45,
    application_method: 'Enterre levemente na borda do vaso para evitar cheiro e acelerar absorção.',
    warnings: 'ATENÇÃO PETS: Torta de mamona pura é TÓXICA se ingerida por cães! Em casas com cachorros, substitua por Bokashi ou torta de algodão + farinha de osso.',
    best_seasons: 'Primavera, Verão e Outono'
  },
  {
    slug: 'adubo-orquideas-20-20-20',
    name: 'Adubo para Orquídeas (Manutenção 20-20-20)',
    npk_ratio: '20-20-20',
    type: 'foliar',
    target_categories: ['orquidea'],
    purpose: 'Nutrição hidrossolúvel sem ureia, absorvida rapidamente pelas raízes aéreas e folhas de orquídeas epífitas.',
    dosage: '1 grama (1/2 colher de café rasa) diluído em 1 litro de água.',
    frequency_days: 15,
    application_method: 'Regue a orquídea com água limpa primeiro, depois borrife/regue a solução nas raízes no início da manhã ou fim da tarde.',
    warnings: 'Nunca use adubo forte sob sol quente nem borrife sobre flores abertas (mancha e derruba as flores).',
    best_seasons: 'O ano inteiro (alternar com 9-45-15 antes da época de floração)'
  },
  {
    slug: 'adubo-cactos-suculentas',
    name: 'Adubo para Cactos e Suculentas',
    npk_ratio: '4-8-8 / 3-6-6',
    type: 'mineral',
    target_categories: ['cacto', 'suculenta'],
    purpose: 'Fórmula com baixo nitrogênio e mais fósforo/potássio para manter rosetas compactas, cores vivas e raízes resistentes sem amolecer a planta.',
    dosage: 'Seguir rótulo (geralmente 5 a 10 gotas por litro de água, sempre diluído).',
    frequency_days: 45,
    application_method: 'Regar apenas no substrato, evitando molhar as folhas da roseta.',
    warnings: 'Suspenda totalmente no inverno (dormência) para evitar crescimento fraco.',
    best_seasons: 'Primavera e Verão'
  },
  {
    slug: 'quelato-ferro-foliar',
    name: 'Adubo Foliar com Micronutrientes (Quelato de Ferro)',
    npk_ratio: 'Micro (Fe, Mg, Mn, Zn, B)',
    type: 'foliar',
    target_categories: ['folhagem', 'palmeira', 'flor', 'frutifera', 'erva'],
    purpose: 'Corrige rapidamente clorose férrica (folhas novas amareladas com nervuras verdes) e devolve o verde intenso.',
    dosage: 'Conforme rótulo (normalmente 2 a 5 ml por litro de água).',
    frequency_days: 20,
    application_method: 'Pulverize suavemente na face superior e inferior das folhas ao entardecer (nunca no sol) ou aplique no solo.',
    warnings: 'Não aplicar em folhas aveludadas (violetas) nem sob sol direto.',
    best_seasons: 'Quando houver sinais de clorose ou a cada 60 dias preventivamente'
  },
  {
    slug: 'biofertilizante-liquido',
    name: 'Biofertilizante Líquido (Chorume de Composteira)',
    npk_ratio: 'Orgânico completo',
    type: 'organico',
    target_categories: ['erva', 'folhagem', 'frutifera', 'flor', 'trepadeira'],
    purpose: 'Nutrição líquida orgânica de absorção rápida e cheia de vida microbiana, excelente para hortas e ervas em vaso.',
    dosage: 'SEMPRE DILUIR: 1 parte de biofertilizante para 10 partes de água (1:10).',
    frequency_days: 15,
    application_method: 'Regue diretamente no substrato já levemente umedecido.',
    warnings: 'Nunca use puro — a alta concentração de sais orgânicos pode queimar raízes.',
    best_seasons: 'O ano inteiro'
  },
  {
    slug: 'enraizador-vitamina-b1',
    name: 'Enraizador / Vitamina B1 (Recuperação & Mudas)',
    npk_ratio: 'Bioestimulante + B1 + P',
    type: 'enraizador',
    target_categories: ['folhagem', 'flor', 'orquidea', 'suculenta', 'trepadeira', 'erva', 'frutifera'],
    purpose: 'Reduz o choque de transplante, estimula novas raízes após podridão radicular e acelera pegamento de estacas.',
    dosage: 'Conforme fabricante (em média 5 ml por litro de água).',
    frequency_days: 15,
    application_method: 'Regar o substrato após o replantio ou mergulhar base de mudas por 15 minutos.',
    warnings: 'É um bioestimulante auxiliar — não substitui a adubação NPK completa a longo prazo.',
    best_seasons: 'Em replantios, resgates e propagação'
  },
  {
    slug: 'esterco-bovino-curtido',
    name: 'Esterco Bovino Bem Curtido',
    npk_ratio: 'Orgânico (~1-0.5-1)',
    type: 'organico',
    target_categories: ['frutifera', 'erva', 'flor'],
    purpose: 'Enriquece vasos maiores (tomate, pimenta, hibisco, ervas) com matéria orgânica duradoura.',
    dosage: '10% a 20% na preparação do substrato ou cobertura leve de 2 colheres/vaso.',
    frequency_days: 60,
    application_method: 'Misturar à terra do vaso (preferencialmente em áreas externas/varandas).',
    warnings: 'Precisa estar 100% CURTIDO (sem cheiro forte e frio ao toque); esterco fresco fermenta e queima raízes.',
    best_seasons: 'Preparo de vasos e manutenção trimestral'
  }
];
