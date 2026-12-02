---
tags: [template]
---
# Template Fase
Objeto em `src/js/data/phases.js`:
```js
{
  id: "slug-unico",
  number: 1,
  shortTitle: "Rótulo curto da navegação",
  period: "AAAA–AAAA",
  title: "",
  subtitle: "",
  summary: "1–2 frases",
  paragraphs: ["texto expandido…"],
  highlights: ["marco"],
  figure: null, // ou { value: "6,5 mi", label: "contexto do número" }
  media: { image: "assets/images/fase-x.jpg", alt: "descrição da foto", caption: "legenda", ratio: "4 / 5", position: "50% 50%" },
}
```
Checklist: fatos com fonte · foto em `assets/images/` com `alt` · lançamento vinculado em `discography.js` pelo `phaseId`.
