export const el = (tag, className, content) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
};

export const mediaOrPlaceholder = (src, alt, placeholder) => {
  if (!src) return el("div", null, placeholder);
  const img = el("img");
  img.src = src;
  img.alt = alt;
  img.loading = "lazy";
  return img;
};
