export interface SeedSymptom {
  slug: string;
  label: string;
  plant_part: 'folhas' | 'caule' | 'raiz' | 'solo' | 'flores' | 'geral';
  description: string;
}

export interface SeedSymptomLink {
  symptom_slug: string;
  disease_slug: string;
  weight: number;
}

export const SEED_SYMPTOMS: SeedSymptom[] = [
  // Folhas
  { slug: 'folhas-amarelas-base', label: 'Folhas amarelando da base para o topo', plant_part: 'folhas', description: 'Folhas mais antigas ficam amarelas e caem rapidamente.' },
  { slug: 'folhas-murchas-solo-umido', label: 'Folhas murchas mesmo com a terra molhada', plant_part: 'folhas', description: 'Sinal clássico de sufocamento ou podridão das raízes.' },
  { slug: 'folhas-murchas-solo-seco', label: 'Folhas murchas/caídas com terra bem seca', plant_part: 'folhas', description: 'Perda de turgor por sede ou solo hidrofóbico.' },
  { slug: 'pontas-secas-marrons', label: 'Pontas ou bordas secas e marrons', plant_part: 'folhas', description: 'Extremidades ressecadas mantendo centro verde.' },
  { slug: 'manchas-marrons-halo-amarelo', label: 'Manchas marrons/pretas com borda amarela', plant_part: 'folhas', description: 'Lesões arredondadas que crescem com halo amarelado.' },
  { slug: 'manchas-esbranquicadas-sol', label: 'Manchas bege/secas do lado virado para o sol', plant_part: 'folhas', description: 'Aspecto queimado tipo papel nas folhas mais expostas.' },
  { slug: 'po-branco-folhas', label: 'Pó branco parecido com talco/farinha nas folhas', plant_part: 'folhas', description: 'Camada pulverulenta esbranquiçada sobre folhas e brotos.' },
  { slug: 'pustulas-laranja-verso', label: 'Bolinhas alaranjadas/ferrugem no verso da folha', plant_part: 'folhas', description: 'Pústulas que soltam pó cor de ferrugem ao toque.' },
  { slug: 'fuligem-preta-folhas', label: 'Camada preta tipo fuligem/carvão sobre as folhas', plant_part: 'folhas', description: 'Pó preto que sai ao passar pano úmido.' },
  { slug: 'teias-finas-pontilhado', label: 'Teias muito finas e folhas salpicadas/empoeiradas', plant_part: 'folhas', description: 'Teias delicadas entre folhas e aspecto desbotado/pontilhado.' },
  { slug: 'nervuras-verdes-folha-amarela', label: 'Folhas novas amarelas com nervuras verdes', plant_part: 'folhas', description: 'Clorose típica de deficiência de ferro/micronutrientes.' },
  { slug: 'folhas-grudentas-melada', label: 'Folhas brilhantes e pegajosas (melada)', plant_part: 'folhas', description: 'Secreção doce deixada por pragas sugadoras.' },
  { slug: 'folhas-enroladas-deformadas', label: 'Brotos ou folhas novas enroladas/deformadas', plant_part: 'folhas', description: 'Folhas recém-nascidas crescendo tortas ou enrugadas.' },
  { slug: 'estrias-prateadas-mosquinha', label: 'Estrias prateadas ou mosquinhas brancas voando', plant_part: 'folhas', description: 'Pequenas moscas brancas voam ao encostar na planta.' },
  { slug: 'folhas-translucidas-derretendo', label: 'Mancha aquosa/mole espalhando rápido com cheiro ruim', plant_part: 'folhas', description: 'Tecido amolecendo e escurecendo em poucas horas.' },
  { slug: 'queimadura-apos-adubar', label: 'Folhas queimaram/caíram logo após adubar', plant_part: 'folhas', description: 'Sintoma súbito depois da aplicação de fertilizante.' },

  // Caule & Pragas visíveis
  { slug: 'caule-mole-escurecido', label: 'Caule ou base mole, escuro ou apodrecido', plant_part: 'caule', description: 'Base cedendo ao apertar com os dedos.' },
  { slug: 'algodao-branco-caule', label: 'Massinhas brancas tipo algodão no caule/folhas', plant_part: 'caule', description: 'Flocos algodonosos nas axilas e verso das folhas.' },
  { slug: 'casquinhas-marrons-caule', label: 'Casquinhas/bolinhas marrons coladas ao caule', plant_part: 'caule', description: 'Pequenas escamas firmes grudadas em ramos e nervuras.' },
  { slug: 'bichinhos-verdes-pretos-brotos', label: 'Colônia de bichinhos verdes/pretos nos brotos', plant_part: 'caule', description: 'Insetos minúsculos concentrados nas pontas e flores.' },
  { slug: 'caule-esticado-fino', label: 'Caule esticado, fino e inclinado buscando janela', plant_part: 'caule', description: 'Crescimento alongado e fraco com folhas espaçadas.' },

  // Raiz e Solo
  { slug: 'raizes-pretas-cheiro-podre', label: 'Raízes pretas/moles ou cheiro de podre no vaso', plant_part: 'raiz', description: 'Raízes se soltando e odor de decomposição.' },
  { slug: 'raizes-saindo-furo-vaso', label: 'Raízes saindo pelos furos embaixo do vaso', plant_part: 'raiz', description: 'Sinal de vaso pequeno / raízes apertadas.' },
  { slug: 'mofo-branco-terra', label: 'Mofo branco felpudo na superfície da terra', plant_part: 'solo', description: 'Camada branca sobre o substrato úmido.' },
  { slug: 'mosquitinhos-pretos-terra', label: 'Mosquitinhos pretos andando e voando na terra', plant_part: 'solo', description: 'Pequenos insetos escuros próximos ao substrato.' },
  { slug: 'crosta-branca-sais-solo', label: 'Crosta branca dura de sais na terra/vaso', plant_part: 'solo', description: 'Acúmulo mineral típico de excesso de adubo ou água dura.' },

  // Geral / Flores
  { slug: 'crescimento-parado-sem-flores', label: 'Crescimento travado há meses ou sem flores', plant_part: 'geral', description: 'Planta não lança folhas novas nem floresce.' },
  { slug: 'formigas-na-planta', label: 'Muitas formigas andando pela planta', plant_part: 'geral', description: 'Formigas costumam proteger cochonilhas e pulgões pela melada.' },
];

export const SEED_SYMPTOM_LINKS: SeedSymptomLink[] = [
  // Podridão radicular
  { symptom_slug: 'folhas-murchas-solo-umido', disease_slug: 'podridao-radicular', weight: 3.0 },
  { symptom_slug: 'raizes-pretas-cheiro-podre', disease_slug: 'podridao-radicular', weight: 3.0 },
  { symptom_slug: 'caule-mole-escurecido', disease_slug: 'podridao-radicular', weight: 2.5 },
  { symptom_slug: 'folhas-amarelas-base', disease_slug: 'podridao-radicular', weight: 1.8 },
  { symptom_slug: 'mofo-branco-terra', disease_slug: 'podridao-radicular', weight: 1.0 },

  // Podridão bacteriana
  { symptom_slug: 'folhas-translucidas-derretendo', disease_slug: 'podridao-bacteriana-caule', weight: 3.0 },
  { symptom_slug: 'caule-mole-escurecido', disease_slug: 'podridao-bacteriana-caule', weight: 2.2 },

  // Desidratação severa
  { symptom_slug: 'folhas-murchas-solo-seco', disease_slug: 'desidratacao-severa', weight: 3.0 },
  { symptom_slug: 'pontas-secas-marrons', disease_slug: 'desidratacao-severa', weight: 1.4 },

  // Cochonilha farinhenta
  { symptom_slug: 'algodao-branco-caule', disease_slug: 'cochonilha-farinhenta', weight: 3.0 },
  { symptom_slug: 'folhas-grudentas-melada', disease_slug: 'cochonilha-farinhenta', weight: 1.5 },
  { symptom_slug: 'formigas-na-planta', disease_slug: 'cochonilha-farinhenta', weight: 1.2 },

  // Cochonilha de carapaça
  { symptom_slug: 'casquinhas-marrons-caule', disease_slug: 'cochonilha-carapaca', weight: 3.0 },
  { symptom_slug: 'folhas-grudentas-melada', disease_slug: 'cochonilha-carapaca', weight: 1.5 },
  { symptom_slug: 'formigas-na-planta', disease_slug: 'cochonilha-carapaca', weight: 1.2 },

  // Pulgões
  { symptom_slug: 'bichinhos-verdes-pretos-brotos', disease_slug: 'pulgoes', weight: 3.0 },
  { symptom_slug: 'folhas-enroladas-deformadas', disease_slug: 'pulgoes', weight: 1.8 },
  { symptom_slug: 'folhas-grudentas-melada', disease_slug: 'pulgoes', weight: 1.5 },
  { symptom_slug: 'formigas-na-planta', disease_slug: 'pulgoes', weight: 1.4 },

  // Ácaro-rajado
  { symptom_slug: 'teias-finas-pontilhado', disease_slug: 'acaro-rajado', weight: 3.0 },
  { symptom_slug: 'pontas-secas-marrons', disease_slug: 'acaro-rajado', weight: 0.8 },

  // Oídio
  { symptom_slug: 'po-branco-folhas', disease_slug: 'oidio', weight: 3.0 },
  { symptom_slug: 'folhas-enroladas-deformadas', disease_slug: 'oidio', weight: 1.0 },

  // Mancha foliar
  { symptom_slug: 'manchas-marrons-halo-amarelo', disease_slug: 'mancha-foliar-fungica', weight: 3.0 },

  // Ferrugem
  { symptom_slug: 'pustulas-laranja-verso', disease_slug: 'ferrugem', weight: 3.0 },

  // Fumagina
  { symptom_slug: 'fuligem-preta-folhas', disease_slug: 'fumagina', weight: 3.0 },
  { symptom_slug: 'folhas-grudentas-melada', disease_slug: 'fumagina', weight: 1.3 },

  // Mosca-branca / Tripes
  { symptom_slug: 'estrias-prateadas-mosquinha', disease_slug: 'mosca-branca-tripes', weight: 3.0 },
  { symptom_slug: 'folhas-grudentas-melada', disease_slug: 'mosca-branca-tripes', weight: 1.0 },

  // Fungus gnats
  { symptom_slug: 'mosquitinhos-pretos-terra', disease_slug: 'fungus-gnats', weight: 3.0 },
  { symptom_slug: 'mofo-branco-terra', disease_slug: 'fungus-gnats', weight: 1.0 },

  // Deficiência nutricional
  { symptom_slug: 'nervuras-verdes-folha-amarela', disease_slug: 'clorose-deficiencia-nutricional', weight: 3.0 },
  { symptom_slug: 'folhas-amarelas-base', disease_slug: 'clorose-deficiencia-nutricional', weight: 1.5 },
  { symptom_slug: 'crescimento-parado-sem-flores', disease_slug: 'clorose-deficiencia-nutricional', weight: 2.0 },

  // Queimadura solar
  { symptom_slug: 'manchas-esbranquicadas-sol', disease_slug: 'queimadura-solar', weight: 3.0 },

  // Estiolamento / Falta de luz
  { symptom_slug: 'caule-esticado-fino', disease_slug: 'estiolamento-falta-luz', weight: 3.0 },
  { symptom_slug: 'crescimento-parado-sem-flores', disease_slug: 'estiolamento-falta-luz', weight: 1.5 },

  // Mofo substrato
  { symptom_slug: 'mofo-branco-terra', disease_slug: 'mofo-substrato', weight: 3.0 },

  // Queimadura por adubo
  { symptom_slug: 'queimadura-apos-adubar', disease_slug: 'queimadura-adubo', weight: 3.0 },
  { symptom_slug: 'crosta-branca-sais-solo', disease_slug: 'queimadura-adubo', weight: 2.2 },
  { symptom_slug: 'pontas-secas-marrons', disease_slug: 'queimadura-adubo', weight: 1.2 },

  // Baixa umidade do ar
  { symptom_slug: 'pontas-secas-marrons', disease_slug: 'baixa-umidade-ar', weight: 2.2 },

  // Vaso apertado
  { symptom_slug: 'raizes-saindo-furo-vaso', disease_slug: 'vaso-apertado-rootbound', weight: 3.0 },
  { symptom_slug: 'crescimento-parado-sem-flores', disease_slug: 'vaso-apertado-rootbound', weight: 1.4 },
  { symptom_slug: 'folhas-murchas-solo-seco', disease_slug: 'vaso-apertado-rootbound', weight: 1.0 },
];
