import { FLOWERS, FLOWER_ORDER } from './data/flowers.js';

const info = {
  common: document.getElementById('flower-common'),
  scientific: document.getElementById('flower-scientific'),
  description: document.getElementById('flower-description'),
  kicker: document.querySelector('.info-kicker')
};
const pauseButton = document.querySelector('[data-action="pause"]');

function renderFlowerInfo(key) {
  const flower = FLOWERS[key];
  if (!flower) return;
  const index = FLOWER_ORDER.indexOf(key) + 1;
  info.common.textContent = flower.commonName;
  info.scientific.textContent = flower.scientificName;
  info.description.textContent = flower.description;
  info.kicker.textContent = `SPECIMEN ${String(index).padStart(2, '0')} / ${String(FLOWER_ORDER.length).padStart(2, '0')} · ${flower.family.toUpperCase()}`;
}

document.addEventListener('botanical:flowerchange', event => renderFlowerInfo(event.detail?.key));
document.querySelector('[data-action="previous"]')?.addEventListener('click', () => window.BotanicalStudio?.previous());
document.querySelector('[data-action="reset"]')?.addEventListener('click', () => window.BotanicalStudio?.resetCamera());
pauseButton?.addEventListener('click', () => {
  const paused = window.BotanicalStudio?.togglePause();
  pauseButton.textContent = paused ? '▶' : 'Ⅱ';
  pauseButton.setAttribute('aria-label', paused ? 'Resume animation' : 'Pause animation');
  pauseButton.setAttribute('aria-pressed', String(Boolean(paused)));
  pauseButton.title = paused ? 'Resume animation' : 'Pause animation';
});
document.querySelector('[data-action="fullscreen"]')?.addEventListener('click', async event => {
  const button = event.currentTarget;
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.();
    else await document.exitFullscreen?.();
  } catch (error) {
    console.warn('[Botanical Studio] Fullscreen request was not available.', error);
  }
});
document.addEventListener('fullscreenchange', () => {
  const button = document.querySelector('[data-action="fullscreen"]');
  if (!button) return;
  const active = Boolean(document.fullscreenElement);
  button.setAttribute('aria-label', active ? 'Exit fullscreen' : 'Enter fullscreen');
  button.title = active ? 'Exit fullscreen' : 'Fullscreen';
});

renderFlowerInfo('rose');

const qualitySelect = document.getElementById('quality-setting');
qualitySelect?.addEventListener('change', event => window.BotanicalStudio?.setQuality(event.currentTarget.value));


document.querySelector('[data-action="capture"]')?.addEventListener('click', () => window.BotanicalStudio?.capture());
