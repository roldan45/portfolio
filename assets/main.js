document.documentElement.classList.add('js');

// Mobile menu
const menuButton = document.querySelector('.menu-button');
const nav = document.querySelector('.site-nav');

function setMenu(open) {
  nav.classList.toggle('is-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
}

menuButton.addEventListener('click', () => {
  setMenu(!nav.classList.contains('is-open'));
});
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('is-open')) {
    setMenu(false);
    menuButton.focus();
  }
});

// Image and video viewer. Without JavaScript, the links open the files directly.
const viewer = document.querySelector('.viewer');
const stage = viewer.querySelector('.viewer-stage');
const caption = viewer.querySelector('.viewer-caption');
const stepButtons = viewer.querySelectorAll('[data-step]');
let group = [];
let index = 0;

function show(newIndex) {
  index = (newIndex + group.length) % group.length;
  const link = group[index];
  const isVideo = link.pathname.endsWith('.mp4');
  const media = document.createElement(isVideo ? 'video' : 'img');
  if (isVideo) {
    media.controls = true;
    media.autoplay = true;
    media.muted = true;
    media.playsInline = true;
  } else {
    media.alt = link.querySelector('img').alt;
  }
  media.src = link.href;
  stage.replaceChildren(media);
  caption.textContent = link.dataset.caption;
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[data-caption]');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  const container = link.closest('.project, .job, #education');
  group = [...container.querySelectorAll('a[data-caption]')];
  stepButtons.forEach((button) => { button.hidden = group.length < 2; });
  show(group.indexOf(link));
  viewer.showModal();
});

viewer.addEventListener('click', (event) => {
  const step = event.target.closest('[data-step]');
  if (step) show(index + Number(step.dataset.step));
  if (event.target === viewer || event.target.closest('[data-close]')) viewer.close();
});
viewer.addEventListener('keydown', (event) => {
  if (event.target.closest('video') || group.length < 2) return;
  if (event.key === 'ArrowLeft') show(index - 1);
  if (event.key === 'ArrowRight') show(index + 1);
});
viewer.addEventListener('close', () => stage.replaceChildren());

// Mark the section being read in the menu
const navLinks = [...nav.querySelectorAll('a:not(.button)')];
// The custom modules have no menu link of their own; they belong to Experience.
const navTarget = { modules: 'experience' };
const sectionWatcher = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    const id = navTarget[entry.target.id] || entry.target.id;
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => {
      if (link.hash === `#${id}`) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  });
}, { rootMargin: '-40% 0px -59% 0px' });
document.querySelectorAll('main > section').forEach((section) => sectionWatcher.observe(section));

// Light that follows the mouse across a card
document.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse') return;
  const card = event.target.closest('.card, .job, .panel, .cert');
  if (!card) return;
  const box = card.getBoundingClientRect();
  card.style.setProperty('--mx', `${event.clientX - box.left}px`);
  card.style.setProperty('--my', `${event.clientY - box.top}px`);
}, { passive: true });

if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  // Position in a row or list, used by the CSS to stagger items
  document.querySelectorAll('.tech, .tags').forEach((list) => {
    [...list.children].forEach((item, i) => item.style.setProperty('--i', i));
  });

  // Count up the numbers in the intro
  document.querySelectorAll('.hero-facts strong').forEach((element, i) => {
    const finalText = element.textContent;
    const target = parseInt(finalText, 10);
    if (!target) return;
    const suffix = finalText.replace(/^\d+/, '');
    const start = performance.now() + 800 + i * 150;
    const tick = (now) => {
      const progress = Math.min(Math.max((now - start) / 1100, 0), 1);
      element.textContent = progress < 1 ? Math.round(target * (1 - (1 - progress) ** 3)) + suffix : finalText;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  // Reveal items below the first screen as they scroll into view.
  // The tall top margin also reveals anything skipped by jumping down the page.
  const revealer = new IntersectionObserver((entries) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      revealer.unobserve(target);
      target.classList.add('is-in');
      setTimeout(() => target.classList.remove('reveal', 'is-in'), 3000);
    });
  }, { rootMargin: '1000000px 0px -8% 0px' });

  const items = '.section-head, .card, .process-title, .panel, .job, .modules-note, .project, .education-grid > *, .cert, .banner, .footer-name';
  document.querySelectorAll(items).forEach((item) => {
    if (item.getBoundingClientRect().top < innerHeight) return;
    // Items side by side follow each other; stacked items do not wait.
    const siblings = [...item.parentElement.children].filter((other) => other.offsetTop === item.offsetTop);
    item.style.setProperty('--i', siblings.indexOf(item));
    item.querySelectorAll('svg > *').forEach((shape, n) => {
      shape.setAttribute('pathLength', '1');
      shape.style.setProperty('--n', n);
    });
    item.classList.add('reveal');
    revealer.observe(item);
  });
}
