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

// Image and clip viewer. Without JavaScript, the links open the files directly.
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
  const container = link.closest('article, .job-body, .education-grid');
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
