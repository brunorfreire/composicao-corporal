/**
 * Configuração Centralizada — Avaliação Física & Composição Corporal
 * Domínio oficial: https://composicaocorporal.melhorformateam.com
 *
 * MODOS DE OPERAÇÃO (1 único repositório, 3 usos):
 * 1. Acesso público padrão (sem parâmetros): 100% NEUTRO + AdSense (ideal para outros
 *    profissionais divulgarem sem medo de perder alunos; gera tráfego orgânico e receita AdSense).
 * 2. Suas campanhas (?origem=mf ou ?captacao=1): ativa captação de leads (WhatsApp + Supabase)
 *    e card de CTA para o aplicativo treinos.melhorformateam.com.
 * 3. Dentro do app (?modo=app&tema=dark): modo limpo sem anúncios, sem CTA e sem formulário de lead.
 */
window.MF_TOOLS_CONFIG = {
  brandName: 'Melhor Forma Team',
  neutralBrandName: 'Avaliação Física',
  siteTitle: 'Avaliação Física & Composição Corporal',
  siteUrl: 'https://composicaocorporal.melhorformateam.com',

  // Exibido SOMENTE no modo campanha (?origem=mf) — oculto no modo neutro público e no ?modo=app
  appUrl: 'https://treinos.melhorformateam.com',
  ctaBadge: 'Melhor Forma Play 40+',
  ctaTitle: 'Quer transformar esses números com um treino sob medida?',
  ctaDescription:
    'Acesse o aplicativo de treinos da Melhor Forma Team com fichas estruturadas em vídeo, progressão inteligente e foco em saúde e longevidade.',
  ctaButtonText: 'Acessar App de Treinos →',

  // =========================================================================
  // CAPTAÇÃO DE LEADS (WhatsApp + Supabase)
  // Ativada SOMENTE com ?origem=mf (ou ?captacao=1) para preservar neutralidade no tráfego B2B/AdSense.
  // Para ativar sempre no acesso público no futuro, mude requireFunnelParam para false.
  // =========================================================================
  leadCapture: {
    enabled: true,
    requireFunnelParam: true,
    supabaseUrl: 'https://fjzikpukrwarjjfwsgek.supabase.co',
    supabasePublishableKey: 'sb_publishable_cPwLOVdQ6Lb0vGl4LW8KJQ_8vZuoK3z',
    table: 'calculator_leads',
    // Opcional (usado apenas no ?origem=mf): seu WhatsApp (DDI+DDD+Número, ex: '5511999999999')
    trainerWhatsApp: '',
    trainerName: 'Treinador Melhor Forma Team'
  },

  // =========================================================================
  // GOOGLE ADSENSE (Carregado no acesso público neutro e em campanhas; bloqueado no ?modo=app)
  // Quando sua conta AdSense for aprovada, preencha abaixo.
  // =========================================================================
  adsenseClientId: '', // Ex: 'ca-pub-1234567890123456'
  adSlots: {
    top: '',    // Banner Superior Responsivo (728x90 / Auto)
    middle: '', // Bloco In-Article / Retângulo (336x280)
    bottom: ''  // Banner Inferior Responsivo
  },

  // Catálogo oficial de calculadoras (usado no Hub, barra superior e links cruzados de SEO)
  tools: [
    {
      slug: 'gordura-corporal',
      path: '/gordura-corporal',
      shortTitle: 'Gordura %',
      title: 'Percentual de Gordura Corporal',
      category: 'composicao',
      categoryLabel: 'Composição Corporal',
      icon: '%',
      accent: 'from-cyan-500 to-teal-600',
      formula: 'Método Marinha dos EUA',
      description:
        'Estime seu percentual de gordura, massa magra, massa gorda e IMC com fita métrica e acompanhe sua evolução no gráfico.'
    },
    {
      slug: 'tmb',
      path: '/tmb',
      shortTitle: 'TMB e Calorias',
      title: 'TMB e Gasto Calórico Diário',
      category: 'nutricao',
      categoryLabel: 'Nutrição & Energia',
      icon: '🔥',
      accent: 'from-orange-500 to-amber-600',
      formula: 'Mifflin-St Jeor + Katch-McArdle',
      description:
        'Descubra sua Taxa Metabólica Basal, gasto diário total e metas de calorias e macros para emagrecer, manter ou ganhar massa.'
    },
    {
      slug: 'proteina-agua',
      path: '/proteina-agua',
      shortTitle: 'Proteína & Água',
      title: 'Proteína e Hidratação Diária',
      category: 'nutricao',
      categoryLabel: 'Nutrição & Energia',
      icon: '💧',
      accent: 'from-emerald-500 to-teal-600',
      formula: 'Ajuste por Objetivo & Idade 40+',
      description:
        'Calcule sua meta ideal de proteínas por dia e por refeição (com foco na preservação muscular) e sua ingestão diária de água.'
    },
    {
      slug: 'carga-segura',
      path: '/carga-segura',
      shortTitle: 'Carga 10RM',
      title: 'Carga Segura de Treino (10RM + RIR)',
      category: 'treino',
      categoryLabel: 'Treino & Força Segura',
      icon: '🏋️',
      accent: 'from-indigo-500 to-blue-600',
      formula: 'Protocolo Submáximo 10RM + RIR (ACSM/NSCA)',
      description:
        'Descubra suas cargas ideais de treino com baixo risco de lesão — sem testar 1RM e sem precisar ir até a falha muscular.'
    },
    {
      slug: 'frequencia-cardiaca',
      path: '/frequencia-cardiaca',
      shortTitle: 'Zonas FC',
      title: 'Zonas de Frequência Cardíaca',
      category: 'treino',
      categoryLabel: 'Cardio & Longevidade',
      icon: '❤️',
      accent: 'from-rose-500 to-pink-600',
      formula: 'Tanaka 40+ & Karvonen',
      description:
        'Calcule sua FC máxima e suas 5 zonas de treino cardíaco — incluindo a Zona 2 ideal para saúde metabólica e longevidade.'
    }
  ]
};
