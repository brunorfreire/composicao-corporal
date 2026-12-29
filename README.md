# Avaliação Física & Composição Corporal

Hub estático e independente de calculadoras de saúde, composição corporal, nutrição e prescrição segura de treino.

## 3 Modos de Uso (1 único repositório)

| Modo | URL | Comportamento |
| --- | --- | --- |
| **Público Neutro (AdSense + B2B)** | `https://composicaocorporal.melhorformateam.com/` | Google AdSense ativo, compartilhamento 100% neutro no WhatsApp (sem captação e sem CTA concorrente — ideal para outros personais e nutricionistas divulgarem). |
| **Campanha / Funil Próprio** | `https://composicaocorporal.melhorformateam.com/?origem=mf` | Ativa formulário de captação (Nome + WhatsApp + LGPD salvo em `public.calculator_leads` no Supabase) e card de CTA para `treinos.melhorformateam.com`. |
| **Modo App (Alunos)** | `https://composicaocorporal.melhorformateam.com/?modo=app&tema=dark` | 100% limpo: sem anúncios, sem CTA e sem formulário de lead (apenas calculadoras, histórico local e Card PNG). |

## Páginas Disponíveis

| URL | Calculadora |
| --- | --- |
| `/` | Hub Central de Avaliação Física |
| `/gordura-corporal` | Percentual de Gordura Corporal (Método Marinha dos EUA) |
| `/tmb` | TMB e Gasto Calórico Diário (Mifflin-St Jeor + Katch-McArdle) |
| `/proteina-agua` | Meta Diária de Proteína (Ajuste 40+) e Hidratação |
| `/carga-segura` | Carga Segura de Treino — Protocolo Submáximo 10RM + RIR (ACSM/NSCA) *(redireciona `/1rm` via 301)* |
| `/frequencia-cardiaca` | Zonas de Frequência Cardíaca (Tanaka 40+ e Karvonen) |

## Configuração Central

Edite `tools-config.js` para preencher `adsenseClientId` / `adSlots` ou configurar `trainerWhatsApp` (usado apenas no modo `?origem=mf`).
