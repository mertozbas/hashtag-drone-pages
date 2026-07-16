import { DroneScene, PARTS, PART_ORDER, ASSEMBLY_STEPS } from './drone-scene.js';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

const loading = $('#loading-screen');
const loadingBar = $('#loading-bar');
const loadingText = $('#loading-text');
const loadNames = {
  frame: 'Ana gövde yüklendi', crossbar: 'Markalı traversler yüklendi', pod: 'Motor podları yüklendi',
  guard: 'Koruma halkaları yüklendi', propCW: 'CW pervane yüklendi', propCCW: 'CCW pervane yüklendi',
};

let activePart = null;
const scene = new DroneScene({
  canvas: $('#drone-canvas'),
  labelLayer: $('#label-layer'),
  onProgress(progress, id) {
    loadingBar.style.width = `${Math.round(progress * 100)}%`;
    loadingText.textContent = loadNames[id] || '3D geometri hazırlanıyor…';
  },
  onSelect(id, meta) {
    activePart = id;
    updateInspector(id, meta);
    $$('.part-button').forEach(button => button.classList.toggle('active', button.dataset.part === id));
  },
});

try {
  await scene.init();
  loadingText.textContent = 'Hazır';
  loadingBar.style.width = '100%';
  setTimeout(() => loading.classList.add('done'), 260);
} catch (error) {
  console.error(error);
  loadingText.textContent = '3D görünüm için WebGL destekli bir tarayıcı gerekiyor.';
  loadingBar.style.width = '100%';
  loadingBar.style.background = 'var(--red)';
}

function updateInspector(id, meta) {
  const inspector = $('#part-inspector');
  if (!id || !meta) {
    inspector.classList.remove('open');
    inspector.setAttribute('aria-hidden', 'true');
    return;
  }
  $('#inspector-type').textContent = meta.type;
  $('#inspector-name').textContent = meta.name;
  $('#inspector-desc').textContent = meta.desc;
  $('#inspector-material').textContent = meta.material;
  $('#inspector-quantity').textContent = meta.quantity;
  $('#inspector-tags').innerHTML = meta.tags.map(tag => `<span>${tag}</span>`).join('');
  inspector.classList.add('open');
  inspector.setAttribute('aria-hidden', 'false');
}

$('#inspector-close').addEventListener('click', () => scene.selectPart(null));

const partsStrip = $('#parts-strip');
PART_ORDER.forEach((id, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'part-button';
  button.dataset.part = id;
  button.innerHTML = `<span>${String(index + 1).padStart(2, '0')}</span><b>${PARTS[id].name}</b>`;
  button.addEventListener('click', () => scene.selectPart(activePart === id ? null : id));
  partsStrip.appendChild(button);
});

let activeTab = 'inspect';
function setTab(name) {
  activeTab = name;
  $$('.dock-tab').forEach(button => {
    const active = button.dataset.tab === name;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
  });
  $$('.dock-panel').forEach(panel => {
    const active = panel.dataset.panel === name;
    panel.classList.toggle('active', active);
    panel.hidden = !active;
  });
  if (name !== 'assembly') {
    stopAssembly();
    scene.setAssemblyStep(7);
  }
  if (name === 'parts') scene.setLabels(true);
  if (name === 'safety') scene.setView('top');
}

$$('.dock-tab').forEach(button => button.addEventListener('click', () => setTab(button.dataset.tab)));

$$('[data-view]').forEach(button => button.addEventListener('click', () => {
  $$('[data-view]').forEach(item => item.classList.toggle('active', item === button));
  scene.setView(button.dataset.view);
}));

$('#reset-view').addEventListener('click', () => {
  scene.setView('iso');
  scene.setAdjustment(62, 62);
  $('#x-spacing').value = '62';
  $('#y-spacing').value = '62';
  updateClearance();
});

$('#auto-rotate').addEventListener('change', event => scene.setAutoRotate(event.target.checked));
$('#labels-toggle').addEventListener('change', event => scene.setLabels(event.target.checked));
$('#explode-range').addEventListener('input', event => {
  stopAssembly();
  scene.setAssemblyStep(7);
  const value = Number(event.target.value);
  $('#explode-output').textContent = `${value}%`;
  scene.setExplode(value / 100);
});

const assemblySteps = $('#assembly-steps');
ASSEMBLY_STEPS.forEach((step, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', step.title);
  button.addEventListener('click', () => {
    stopAssembly();
    setAssemblyStep(index);
  });
  assemblySteps.appendChild(button);
});

let currentAssemblyStep = 0;
let assemblyTimer = null;
function setAssemblyStep(index) {
  currentAssemblyStep = Math.max(0, Math.min(7, index));
  scene.setAssemblyStep(currentAssemblyStep);
  $('#assembly-title').textContent = ASSEMBLY_STEPS[currentAssemblyStep].title;
  $('#assembly-note').textContent = ASSEMBLY_STEPS[currentAssemblyStep].note;
  [...assemblySteps.children].forEach((button, buttonIndex) => {
    button.classList.toggle('active', buttonIndex === currentAssemblyStep);
    button.classList.toggle('done', buttonIndex < currentAssemblyStep);
  });
}

function stopAssembly() {
  if (assemblyTimer) clearInterval(assemblyTimer);
  assemblyTimer = null;
  $('#assembly-play').textContent = '▶ Montajı oynat';
}

$('#assembly-play').addEventListener('click', () => {
  if (assemblyTimer) {
    stopAssembly();
    return;
  }
  setAssemblyStep(0);
  $('#assembly-play').textContent = '■ Durdur';
  assemblyTimer = setInterval(() => {
    if (currentAssemblyStep >= 7) {
      stopAssembly();
      return;
    }
    setAssemblyStep(currentAssemblyStep + 1);
  }, 1250);
});
setAssemblyStep(0);
scene.setAssemblyStep(7);

function updateClearance() {
  const x = Number($('#x-spacing').value);
  const y = Number($('#y-spacing').value);
  const minSpacing = Math.min(x, y);
  const propGap = minSpacing - 47;
  const guardGap = minSpacing - 54;
  $('#x-spacing-output').textContent = `${x.toFixed(1)} mm`;
  $('#y-spacing-output').textContent = `${y.toFixed(1)} mm`;
  $('#prop-gap').textContent = `${propGap.toFixed(1)} mm`;
  $('#guard-gap').textContent = `${guardGap.toFixed(1)} mm`;
  const guardsOn = $('#guards-toggle').checked;
  const warning = propGap < 2 || (guardsOn && guardGap < 2);
  $('#clearance-readout').classList.toggle('warning', warning);
  $('#clearance-status').textContent = warning ? 'Koruma halkası çakışabilir' : 'Geometri uygun';
  scene.setAdjustment(x, y);
}

['#x-spacing', '#y-spacing'].forEach(selector => $(selector).addEventListener('input', updateClearance));
$('#guards-toggle').addEventListener('change', event => { scene.setPartVisibility('guards', event.target.checked); updateClearance(); });
$('#props-toggle').addEventListener('change', event => scene.setPartVisibility('props', event.target.checked));
$('#electronics-toggle').addEventListener('change', event => scene.setPartVisibility('electronics', event.target.checked));
updateClearance();

const requestedTab = new URLSearchParams(location.search).get('tab');
if (requestedTab && $(`.dock-tab[data-tab="${requestedTab}"]`)) setTab(requestedTab);

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') scene.selectPart(null);
  if (event.key.toLowerCase() === 'r') $('#reset-view').click();
});
