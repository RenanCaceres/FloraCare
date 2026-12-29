export interface SeedDisease {
  slug: string;
  name: string;
  scientific_name: string;
  category:
    | 'fungo'
    | 'bacteria'
    | 'virus'
    | 'praga'
    | 'estresse_hidrico'
    | 'estresse_luminoso'
    | 'deficiencia_nutricional'
    | 'substrato';
  severity: 'baixa' | 'media' | 'alta' | 'critica';
  is_dying_risk: number;
  urgency_hours: number;
  affected_parts: string[];
  description: string;
  causes: string[];
  visual_signs: string[];
  rescue_steps: string[];
  organic_treatments: string[];
  chemical_treatments: string[];
  prevention_tips: string[];
  recommended_fertilizer_note: string;
}

export const SEED_DISEASES: SeedDisease[] = [
  {
    slug: 'podridao-radicular',
    name: 'Podridão Radicular (Excesso de Rega)',
    scientific_name: 'Pythium / Phytophthora / Fusarium spp.',
    category: 'estresse_hidrico',
    severity: 'critica',
    is_dying_risk: 1,
    urgency_hours: 24,
    affected_parts: ['raiz', 'caule', 'folhas', 'solo'],
    description: 'Causa número 1 de morte em plantas domésticas. O excesso de água expulsa o oxigênio do solo, sufoca as raízes e permite que fungos apodreçam a planta de baixo para cima.',
    causes: [
      'Regas frequentes demais antes do substrato secar',
      'Vaso sem furo de drenagem ou água acumulada no pratinho',
      'Substrato velho, compacto ou argiloso demais'
    ],
    visual_signs: [
      'Folhas murchas mesmo com a terra molhada',
      'Folhas amarelando rapidamente da base para o topo',
      'Caule mole, escurecido ou com cheiro de podre',
      'Raízes marrons/pretas, viscosas e que se desmancham ao puxar'
    ],
    rescue_steps: [
      'Retire a planta do vaso IMEDIATAMENTE e remova toda a terra encharcada.',
      'Lave suavemente as raízes em água corrente para inspecionar o que está saudável (firme e claro).',
      'Com tesoura esterilizada em álcool 70%, corte TODAS as raízes podres (pretas/moles) e partes moles do caule.',
      'Polvilhe canela em pó nos cortes (fungicida natural) ou mergulhe as raízes por 15 min em água + água oxigenada 10 vol (1 colher de sopa por litro).',
      'Replante em vaso LIMPO com furo de drenagem e substrato NOVO, bem leve e aerado.',
      'Não regue nos primeiros 2-3 dias (em suculentas, espere 5-7 dias) e deixe em luz indireta ventilada.'
    ],
    organic_treatments: [
      'Canela em pó nos cortes radiculares',
      'Solução de água oxigenada 10 vol (15 ml por litro de água) na primeira rega de recuperação',
      'Extrato de própolis ou chá de camomila frio no substrato'
    ],
    chemical_treatments: [
      'Fungicida sistêmico de uso jardinagem amadora (apenas se o ataque fúngico persistir)'
    ],
    prevention_tips: [
      'Faça sempre o teste do dedo (2-3 cm no solo) antes de regar',
      'Use vasos com furos e camada de drenagem',
      'Nunca deixe água acumulada no pratinho por mais de 15 minutos'
    ],
    recommended_fertilizer_note: 'NÃO ADUBE agora! Adubo queima raízes debilitadas. Aguarde 30 dias até surgirem folhas novas e use apenas enraizador (Vitamina B1) se necessário.'
  },
  {
    slug: 'desidratacao-severa',
    name: 'Desidratação Severa (Falta de Água)',
    scientific_name: 'Estresse Hídrico Agudo',
    category: 'estresse_hidrico',
    severity: 'alta',
    is_dying_risk: 1,
    urgency_hours: 12,
    affected_parts: ['folhas', 'caule', 'solo'],
    description: 'A planta perdeu turgor celular por falta prolongada de água ou porque o substrato ficou hidrofóbico (tão seco que a água escorre pelas laterais sem molhar as raízes).',
    causes: [
      'Intervalo de rega longo demais para a espécie ou época quente',
      'Substrato muito seco que repeliu a água (solo hidrofóbico)',
      'Raízes apertadas demais no vaso (rootbound) sem terra para reter umidade'
    ],
    visual_signs: [
      'Folhas caídas, murchas, enroladas ou quebradiças',
      'Substrato esturricado e soltando das bordas do vaso',
      'Bordas e pontas secas/marrons em várias folhas'
    ],
    rescue_steps: [
      'Faça rega por IMERSÃO: coloque o vaso em uma bacia com água (até metade da altura do vaso) por 20 a 30 minutos até parar de sair bolhas.',
      'Retire da bacia e deixe escorrer completamente o excesso.',
      'Coloque a planta em local iluminado SEM sol direto por 48h para reduzir transpiração.',
      'Após 24h, corte apenas folhas totalmente secas/crocantes que não recuperaram.'
    ],
    organic_treatments: [
      'Reidratação lenta por imersão + borrifar água ao redor (se não for planta de folha aveludada)'
    ],
    chemical_treatments: ['Não requer produtos químicos'],
    prevention_tips: [
      'Ajuste o intervalo de rega no app para menos dias',
      'Verifique se a planta precisa de um vaso um pouco maior'
    ],
    recommended_fertilizer_note: 'NÃO adube com solo seco (queima raízes). Hidrate primeiro e só adube após 7-10 dias com a planta recuperada.'
  },
  {
    slug: 'cochonilha-farinhenta',
    name: 'Cochonilha Farinhenta (Algodonosa)',
    scientific_name: 'Planococcus citri / Pseudococcidae',
    category: 'praga',
    severity: 'media',
    is_dying_risk: 0,
    urgency_hours: 48,
    affected_parts: ['folhas', 'caule', 'flores', 'raiz'],
    description: 'Praga sugadora muito comum que parece pequenos flocos de algodão branco nas axilas das folhas, caules e brotos. Enfraquece a planta e atrai formigas e fumagina.',
    causes: [
      'Ambiente abafado com pouca circulação de ar',
      'Planta debilitada por excesso de nitrogênio ou pouca luz',
      'Contágio vindo de outra planta próxima'
    ],
    visual_signs: [
      'Massinhas brancas com aspecto de algodão/farinha nos caules e verso das folhas',
      'Substância pegajosa (melada) brilhando nas folhas',
      'Formigas andando constantemente pela planta',
      'Brotos novos deformados ou amarelados'
    ],
    rescue_steps: [
      'ISOLAMENTO: afaste imediatamente a planta das outras para não espalhar.',
      'Limpe manualmente os focos visíveis com cotonete umedecido em álcool 70% (ou álcool isopropílico).',
      'Aplique pulverização de óleo de neem + sabão neutro em toda a planta (inclusive verso das folhas), sempre no fim da tarde sem sol.',
      'Repita a aplicação a cada 7 dias por 3 semanas para eliminar ovos que eclodirem.'
    ],
    organic_treatments: [
      'Óleo de Neem (5 ml) + detergente neutro (2 ml) diluídos em 1 litro de água',
      'Cotonete com álcool 70% diretamente sobre os focos',
      'Sabão de potássio (inseticida orgânico)'
    ],
    chemical_treatments: [
      'Inseticida sistêmico para jardinagem amadora (em infestações graves ou cochonilha de raiz)'
    ],
    prevention_tips: [
      'Inspecione plantas novas por 15 dias em quarentena antes de juntar às demais',
      'Mantenha boa ventilação e luz adequada'
    ],
    recommended_fertilizer_note: 'Evite excesso de nitrogênio (brotações muito moles atraem pragas). Use Bokashi ou adubação equilibrada após controlar a praga.'
  },
  {
    slug: 'cochonilha-carapaca',
    name: 'Cochonilha de Carapaça (Escama)',
    scientific_name: 'Coccidae / Diaspididae',
    category: 'praga',
    severity: 'media',
    is_dying_risk: 0,
    urgency_hours: 48,
    affected_parts: ['caule', 'folhas'],
    description: 'Insetos sugadores protegidos por uma casquinha marrom/bege colada aos caules e nervuras das folhas, parecendo pequenas verrugas.',
    causes: [
      'Pouca ventilação e estresse ambiental',
      'Contágio por vento, formigas ou plantas recém-chegadas'
    ],
    visual_signs: [
      'Casquinhas/bolinhas marrons ou bege aderidas firmemente a caules e nervuras',
      'Folhas grudentas e surgimento de fuligem preta (fumagina)',
      'Amarelamento localizado onde há muitas escamas'
    ],
    rescue_steps: [
      'Isole a planta das demais.',
      'Remova as carapaças manualmente com pano macio ou escova de dentes macia umedecida em água com sabão neutro (o óleo sozinho tem dificuldade de penetrar a casca dura).',
      'Pulverize óleo mineral ou óleo de neem ao entardecer para sufocar ninfas jovens.',
      'Repita em 7 e 14 dias.'
    ],
    organic_treatments: [
      'Remoção mecânica + solução de óleo de neem com sabão neutro',
      'Óleo mineral agrícola (diluído conforme rótulo, longe do sol)'
    ],
    chemical_treatments: [
      'Inseticida de jardinagem amadora para cochonilhas'
    ],
    prevention_tips: [
      'Limpe periodicamente folhas e caules com pano úmido',
      'Controle formigas doceiras que transportam cochonilhas'
    ],
    recommended_fertilizer_note: 'Mantenha nutrição equilibrada; plantas bem nutridas com potássio têm paredes celulares mais resistentes.'
  },
  {
    slug: 'pulgoes',
    name: 'Pulgões (Afídeos)',
    scientific_name: 'Aphidoidea',
    category: 'praga',
    severity: 'media',
    is_dying_risk: 0,
    urgency_hours: 48,
    affected_parts: ['folhas', 'flores', 'caule'],
    description: 'Pequenos insetos verdes, pretos ou amarelos agrupados em colônias nos brotos tenros e botões florais, sugando a seiva.',
    causes: [
      'Brotos novos ricos em seiva (comum na primavera)',
      'Excesso de adubo nitrogenado',
      'Baixa presença de predadores naturais em apartamento'
    ],
    visual_signs: [
      'Agrupamentos de bichinhos minúsculos (verdes, pretos ou amarelos) nas pontas e botões',
      'Folhas novas enroladas, enrugadas ou deformadas',
      'Melada pegajosa e presença de formigas'
    ],
    rescue_steps: [
      'Dê um jato suave de água nos brotos para derrubar boa parte da colônia.',
      'Pulverize solução de sabão de potássio ou óleo de neem + detergente neutro no final da tarde.',
      'Repita a cada 4-5 dias até não ver mais nenhum pulgão.'
    ],
    organic_treatments: [
      'Calda de sabão neutro (1 colher de sopa por litro) ou sabão de potássio',
      'Óleo de Neem (5 ml/L) ao entardecer',
      'Infusão fria de alho ou folha de arruda (em plantas ornamentais)'
    ],
    chemical_treatments: [
      'Inseticida piretroide pronto-uso para jardinagem (evite em ervas comestíveis!)'
    ],
    prevention_tips: [
      'Inspecione ponteiros e botões florais semanalmente',
      'Em ervas comestíveis (manjericão, hortelã), use apenas sabão neutro ou óleo de neem e lave antes de consumir'
    ],
    recommended_fertilizer_note: 'Reduza adubos ricos em nitrogênio temporariamente e priorize adubação orgânica equilibrada.'
  },
  {
    slug: 'acaro-rajado',
    name: 'Ácaro-Rajado (Spider Mites)',
    scientific_name: 'Tetranychus urticae',
    category: 'praga',
    severity: 'alta',
    is_dying_risk: 1,
    urgency_hours: 24,
    affected_parts: ['folhas'],
    description: 'Aracnídeos microscópicos que proliferam em ambientes secos e quentes, formando teias muito finas e sugando clorofila até secar a planta.',
    causes: [
      'Ar muito seco e quente (ar-condicionado ou tempo seco)',
      'Poeira acumulada nas folhas',
      'Planta estressada por sede'
    ],
    visual_signs: [
      'Teias finíssimas entre folhas, pecíolos e pontas',
      'Folhas com aspecto empoeirado, pontilhado amarelado/prateado ("salpicado")',
      'Pontinhos minúsculos vermelhos/marrons se movendo no verso da folha'
    ],
    rescue_steps: [
      'ISOLAMENTO imediato! Ácaros espalham muito rápido pelo ar.',
      'Lave toda a planta (especialmente o VERSO das folhas) em água corrente no chuveiro/mangueira.',
      'Pulverize enxofre líquido (acaricida natural — não misture com óleo!) OU óleo de neem + sabão de potássio cobrindo todo o verso das folhas.',
      'Aumente a umidade ao redor da planta e repita o tratamento a cada 5 dias por 3 ciclos.'
    ],
    organic_treatments: [
      'Banho de água para quebrar teias + sabão de potássio + óleo de neem',
      'Enxofre solúvel (excelente acaricida; aguarde 15 dias entre usar enxofre e óleos!)'
    ],
    chemical_treatments: [
      'Acaricida específico de jardinagem amadora (inseticidas comuns NÃO matam ácaros!)'
    ],
    prevention_tips: [
      'Limpe as folhas regularmente e mantenha boa umidade ambiental',
      'Evite deixar plantas sensíveis (Calathea, Cróton, Rosa-do-Deserto) em seca prolongada'
    ],
    recommended_fertilizer_note: 'Suspenda adubação química durante o tratamento com enxofre/óleo; retome após 15 dias.'
  },
  {
    slug: 'oidio',
    name: 'Oídio (Mofo Branco nas Folhas)',
    scientific_name: 'Erysiphales (Podosphaera / Erysiphe spp.)',
    category: 'fungo',
    severity: 'media',
    is_dying_risk: 0,
    urgency_hours: 48,
    affected_parts: ['folhas', 'caule', 'flores'],
    description: 'Fungo superficial muito reconhecível por deixar uma camada parecida com farinha ou talco branco sobre folhas e ramos.',
    causes: [
      'Falta de ventilação e baixa insolação',
      'Umidade alta nas folhas combinada com noites frescas',
      'Molhar a folhagem ao entardecer/noite'
    ],
    visual_signs: [
      'Manchas de pó branco (parecendo talco ou farinha) na superfície das folhas',
      'Folhas novas torcidas, amarelando e caindo precocemente'
    ],
    rescue_steps: [
      'Remova e descarte no lixo (não na composteira) as folhas muito tomadas pelo pó branco.',
      'Melhore imediatamente a ventilação e a luminosidade da planta.',
      'Pulverize solução de leite cru/integral diluído (10% leite + 90% água) ou bicarbonato de sódio (1 colher de chá rasa + 1 colher de chá de óleo vegetal + gotas de detergente neutro em 1L de água) no fim da tarde.',
      'Repita semanalmente por 2-3 semanas e passe a regar SOMENTE no solo pela manhã.'
    ],
    organic_treatments: [
      'Solução de bicarbonato de sódio (3g/L) + sabão neutro (testar em 1 folha antes)',
      'Solução de leite 10% em água (ação antifúngica natural sob claridade)',
      'Enxofre molhável ou calda bordalesa leve'
    ],
    chemical_treatments: [
      'Fungicida cúprico (à base de cobre) pronto para uso'
    ],
    prevention_tips: [
      'Regue sempre pela manhã direto no substrato, sem molhar folhas',
      'Garanta circulação de ar entre os vasos'
    ],
    recommended_fertilizer_note: 'Evite excesso de nitrogênio; prefira adubo com potássio e cálcio para fortalecer as folhas.'
  },
  {
    slug: 'mancha-foliar-fungica',
    name: 'Mancha Foliar Fúngica / Antracnose / Cercosporiose',
    scientific_name: 'Colletotrichum / Cercospora / Septoria spp.',
    category: 'fungo',
    severity: 'alta',
    is_dying_risk: 0,
    urgency_hours: 48,
    affected_parts: ['folhas', 'caule'],
    description: 'Infecção fúngica ou bacteriana que cria manchas escuras (marrons ou pretas), frequentemente cercadas por uma borda (halo) amarela que cresce gradualmente.',
    causes: [
      'Folhas molhadas por muito tempo sem ventilação',
      'Respingos de água levando esporos do solo para as folhas',
      'Excesso de umidade no substrato enfraquecendo a imunidade'
    ],
    visual_signs: [
      'Manchas marrons ou pretas arredondadas com borda/halo amarelo ao redor',
      'Manchas que aumentam de tamanho ou se juntam secando a folha',
      'Às vezes centro da mancha cai deixando furo'
    ],
    rescue_steps: [
      'Corte as folhas infectadas com tesoura esterilizada em álcool 70% (limpe a lâmina entre cortes para não espalhar esporos!).',
      'PARE de borrifar água nas folhas e regue apenas no solo pela manhã.',
      'Aplique fungicida cúprico (calda bordalesa) ou extrato de canela/própolis nas folhas restantes.',
      'Aumente a circulação de ar e verifique se as raízes não estão encharcadas.'
    ],
    organic_treatments: [
      'Calda bordalesa / oxicloreto de cobre (aceito na agricultura orgânica)',
      'Chá de cavalinha ou extrato de própolis diluído'
    ],
    chemical_treatments: [
      'Fungicida cúprico pronto-uso para plantas ornamentais'
    ],
    prevention_tips: [
      'Mantenha folhagem seca à noite',
      'Retire folhas caídas sobre o substrato'
    ],
    recommended_fertilizer_note: 'Aguarde estabilizar a doença antes de adubar normalmente; reforço de potássio ajuda na resistência.'
  },
  {
    slug: 'ferrugem',
    name: 'Ferrugem das Plantas',
    scientific_name: 'Puccinia / Uromyces spp.',
    category: 'fungo',
    severity: 'media',
    is_dying_risk: 0,
    urgency_hours: 72,
    affected_parts: ['folhas', 'caule'],
    description: 'Fungo caracterizado por pequenas pústulas alaranjadas ou marrom-ferrugem, geralmente no verso das folhas, que soltam pó ao tocar.',
    causes: [
      'Alta umidade e condensação nas folhas',
      'Plantas muito juntas com pouca ventilação'
    ],
    visual_signs: [
      'Bolinhas/pústulas cor de ferrugem (laranja/marrom) no verso das folhas',
      'Manchas amareladas correspondentes na face superior',
      'Pó alaranjado solta nos dedos ao esfregar'
    ],
    rescue_steps: [
      'Retire e descarte todas as folhas com pústulas de ferrugem.',
      'Evite molhar as folhas nas regas.',
      'Pulverize calda bordalesa ou enxofre diluído (em hortelã/ervas, faça poda drástica renovadora e trate com bicarbonato suave).'
    ],
    organic_treatments: [
      'Calda bordalesa (plantas ornamentais)',
      'Solução de bicarbonato ou chá de cavalinha'
    ],
    chemical_treatments: [
      'Fungicida à base de cobre para jardinagem'
    ],
    prevention_tips: [
      'Espaçamento adequado e sol matinal para secar o orvalho'
    ],
    recommended_fertilizer_note: 'Após poda renovadora, aplique húmus de minhoca para estimular brotação saudável.'
  },
  {
    slug: 'fumagina',
    name: 'Fumagina (Fuligem Preta nas Folhas)',
    scientific_name: 'Capnodium spp.',
    category: 'fungo',
    severity: 'baixa',
    is_dying_risk: 0,
    urgency_hours: 72,
    affected_parts: ['folhas', 'caule'],
    description: 'Fungo preto parecido com fuligem ou carvão que cresce sobre a melada deixada por cochonilhas, pulgões ou mosca-branca. Bloqueia a fotossíntese.',
    causes: [
      'Infestação ativa ou recente de pragas sugadoras (cochonilha, pulgão, mosca-branca)'
    ],
    visual_signs: [
      'Camada preta tipo fuligem/carvão na parte de cima das folhas que sai ao passar pano úmido',
      'Presença de melada grudenta e insetos sugadores na mesma planta ou em plantas acima dela'
    ],
    rescue_steps: [
      'PRIMEIRO identifique e elimine a praga causadora (pulgão, cochonilha ou mosca-branca)!',
      'Limpe cuidadosamente todas as folhas com pano macio embebido em água morna e algumas gotas de sabão neutro.',
      'Aplique óleo de neem para prevenir retorno da praga.'
    ],
    organic_treatments: [
      'Limpeza com água + sabão neutro + óleo de neem contra a praga primária'
    ],
    chemical_treatments: ['Tratar apenas a praga sugadora se necessário'],
    prevention_tips: [
      'Eliminando cochonilhas e pulgões cedo, a fumagina não aparece'
    ],
    recommended_fertilizer_note: 'Pode manter adubação normal após limpar as folhas e controlar a praga.'
  },
  {
    slug: 'mosca-branca-tripes',
    name: 'Mosca-Branca ou Tripes',
    scientific_name: 'Bemisia tabaci / Thysanoptera',
    category: 'praga',
    severity: 'media',
    is_dying_risk: 0,
    urgency_hours: 48,
    affected_parts: ['folhas', 'flores'],
    description: 'Insetos muito pequenos que atacam o verso das folhas (mosca-branca voa em nuvem ao balançar a planta; tripes deixa riscos prateados e pontinhos pretos).',
    causes: [
      'Clima quente e seco',
      'Contágio externo por janelas ou mudas novas'
    ],
    visual_signs: [
      'Mosquinhas brancas minúsculas voando quando você toca na planta',
      'Estrias prateadas/bronzeadas e pontinhos pretos (fezes de tripes) nas folhas',
      'Folhas amareladas e sem brilho'
    ],
    rescue_steps: [
      'Isole a planta e dê um banho no verso das folhas.',
      'Coloque armadilhas adesivas amarelas (para mosca-branca) ou azuis (para tripes) perto do vaso.',
      'Pulverize óleo de neem + sabão de potássio no verso de todas as folhas a cada 5 dias (3 aplicações).'
    ],
    organic_treatments: [
      'Armadilha adesiva amarela/azul + óleo de neem + sabão de potássio'
    ],
    chemical_treatments: [
      'Inseticida de jardinagem amadora (somente em ornamentais)'
    ],
    prevention_tips: [
      'Armadilhas adesivas amarelas ajudam a monitorar cedo'
    ],
    recommended_fertilizer_note: 'Adubação equilibrada após controle.'
  },
  {
    slug: 'fungus-gnats',
    name: 'Fungus Gnats (Mosquitinho do Substrato)',
    scientific_name: 'Sciaridae',
    category: 'praga',
    severity: 'baixa',
    is_dying_risk: 0,
    urgency_hours: 96,
    affected_parts: ['solo', 'raiz'],
    description: 'Pequenos mosquitinhos pretos que ficam voando ao redor da terra úmida. Os adultos não machucam, mas as larvas no solo comem raízes finas de mudas jovens.',
    causes: [
      'Substrato constantemente úmido e rico em matéria orgânica em decomposição'
    ],
    visual_signs: [
      'Mosquitinhos escuros pequenos andando na terra e voando ao regar',
      'Sinal de alerta de que o solo está ficando úmido demais'
    ],
    rescue_steps: [
      'Espace as regas deixando a camada superior do substrato secar bem (as larvas morrem no seco!).',
      'Espalhe uma camada de 1 cm de areia grossa ou pedrisco sobre a terra para impedir postura de ovos.',
      'Use armadilhas adesivas amarelas fincadas no vaso para capturar os adultos.',
      'Regue uma vez com solução de água oxigenada 10 vol (1 parte para 4 partes de água) ou canela em pó na superfície.'
    ],
    organic_treatments: [
      'Canela em pó sobre o substrato + cobertura de areia + armadilha amarela',
      'Bacillus thuringiensis israelensis (BTI) na água da rega'
    ],
    chemical_treatments: ['Geralmente desnecessário'],
    prevention_tips: [
      'Evite deixar a superfície do vaso sempre encharcada',
      'Remova folhas mortas caídas no substrato'
    ],
    recommended_fertilizer_note: 'Evite adubos orgânicos não curtidos (borra de café crua, casca de fruta na terra), pois atraem mosquitinhos.'
  },
  {
    slug: 'clorose-deficiencia-nutricional',
    name: 'Deficiência Nutricional / Clorose (Falta de Adubo)',
    scientific_name: 'Deficiência de Nitrogênio (N), Ferro (Fe) ou Magnésio (Mg)',
    category: 'deficiencia_nutricional',
    severity: 'media',
    is_dying_risk: 0,
    urgency_hours: 120,
    affected_parts: ['folhas', 'geral'],
    description: 'Substrato esgotado sem nutrientes essenciais. Folhas mais velhas amarelando uniformemente indicam falta de Nitrogênio; folhas NOVAS amarelas com nervuras verdes indicam falta de Ferro (clorose férrica).',
    causes: [
      'Mais de 3-6 meses sem adubar o vaso',
      'Substrato muito antigo ou pH desequilibrado',
      'Lixiviação (lavagem dos nutrientes por excesso de regas)'
    ],
    visual_signs: [
      'Folhas pálidas ou amareladas com nervuras ainda bem verdes (falta de Ferro)',
      'Folhas antigas amarelando uniformemente enquanto crescimento paralisa (falta de Nitrogênio)',
      'Folhas novas nascendo muito pequenas ou deformadas'
    ],
    rescue_steps: [
      'Confirme que NÃO é excesso de rega (verifique se o solo drena bem e raízes estão firmes).',
      'Aplique adubação de recuperação conforme o padrão: Nitrogênio -> NPK 10-10-10 ou 20-5-5 + húmus de minhoca; Nervuras verdes -> adubo foliar com micronutrientes / quelato de ferro.',
      'Se o vaso tem mais de 2 anos na mesma terra, troque parcialmente o substrato.'
    ],
    organic_treatments: [
      'Húmus de minhoca + Bokashi',
      'Biofertilizante líquido rico em micronutrientes'
    ],
    chemical_treatments: [
      'NPK 10-10-10 com micronutrientes ou Quelato de Ferro foliar'
    ],
    prevention_tips: [
      'Siga o lembrete mensal de adubação no app na primavera e verão'
    ],
    recommended_fertilizer_note: 'Aplique NPK 10-10-10 ou adubo foliar com Ferro/Magnésio na dosagem recomendada (nunca dobre a dose!).'
  },
  {
    slug: 'queimadura-solar',
    name: 'Queimadura Solar',
    scientific_name: 'Estresse Foto-oxidativo',
    category: 'estresse_luminoso',
    severity: 'baixa',
    is_dying_risk: 0,
    urgency_hours: 48,
    affected_parts: ['folhas'],
    description: 'Exposição repentina a sol direto intenso em plantas de luz indireta ou recém-movidas para fora.',
    causes: [
      'Planta de sombra/luz indireta colocada em sol forte',
      'Mudança brusca para o sol sem adaptação gradual',
      'Acesso solar amplificado por vidro de janela muito quente'
    ],
    visual_signs: [
      'Manchas secas, esbranquiçadas, bege ou marrom-claro com aspecto de papel nas partes mais expostas ao sol',
      'Bordas das folhas torradas apenas do lado virado para a janela/sol'
    ],
    rescue_steps: [
      'Afaste a planta do sol direto imediatamente (use cortina translúcida ou mude de posição no cômodo).',
      'Verifique a umidade do solo e hidrate se estiver seco.',
      'Não corte folhas pouco queimadas (a parte verde ainda faz fotossíntese); remova apenas folhas mais de 70% queimadas.'
    ],
    organic_treatments: ['Apenas correção da luminosidade e hidratação adequada'],
    chemical_treatments: ['Nenhum'],
    prevention_tips: [
      'Ao levar qualquer planta para o sol, adapte aos poucos (30 min/dia aumentando por 2 semanas)'
    ],
    recommended_fertilizer_note: 'Aguarde 10-15 dias sem adubo químico após queimadura forte.'
  },
  {
    slug: 'estiolamento-falta-luz',
    name: 'Estiolamento / Falta de Luz',
    scientific_name: 'Estresse por Baixa Luminosidade',
    category: 'estresse_luminoso',
    severity: 'media',
    is_dying_risk: 0,
    urgency_hours: 168,
    affected_parts: ['caule', 'folhas', 'geral'],
    description: 'A planta estica caules finos e fracos desesperadamente procurando luz, perde cores vibrantes/variegação e para de florir.',
    causes: [
      'Cômodo muito escuro ou planta longe demais de janelas',
      'Espécie de sol pleno (suculenta, cacto, alecrim, hibisco) mantida dentro de casa'
    ],
    visual_signs: [
      'Caules compridos, finos e pálidos com grande espaço entre folhas',
      'Planta toda inclinada em direção à janela',
      'Folhas novas muito menores ou perdendo manchas coloridas/variegação',
      'Ausência total de floração'
    ],
    rescue_steps: [
      'Mova gradualmente a planta para um cômodo ou janela muito mais iluminada (ou use lâmpada Grow Light LED).',
      'Gire o vaso 90° toda semana para crescer reto.',
      'Em suculentas muito esticadas, após adaptar à luz você pode fazer poda/decapitação para recomeçar compacta.'
    ],
    organic_treatments: ['Correção de luminosidade'],
    chemical_treatments: ['Nenhum'],
    prevention_tips: [
      'Combine o perfil de luz da espécie com o nível de luz do cômodo no app'
    ],
    recommended_fertilizer_note: 'Não adube planta em falta grave de luz (só faz esticar mais); corrija a luz primeiro.'
  },
  {
    slug: 'mofo-substrato',
    name: 'Mofo Branco no Substrato',
    scientific_name: 'Fungo Saprófito do Solo',
    category: 'substrato',
    severity: 'baixa',
    is_dying_risk: 0,
    urgency_hours: 72,
    affected_parts: ['solo'],
    description: 'Camada felpuda branca sobre a terra. Geralmente é um fungo decompositor inofensivo por si só, MAS é um forte sinal de alerta de excesso de umidade e pouca ventilação que pode evoluir para podridão radicular!',
    causes: [
      'Substrato permanecendo molhado tempo demais',
      'Ambiente pouco ventilado e sombreado',
      'Restos orgânicos crus (casca de ovo, borra de café) sobre a terra'
    ],
    visual_signs: [
      'Camada aveludada/felpuda branca ou amarelada sobre a superfície do solo',
      'Cheiro de mofo/terra abafada'
    ],
    rescue_steps: [
      'Raspe e descarte os 2 cm superiores de terra mofada.',
      'Polvilhe canela em pó na superfície (antifúngico natural).',
      'Aumente o intervalo entre regas e melhore ventilação/claridade.'
    ],
    organic_treatments: ['Canela em pó na superfície da terra'],
    chemical_treatments: ['Desnecessário'],
    prevention_tips: [
      'Nunca jogue borra de café ou restos de comida direto no vaso',
      'Deixe a superfície secar entre regas'
    ],
    recommended_fertilizer_note: 'Use apenas adubos bem curtidos ou líquidos diluídos.'
  },
  {
    slug: 'queimadura-adubo',
    name: 'Superadubação (Queimadura por Excesso de Sais)',
    scientific_name: 'Toxicidade Salina / Overfertilization',
    category: 'substrato',
    severity: 'alta',
    is_dying_risk: 1,
    urgency_hours: 24,
    affected_parts: ['folhas', 'raiz', 'solo'],
    description: 'Excesso de adubo químico acumula sais no substrato, puxando água para fora das raízes por osmose e "queimando" a planta.',
    causes: [
      'Dose de NPK maior que a recomendada no rótulo',
      'Adubar com frequência alta demais ou com o solo seco'
    ],
    visual_signs: [
      'Pontas e margens das folhas ficando marrons/pretas subitamente após adubar',
      'Crosta branca de sais minerais na superfície da terra ou borda do vaso',
      'Murchamento repentino e queda de folhas logo após fertilizar'
    ],
    rescue_steps: [
      'Faça lavagem do substrato (flushing): leve o vaso à pia/tanque e deixe água limpa escorrer lentamente pelo vaso por 3-5 minutos para lavar o excesso de sais.',
      'Deixe escorrer totalmente e retire qualquer crosta branca do topo.',
      'Em casos extremos (muito adubo granulado concentrado), troque o substrato inteiro.'
    ],
    organic_treatments: ['Lavagem abundante com água limpa (flushing)'],
    chemical_treatments: ['Suspender TODOS os fertilizantes imediatamente'],
    prevention_tips: [
      'Nunca adube solo seco: regue levemente antes ou use adubo bem diluído',
      'Na dúvida, use sempre metade da dose recomendada'
    ],
    recommended_fertilizer_note: 'PROIBIDO adubar pelos próximos 60 dias!'
  },
  {
    slug: 'baixa-umidade-ar',
    name: 'Estresse por Baixa Umidade do Ar / Vento',
    scientific_name: 'Dessecação Marginal',
    category: 'estresse_hidrico',
    severity: 'baixa',
    is_dying_risk: 0,
    urgency_hours: 120,
    affected_parts: ['folhas'],
    description: 'Muito comum em plantas tropicais (Samambaia, Calathea, Lírio-da-Paz, Palmeira) dentro de apartamentos com ar-condicionado ou vento seco.',
    causes: [
      'Umidade relativa abaixo de 40%',
      'Planta diretamente na frente de ar-condicionado ou ventilador',
      'Acúmulo de cloro/flúor da água da torneira'
    ],
    visual_signs: [
      'Pontas e bordas secas/marrons enquanto o resto da folha continua verde e firme',
      'Folhas novas saindo presas ou rasgadas'
    ],
    rescue_steps: [
      'Afaste a planta de correntes diretas de ar-condicionado ou vento forte.',
      'Agrupe vasos tropicais próximos (criam microclima úmido) ou use bandeja com pedrinhas e água abaixo do vaso (sem encostar no fundo do vaso!).',
      'Use água filtrada ou descansada 24h para regar plantas sensíveis.'
    ],
    organic_treatments: ['Umidificador de ambiente ou bandeja de seixos úmidos'],
    chemical_treatments: ['Nenhum'],
    prevention_tips: [
      'Mantenha plantas tropicais em cômodos com umidade média/alta'
    ],
    recommended_fertilizer_note: 'Pode manter adubação normal na dose suave.'
  },
  {
    slug: 'vaso-apertado-rootbound',
    name: 'Raízes Sufocadas / Vaso Pequeno (Rootbound)',
    scientific_name: 'Restrição Radicular',
    category: 'substrato',
    severity: 'media',
    is_dying_risk: 0,
    urgency_hours: 168,
    affected_parts: ['raiz', 'solo', 'geral'],
    description: 'As raízes preencheram todo o vaso formando um novelo compacto; a água passa direto sem hidratar e a planta para de crescer.',
    causes: [
      'Planta há muito tempo (1-2+ anos) no mesmo vaso sem replantio'
    ],
    visual_signs: [
      'Raízes saindo pelos furos de drenagem embaixo ou subindo na superfície',
      'Terra seca em menos de 24h após regar',
      'Crescimento estagnado e folhas inferiores amarelando aos poucos'
    ],
    rescue_steps: [
      'Escolha um vaso apenas 3 a 5 cm maior em diâmetro (com furos de drenagem).',
      'Retire o torrão, solte delicadamente as raízes enroladas na base e laterais.',
      'Complete com substrato novo, leve e rico em matéria orgânica e regue bem.'
    ],
    organic_treatments: ['Replantio com substrato novo + húmus de minhoca'],
    chemical_treatments: ['Opcional: enraizador (Vitamina B1) na primeira rega'],
    prevention_tips: [
      'Avalie o fundo do vaso a cada 12 meses na primavera'
    ],
    recommended_fertilizer_note: 'Após replantar em substrato novo adubado, aguarde 30 dias antes de usar NPK químico.'
  },
  {
    slug: 'podridao-bacteriana-caule',
    name: 'Podridão Mole Bacteriana (Erwinia)',
    scientific_name: 'Pectobacterium / Dickeya (Erwinia spp.)',
    category: 'bacteria',
    severity: 'critica',
    is_dying_risk: 1,
    urgency_hours: 12,
    affected_parts: ['caule', 'folhas'],
    description: 'Infecção bacteriana fulminante, muito comum em Orquídeas, Suculentas e Rosa-do-Deserto quando entra água em ferimentos ou no miolo da planta. Avança em horas!',
    causes: [
      'Água acumulada no miolo/coroa da planta',
      'Ferimentos no caule ou folhas contaminados com tesoura suja',
      'Calor + umidade parada'
    ],
    visual_signs: [
      'Mancha aquosa, translúcida ou marrom-escura que espalha MUITO rápido',
      'Tecido derretendo/mole ao toque com cheiro fétido característico',
      'Folhas soltando inteiras da base do caule'
    ],
    rescue_steps: [
      'EMERGÊNCIA (agir na hora!): com lâmina esterilizada no fogo/álcool, faça cirurgia removendo TODA a área mole com margem de segurança de 1-2 cm em tecido 100% sadio.',
      'Esterilize a lâmina a CADA corte para não levar bactéria para parte limpa!',
      'Sele o corte com canela em pó pura ou pasta de fungicida cúprico.',
      'Mantenha a planta 100% seca nas folhas e bem ventilada; observe diariamente se a mancha parou.'
    ],
    organic_treatments: [
      'Cirurgia imediata + canela em pó ou extrato de própolis no corte'
    ],
    chemical_treatments: [
      'Bactericida/cúprico de jardinagem (aplicado após remoção cirúrgica — produto sozinho não salva tecido já mole)'
    ],
    prevention_tips: [
      'Nunca deixe água acumulada no miolo de orquídeas e suculentas',
      'Sempre esterilize tesouras antes de podar'
    ],
    recommended_fertilizer_note: 'NÃO adubar até completa cicatrização e novos brotos.'
  }
];
