const gallery = document.querySelector('#screenshots');
const arrows = document.querySelectorAll('[data-gallery-direction]');
const selectors = document.querySelectorAll('[data-device][aria-pressed]');
const dialog = document.querySelector('.screen-dialog');
const language = document.documentElement.dataset.language || 'en';
let currentDevice = 'iphone';
let lastTrigger;
let scrollFrame;

function updateArrows() {
  if (!gallery) return;
  for (const button of arrows) {
    button.disabled =
      Number(button.dataset.galleryDirection) < 0
        ? gallery.scrollLeft <= 2
        : gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 2;
  }
}

function setDevice(device) {
  if (!gallery || !['iphone', 'duo'].includes(device)) return;
  currentDevice = device;
  gallery.dataset.device = device;
  for (const button of selectors) {
    button.setAttribute(
      'aria-pressed',
      String(button.dataset.device === device),
    );
  }
  for (const phone of gallery.querySelectorAll('.phone')) {
    const screen = phone.querySelector('.phone-screen');
    const frame = phone.querySelector('.phone-frame');
    phone.classList.remove('iphone', 'duo');
    phone.classList.add(device);
    const key = phone.closest('[data-screen]').dataset.screen;
    screen.src = `/assets/screens/2026-12/${device}/${language}/${key}.jpg`;
    screen.width = 960;
    screen.height = device === 'iphone' ? 2086 : 1396;
    frame.src = `/assets/screens/2026-12/${device === 'iphone' ? 'iphone-17-pro-max' : 'iphone-duo-closed'}.png`;
    frame.width = device === 'iphone' ? 1470 : 1574;
    frame.height = device === 'iphone' ? 3000 : 2194;
  }
  gallery.scrollTo({ left: 0, behavior: 'instant' });
  requestAnimationFrame(updateArrows);
}
for (const button of selectors)
  button.addEventListener('click', () => setDevice(button.dataset.device));
for (const link of document.querySelectorAll('[data-show-duo]'))
  link.addEventListener('click', () => setDevice('duo'));
for (const button of arrows)
  button.addEventListener('click', () => {
    if (!gallery) return;
    const first = gallery.querySelector('figure');
    if (!first) return;
    const distance =
      first.getBoundingClientRect().width +
      parseFloat(getComputedStyle(gallery).gap);
    gallery.scrollBy({
      left: distance * Number(button.dataset.galleryDirection),
      behavior: 'instant',
    });
  });
if (gallery)
  gallery.addEventListener(
    'scroll',
    () => {
      cancelAnimationFrame(scrollFrame);
      scrollFrame = requestAnimationFrame(updateArrows);
    },
    { passive: true },
  );
window.addEventListener('resize', updateArrows);
updateArrows();

if (dialog) {
  const container = dialog.querySelector('.dialog-content');
  const caption = dialog.querySelector('#dialog-caption');
  for (const trigger of document.querySelectorAll('.screen-open'))
    trigger.addEventListener('click', () => {
      lastTrigger = trigger;
      const phone = trigger.querySelector('.phone').cloneNode(true);
      phone.querySelector('.phone-screen').loading = 'eager';
      container.replaceChildren(phone);
      caption.textContent = `${currentDevice === 'iphone' ? 'iPhone 17 Pro Max' : 'Duo'} · ${trigger.dataset.description}`;
      dialog.showModal();
      document.body.style.overflow = 'hidden';
    });
  dialog
    .querySelector('.dialog-close')
    .addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (
      event.target === dialog ||
      event.target === container ||
      event.target.classList.contains('dialog-hint')
    )
      dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.style.overflow = '';
    container.replaceChildren();
    if (lastTrigger) lastTrigger.focus({ preventScroll: true });
  });
}
