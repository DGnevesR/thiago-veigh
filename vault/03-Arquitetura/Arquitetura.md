---
tags: [arquitetura]
---
# Arquitetura

Site estático, JS puro (ES modules), sem build. Servir a raiz com qualquer servidor estático (`npx serve .`).

| Quero mudar… | Arquivo |
|---|---|
| Texto, datas, destaques, imagem de uma fase | `src/js/data/phases.js` (ver [[Template Fase]]) |
| Discos, singles, faixas do player, links sociais | `src/js/data/discography.js` |
| Cores, fontes, espaçamentos | `src/css/tokens.css` ([[Design Tokens]]) |
| Estilo de componentes | `src/css/components.css` |
| Troca de fase / estado | `src/js/state.js` |
| Cards da linha do tempo + progresso | `src/js/components/timeline.js` |
| Navegação por abas | `src/js/components/phaseNav.js` |
| Player de áudio | `src/js/components/player.js` |

## Fluxo de dados
`data/*.js` → `main.js` → `components/*` renderizam no DOM. `state.js` guarda `activePhaseId` (scroll) e `openPhaseId` (card expandido).

## Mídia
Imagens em `assets/images/`, áudios em `assets/audio/`; referencie o caminho no campo `media.image` / `src` dos dados.
