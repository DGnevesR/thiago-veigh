export const initHeader = (header) => {
  const toggle = header.querySelector(".menu-toggle");
  const nav = header.querySelector(".site-nav");
  const progress = header.querySelector(".site-header__progress");
  const links = [...nav.querySelectorAll("a")];
  const section = header.querySelector(".site-header__section");

  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Fechar" : "Menu";
    nav.classList.toggle("is-open", open);
    header.classList.toggle("is-menu-open", open);
  };

  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  links.forEach((link) => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });

  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40) section.textContent = "Contato";
    progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        const match = links.find((link) => link.hash === `#${target.id}`);
        if (match) section.textContent = match.textContent;
        else if (target.id === "inicio") section.textContent = "Início";
        links.forEach((link) => {
          if (link.hash === `#${target.id}`) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-50% 0px -50% 0px" },
  );
  document.querySelectorAll("main > section[id]").forEach((section) => observer.observe(section));
};
