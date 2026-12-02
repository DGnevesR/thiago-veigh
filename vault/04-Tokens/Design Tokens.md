---
tags: [design]
---
# Design Tokens e direção visual

Fonte única: `src/css/tokens.css`. Nunca use cor hexadecimal fora dele.

## Conceito
O site é um prédio à noite. A trajetória sobe do térreo (Itapevi) ao topo (o mundo): cada capítulo é um andar, a navegação lateral é o painel de andares e a cidade de cada capítulo acende mais janelas conforme a carreira cresce. O azul elétrico é a luz da Supernova e aparece a partir do capítulo 3.

## Paleta (cores chapadas)
- Noite `#0A0A0C`, superfícies `#111114` / `#18181C`, linhas `#232328` / `#36363D`
- Texto `#F2F1EC`, secundário `#A2A2AA`, discreto `#85858E`
- Luz de janela `#EBE4CC`, janela apagada `#1C1C21`
- Azul Supernova `#3D5CFF` (preenchimentos) e `#8197FF` (texto azul sobre fundo escuro)
- Papel `#ECEBE6` com tinta `#0A0A0C` na seção de discografia

## Tipografia
- Archivo (variável em largura): wordmark com `--stretch-wordmark` 80%, títulos com `--stretch-display` 78%, peso 800–900, caixa alta
- Inter para leitura e rótulos (`.caps`)
- Instrument Serif itálica (`--font-serif`) só para palavras de destaque: `<em>` dentro de títulos, manifesto, letreiro e marcos da galeria

## Inspiração: landonorris.com (adaptada, não copiada)
- Hero: no Lando, o cursor revela o capacete sobre o rosto; aqui, revela o rosto do Veigh refeito em janelas de prédio (acesas, apagadas e algumas azuis da Supernova). Sem mouse, a revelação passeia sozinha pelo retrato
- Letreiro gigante com foto central que cresce no scroll (no Lando: retrato entre linhas de texto)
- Manifesto em caixa alta com palavras em serifa colorida
- Galeria horizontal guiada pelo scroll, intercalada com marcos da carreira
- Card fixo no canto (no Lando: "próxima corrida"; aqui: mini player)
- Rodapé como cartão escuro dentro de moldura de cor chapada (azul Supernova)

## Inspiração: dagnes.vercel.app (site do Davi)
- Discografia como lista com filtros em pílulas e prévia da capa ao passar o mouse (no celular, miniatura na linha)
- Seções que sobem como folhas com cantos arredondados (`.sheet`)
- Indicador da seção atual ao lado do logo no cabeçalho
- Rodapé que se revela por baixo da página no fim (desktop)

## Regras (aprovadas pelo usuário e pela skill Impeccable)
- **Sem gradientes**, glow, glass ou texto com gradiente
- Sem eyebrow/kicker acima de títulos; sem numeração de seções
- Sem monospace como enfeite; números com `tabular-nums`
- Hover só com `@media (hover: hover) and (pointer: fine)`; `:active` com `scale(0.97)`
- Easing `--ease-out` (0.23, 1, 0.32, 1) para UI e `--ease-in-out` para revelações; UI abaixo de 300ms
- Um momento de movimento por bloco: wordmark sobe no load, títulos de capítulo revelam com clip-path e as janelas acendem quando a cidade entra na tela
- `prefers-reduced-motion`: só fades, sem deslocamento
