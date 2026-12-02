const svg = (body, className = "") =>
  `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;

const stroke = 'fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square"';

export const icons = {
  play: svg('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>'),
  pause: svg('<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/>'),
  previous: svg('<path d="M6 5h2v14H6zM19 5.5v13L9.5 12z" fill="currentColor"/>'),
  next: svg('<path d="M16 5h2v14h-2zM5 5.5v13L14.5 12z" fill="currentColor"/>'),
  arrowRight: svg(`<path d="M4 12h15M13 6l6 6-6 6" ${stroke}/>`),
  arrowUpRight: svg(`<path d="M7 17 17 7M8 7h9v9" ${stroke}/>`),
  plus: svg(`<path d="M12 5v14M5 12h14" ${stroke}/>`),
};
