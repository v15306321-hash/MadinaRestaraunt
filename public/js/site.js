// Фильтр категорий в меню и тень шапки при прокрутке.
(() => {
  document.documentElement.classList.add('js');

  const chat = document.querySelector('.chat');
  if (chat && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        chat.classList.add('in-view');
        io.disconnect();
      }
    }, { threshold: 0.35 });
    io.observe(chat);
  } else if (chat) {
    chat.classList.add('in-view');
  }

  const chips = document.querySelectorAll('.chip[data-filter]');
  const cards = document.querySelectorAll('.grid .card');
  chips.forEach((chip) =>
    chip.addEventListener('click', () => {
      const filter = chip.dataset.filter;
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      cards.forEach((card) => {
        card.hidden = filter !== 'all' && card.dataset.category !== filter;
      });
    }),
  );

  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
})();
