---
tags: [skills, workflow]
---
# Skills de design instaladas

Ficam em `.claude/skills/` (versionadas no repositório) e os agentes do Impeccable em `.claude/agents/`.

| Quero… | Skill |
|---|---|
| Criticar ou auditar a página | `/impeccable critique` ou `/impeccable audit` |
| Polimento final antes de publicar | `/impeccable polish` |
| Ajustar tipografia, layout ou responsivo | `/impeccable typeset`, `/impeccable layout`, `/impeccable adapt` |
| Criar uma animação nova | `animate` |
| Revisar animações existentes | `review-animations` ou `improve-animations` |
| Coordenar entradas em grupo | `choreograph` |
| Detalhes de interação (hover, press, transições) | `emil-design-eng` |
| Testar com dados extremos | `break-ui` |
| Ajustes de sensação nativa no celular | `mobile-native` |

## Observações
- Origem: `emilkowalski/skills` (MIT) e `pbakaus/impeccable` (Apache 2.0). Licenças em `.claude/skills/_licenses/`.
- O Impeccable tem um launcher (`scripts/impeccable`) que baixa e executa um binário. Ele ainda não foi executado. Os hooks automáticos (detector após cada edição) **não** foram ativados; para ligar, rode `/impeccable hooks on`.
- Sem o launcher, a skill lê as referências direto. Citar a referência certa no pedido economiza tokens, por exemplo "siga `reference/craft-floor.md`".
- Regras já aplicadas ao site: [[Design Tokens]].
