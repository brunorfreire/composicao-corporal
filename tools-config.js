/**
 * Configuração Centralizada — Avaliação Física & Composição Corporal
 * Domínio oficial: https://composicaocorporal.melhorformateam.com
 *
 * Edite este único arquivo para ativar o Google AdSense, atualizar links de CTA,
 * definir o WhatsApp do treinador ou ajustar a captação de leads em todas as calculadoras.
 */
window.MF_TOOLS_CONFIG = {
  brandName: 'Melhor Forma Team',
  siteTitle: 'Avaliação Física & Composição Corporal',
  siteUrl: 'https://composicaocorporal.melhorformateam.com',

  // Link de destino do card de CTA (oculto automaticamente no ?modo=app)
  appUrl: 'https://treinos.melhorformateam.com',
  ctaBadge: 'Melhor Forma Play 40+',
  ctaTitle: 'Quer transformar esses números com um treino sob medida?',
  ctaDescription:
    'Acesse o aplicativo de treinos da Melhor Forma Team com fichas estruturadas em vídeo, progressão inteligente e foco em saúde e longevidade.',
  ctaButtonText: 'Acessar App de Treinos →',

  // =========================================================================
  // CAPTAÇÃO DE LEADS (WhatsApp + Supabase) — Oculto automaticamente no ?modo=app
  // Os leads são salvos com segurança (RLS INSERT-only público; leitura apenas Admin/Treinador).
  // =========================================================================
  leadCapture: {
    enabled: true,
    supabaseUrl: 'https://fjzikpukrwarjjfwsgek.supabase.co',
    supabasePublishableKey: 'sb_publishable_cPwLOVdQ6Lb0vGl4LW8KJQ_8vZuoK3z',
    table: 'calculator_leads',
    // Opcional: preencha com seu WhatsApp (DDI + DDD + Número, ex: '5511999999999')
    // para exibir também o botão "Enviar para o Treinador analisar no WhatsApp"
    trainerWhatsApp: '',
    trainerName: 'Treinador Melhor Forma Team'
  },

  // =========================================================================
  // GOOGLE ADSENSE (Carregado SOMENTE fora do ?modo=app)
  // Quando sua conta AdSense for aprovada para melhorformateam.com, preencha abaixo.
  // Enquanto adsenseClientId estiver vazio, o botão "Preview Anúncios" fica ativo.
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
      slug: '1rm',
      path: '/1rm',
      shortTitle: '1RM & Cargas',
      title: 'Calculadora de 1RM e Cargas',
      category: 'treino',
      categoryLabel: 'Treino & Força',
      icon: '🏋️',
      accent: 'from-indigo-500 to-blue-600',
      formula: 'Epley • Brzycki • Lombardi',
      description:
        'Estime sua carga máxima (1RM) sem precisar testar até a falha e receba a tabela completa de zonas de carga para força e hipertrofia.'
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
