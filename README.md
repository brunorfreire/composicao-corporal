# Avaliação Física & Composição Corporal — Melhor Forma Team

Hub estático e independente de calculadoras de saúde, composição corporal, nutrição e treino.

- **Produção:** https://composicaocorporal.melhorformateam.com
- **Modo App (sem anúncios e sem CTA):** https://composicaocorporal.melhorformateam.com/?modo=app&tema=dark

## Páginas Disponíveis

| URL | Calculadora |
| --- | --- |
| `/` | Hub Central de Avaliação Física |
| `/gordura-corporal` | Percentual de Gordura Corporal (Método Marinha dos EUA) |
| `/tmb` | TMB e Gasto Calórico Diário (Mifflin-St Jeor + Katch-McArdle) |
| `/proteina-agua` | Meta Diária de Proteína (Ajuste 40+) e Hidratação |
| `/1rm` | Calculadora de 1RM (Epley, Brzycki e Lombardi) e Zonas de Carga |
| `/frequencia-cardiaca` | Zonas de Frequência Cardíaca (Tanaka 40+ e Karvonen) |

## Ativar Google AdSense

Edite apenas `tools-config.js` preenchendo `adsenseClientId` e os IDs de `adSlots` (`top`, `middle`, `bottom`). Os anúncios passam a ser carregados automaticamente em todas as páginas públicas e continuam bloqueados no parâmetro `?modo=app`.
