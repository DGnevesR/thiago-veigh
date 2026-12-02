---
tags: [arquitetura]
---
# Arquitetura

Site estático, JS puro (ES modules), sem build. Servir a raiz com qualquer servidor estático (`npx serve .`).

| Quero mudar… | Arquivo |
|---|---|
| Texto, datas, marcos, número de destaque, imagem de uma fase | `src/js/data/phases.js` (ver [[Template Fase]]) |
| Discos, capas, faixas do player | `src/js/data/discography.js` |
| Links de streaming, redes e contato | `src/js/data/site.js` |
| Cores, fontes, espaçamentos, easing | `src/css/tokens.css` ([[Design Tokens]]) |
| Reset, tipografia base, seções | `src/css/base.css` |
| Estilo de um componente | `src/css/components/<componente>.css` |
| Cabeçalho, menu mobile, barra de progresso | `src/js/components/header.js` |
| Hero: retrato que vira janelas de prédio sob o cursor + wordmark ajustado à largura | `src/js/components/hero.js`, `src/js/components/portraitReveal.js` e `heroPortrait` em `src/js/data/site.js` (foto, crédito e ponto de foco) |
| Prédios e janelas (gerador com semente) | `src/js/components/skyline.js` |
| Navegação por andares | `src/js/components/floorNav.js` |
| Capítulos da trajetória | `src/js/components/chapters.js` |
| Discografia | `src/js/components/releases.js` |
| Toca-discos 3D: UI, áudio e fila de troca | `src/js/components/turntablePlayer.js` + `src/css/components/listen.css` |
| Toca-discos 3D: cena Three.js, animação de tirar/colocar o disco, braço e prato | `src/js/components/turntableScene.js` |
| Modelo 3D (gerado no Blender por script) | `tools/blender/turntable.py` → `assets/3d/turntable.glb` (+ `turntable-poster.jpg`) |
| Top 10 do toca-discos (ranking Kworb/Spotify) e faixa inicial | `tracks` e `startTrack` em `src/js/data/discography.js` |
| Linha do tempo horizontal (datas, lugares, fotos; eco no título e zoom na foto) | `src/js/components/timeline.js` + `timeline` em `src/js/data/site.js` |
| Visualização ampliada de todas as fotos ("Ver todas as fotos") | `createLightbox` em `src/js/components/gallery.js` + `gallery` em `site.js` |
| Letreiro gigante com foto que cresce no scroll | `src/js/components/marquee.js` + `marquee` em `site.js` |
| Manifesto que acende palavra por palavra | `src/js/components/manifesto.js` + `manifesto` em `site.js` (`em: true` = destaque em serifa azul) |
| Mini player flutuante | `src/js/components/miniPlayer.js` (controla o carrossel da seção Ouça) |
| Animações ligadas ao scroll | `src/js/scenes.js` (`addScene`, `pinnedProgress`, `passProgress`) |
| Links de plataformas e rodapé | `src/js/components/links.js` |
| Estado compartilhado (fase ativa) | `src/js/state.js` |

## Fluxo de dados
`data/*.js` → `main.js` → `components/*` renderizam no DOM. `state.js` guarda `activePhaseId`, atualizado pelo scroll em `chapters.js` e lido por `floorNav.js`.

## Mídia
- Foto de fase: `assets/images/…` em `media.image`, com `alt`, `caption`, `ratio` ("16 / 9" paisagem, "4 / 5" retrato) e `position` (enquadramento, ex.: "50% 30%"). Foto em retrato fica ao lado dos marcos; em paisagem ocupa a largura toda. Sem foto, o capítulo mostra a cidade gerada, com mais janelas acesas a cada fase.
- Foto da seção Ouça: `listenPhoto` em `src/js/data/site.js`.
- Componente de foto com revelação no scroll: `src/js/components/photo.js` + `src/css/components/photo.css`.
- Origem e créditos de cada foto: [[Fotos]].
- Capa: `cover` em `discography.js`. Sem capa, aparece a capa tipográfica (`coverTone`: `ink`, `accent` ou `concrete`).
- Áudio: cada faixa de `tracks` tem `preview` (prévia oficial de 30s da Apple Music, carregada direto do servidor da Apple), `link` (faixa completa na Apple Music) e `cover`. Para trocar por áudio próprio, aponte `preview` para um arquivo em `assets/audio/`.
- Carrossel: rolar, arrastar, setas do teclado ou clicar numa capa lateral leva a capa ao centro; a do centro toca quando o visitante já interagiu (os navegadores bloqueiam som antes do primeiro toque). Ao terminar a prévia, passa para a próxima.
- Para incluir uma música: buscar a faixa em `https://itunes.apple.com/search?term=veigh+<nome>&entity=song&country=BR`, copiar `previewUrl`, `trackViewUrl` e a capa (`artworkUrl100` trocando `100x100` por `600x600`).
- Texto longo: `paragraphs` em `phases.js`. O botão "Ler capítulo completo" só aparece quando há parágrafos.

## Toca-discos 3D
- Regerar o modelo: `blender -b -P tools/blender/turntable.py -- --out assets/3d/turntable.glb --render <pasta>` (o `--render` é opcional e usa Cycles na CPU).
- Nós usados pelo site: `Platter` (gira), `Record` (posição do disco), `TonearmPivot` (eixo do braço), `Stylus` (ponta da agulha), materiais `Accent` (LED azul) e `Warm` (luz-alvo).
- Three.js 0.170.0 vem do jsDelivr via importmap no `index.html`. Sem WebGL, fica a imagem `turntable-poster.jpg` e o áudio continua funcionando.
