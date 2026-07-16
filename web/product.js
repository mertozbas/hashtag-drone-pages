import { DroneScene } from './drone-scene.js';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
$$('.reveal').forEach(element => revealObserver.observe(element));

const scene = new DroneScene({
  canvas: $('#story-canvas'),
  interactive: true,
  onProgress() {},
  onSelect() {},
});

try {
  await scene.init();
  scene.setView('iso', true);
  scene.setAssemblyStep(0);
} catch (error) {
  console.error(error);
  $('.story-viewer > p').textContent = '3D görünüm için WebGL destekli bir tarayıcı gerekiyor.';
}

let activeStep = 0;
let replayTimer = null;
function setStep(step) {
  activeStep = Math.max(0, Math.min(7, Number(step)));
  scene.setAssemblyStep(activeStep);
  $$('.story-step').forEach(element => element.classList.toggle('active', Number(element.dataset.step) === activeStep));
  $('#story-progress').style.width = `${(activeStep + 1) * 12.5}%`;
}

function stopReplay() {
  if (replayTimer) clearInterval(replayTimer);
  replayTimer = null;
  $('#story-replay').textContent = 'Baştan oynat ↺';
}

$$('.story-step').forEach(element => {
  element.addEventListener('click', () => { stopReplay(); setStep(element.dataset.step); });
  element.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      stopReplay();
      setStep(element.dataset.step);
    }
  });
});

const stepObserver = new IntersectionObserver(entries => {
  const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (visible && !replayTimer) setStep(visible.target.dataset.step);
}, { rootMargin: '-34% 0px -44% 0px', threshold: [0, .25, .5, .75] });
$$('.story-step').forEach(element => stepObserver.observe(element));

$('#story-replay').addEventListener('click', () => {
  if (replayTimer) {
    stopReplay();
    return;
  }
  setStep(0);
  $('#story-replay').textContent = 'Durdur ■';
  replayTimer = setInterval(() => {
    if (activeStep >= 7) {
      stopReplay();
      return;
    }
    setStep(activeStep + 1);
  }, 1350);
});

setStep(0);
