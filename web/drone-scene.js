import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const PART_ORDER = [
  'frame', 'crossbars', 'fasteners', 'pods', 'motors', 'electronics', 'guards', 'props',
];

export const PARTS = {
  frame: {
    name: 'Ana # gövde', type: 'Yapısal · 3D baskı', material: 'Bambu PLA-CF', quantity: '×1',
    desc: 'İki sabit dikey ray, merkez aviyonik tablası, kablo/pil slotları ve 30.5 mm deck deliklerini taşıyan ana yapı.',
    tags: ['98 × 68 mm', '2.2 mm', '30.5 mm deck'], threshold: 0,
  },
  crossbars: {
    name: 'Markalı traversler', type: 'Y ayarı · 3D baskı', material: 'Bambu PLA-CF', quantity: '×2',
    desc: 'Ön/arka motor sırasını Y rayında taşır. X motor podları bu traverslerin anahtarlı kanalı üzerinde hareket eder.',
    tags: ['Hashtag Robotics', '0.55 mm oyuk', 'Y rayı'], threshold: 1,
  },
  fasteners: {
    name: 'M3 bağlantılar', type: 'Kilitleme donanımı', material: 'Metal M3 / baskı fit çifti', quantity: '×8 + ×8',
    desc: 'Dört travers ve dört motor pod kilidi. Baskı çifti yalnızca uyum içindir; motorlu testte metal M3 ve nyloc gerekir.',
    tags: ['M3 × 8 önerilir', 'Nyloc', '8 nokta'], threshold: 2,
  },
  pods: {
    name: 'Motor ray podları', type: 'X ayarı · 3D baskı', material: 'Bambu PLA-CF', quantity: '×4',
    desc: '7 × 16 mm motoru taşıyan bölünmüş kupa. Alt kanal pod yaw hareketini engeller; dış delik ray konumunu kilitler.',
    tags: ['7 mm motor', 'Anahtarlı kanal', 'X rayı'], threshold: 3,
  },
  motors: {
    name: 'Coreless motorlar', type: 'Aktüatör', material: 'Metal gövde', quantity: '×4',
    desc: '7 × 16 mm fırçalı coreless motor sınıfı. 0.8 mm mil ve merkeze dönük kablo çıkışı varsayılmıştır.',
    tags: ['7 × 16 mm', '0.8 mm mil', 'Yön doğrulama'], threshold: 4,
  },
  electronics: {
    name: 'Elektronik hacmi', type: 'Aviyonik zarf · önizleme', material: 'Kapsam dışı donanım', quantity: '×1',
    desc: '36 × 40 × 5 mm görsel zarf. Uçuş kontrolcüsü, alıcı, güç dağıtımı ve batarya nihai BOM içinde henüz tanımlı değildir.',
    tags: ['Önizleme', 'CG merkezi', 'Elektronik TBD'], threshold: 5,
  },
  guards: {
    name: 'Pervane korumaları', type: 'Opsiyonel güvenlik parçası', material: 'Bambu PLA-CF', quantity: '×4',
    desc: '54 mm dış çaplı halka ve sürtünmeli motor-kupası bileziği. Düz basılır, ters çevrilerek pod üzerine sürülür.',
    tags: ['54 mm OD', 'Ters montaj', 'Açıklık kontrolü'], threshold: 6,
  },
  props: {
    name: 'CW / CCW pervaneler', type: 'Fit / display prototipi', material: 'Baskı prototip', quantity: '2 CW + 2 CCW',
    desc: '47 mm, üç kanatlı görsel ve kuru uyum modeli. FDM yüzey, balans ve hub tutuşu uçuş için doğrulanmamıştır.',
    tags: ['47 mm', '3 kanat', 'Uçuşta kullanma'], threshold: 7,
  },
};

export const ASSEMBLY_STEPS = [
  { title: '01 · Ana gövde', note: 'İki sabit dikey ray ve merkez aviyonik tablası ana taşıyıcıyı oluşturur.' },
  { title: '02 · Markalı traversler', note: 'İki travers gövdenin üst yüzeyine gelir ve Y ekseninde simetrik konumlanır.' },
  { title: '03 · M3 travers kilitleri', note: 'Dört kesişim alçak profilli M3 başlar ve alttaki somunlarla kilitlenir.' },
  { title: '04 · Motor podları', note: 'Dört anahtarlı pod traverslere sürülür ve dış deliklerinden kilitlenir.' },
  { title: '05 · 7 × 16 mm motorlar', note: 'Motorlar kupalara mil yüklenmeden, eşit yükseklikte bastırılır.' },
  { title: '06 · Elektronik hacmi', note: 'Kontrolcü ve güç sistemi geometrik merkeze, kablo yollarını kapatmadan yerleşir.' },
  { title: '07 · Opsiyonel korumalar', note: 'Korumalar ters çevrilerek motor kupalarına sürülür; halka açıklığı ölçülür.' },
  { title: '08 · CW / CCW pervaneler', note: 'İki yön çapraz eşleştirilir. Baskı pervaneler yalnızca kuru uyum ve görünüm içindir.' },
];

const ASSET = {
  frame: new URL('../hashtag_base_frame.stl', import.meta.url),
  crossbar: new URL('../hashtag_crossbar_print.stl', import.meta.url),
  pod: new URL('../hashtag_motor_slider_7mm.stl', import.meta.url),
  guard: new URL('../hashtag_prop_guard_47mm.stl', import.meta.url),
  propCW: new URL('../hashtag_propeller_cw_print.stl', import.meta.url),
  propCCW: new URL('../hashtag_propeller_ccw_print.stl', import.meta.url),
};

const COLORS = {
  frame: 0x252830,
  crossbars: 0xff6518,
  fasteners: 0xa8adb7,
  pods: 0x1d2026,
  motors: 0xb7bac2,
  electronics: 0x236f86,
  guards: 0x30343d,
  props: 0xd8dbe1,
};

function fallbackBox(width, depth, height, radius = 1) {
  return new RoundedBoxGeometry(width, depth, height, 3, radius);
}

function cylinderZ(radius, height, segments = 40) {
  const geometry = new THREE.CylinderGeometry(radius, radius, height, segments);
  geometry.rotateX(Math.PI / 2);
  return geometry;
}

function fallbackGeometry(id) {
  if (id === 'frame') return fallbackBox(68, 98, 2.2, 2);
  if (id === 'crossbar') return fallbackBox(100, 7, 2.2, 1.6);
  if (id === 'pod') return fallbackBox(21, 13, 12.6, 2);
  if (id === 'guard') return new THREE.TorusGeometry(26, 1, 10, 72);
  return cylinderZ(23.5, .8, 64);
}

export class DroneScene {
  constructor(options) {
    this.canvas = options.canvas;
    this.labelLayer = options.labelLayer || null;
    this.onProgress = options.onProgress || (() => {});
    this.onSelect = options.onSelect || (() => {});
    this.interactive = options.interactive !== false;
    this.storyStep = 7;
    this.explodeTarget = 0;
    this.explode = 0;
    this.motorXTarget = 31;
    this.motorYTarget = 31;
    this.motorX = 31;
    this.motorY = 31;
    this.selectedId = null;
    this.labelsOn = false;
    this.nodes = [];
    this.partNodes = Object.fromEntries(PART_ORDER.map(id => [id, []]));
    this.partState = Object.fromEntries(PART_ORDER.map(id => [id, { opacity: 1, enabled: true }]));
    this.labelEls = new Map();
    this.cameraGoal = null;
    this.targetGoal = null;
    this.running = true;
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  async init() {
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(38, 1, .1, 1000);
    this.camera.up.set(0, 0, 1);
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = .075;
    this.controls.minDistance = 70;
    this.controls.maxDistance = 360;
    this.controls.target.set(0, 0, 8);
    this.controls.addEventListener('start', () => { this.cameraGoal = null; this.targetGoal = null; });

    this.model = new THREE.Group();
    this.model.rotation.z = -.04;
    this.scene.add(this.model);
    this.makeMaterials();
    this.makeLights();

    const geometries = await this.loadGeometries();
    this.buildModel(geometries);
    this.buildLabels();
    this.bindPointerSelection();
    this.bindResize();
    this.setView('iso', true);
    this.animate();
    return this;
  }

  makeMaterials() {
    this.materials = {};
    PART_ORDER.forEach(id => {
      const isElectronics = id === 'electronics';
      const mat = new THREE.MeshStandardMaterial({
        color: COLORS[id],
        roughness: id === 'fasteners' || id === 'motors' ? .35 : .62,
        metalness: id === 'fasteners' || id === 'motors' ? .58 : .08,
        transparent: true,
        opacity: isElectronics ? .72 : 1,
        side: THREE.DoubleSide,
      });
      mat.userData.baseColor = new THREE.Color(COLORS[id]);
      mat.userData.baseOpacity = isElectronics ? .72 : 1;
      this.materials[id] = mat;
    });
  }

  makeLights() {
    this.scene.add(new THREE.HemisphereLight(0xf7f8ff, 0x10131a, 2.2));
    const key = new THREE.DirectionalLight(0xfff4ea, 3.7);
    key.position.set(90, -120, 170);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0x5baeff, 2.3);
    rim.position.set(-110, 80, 90);
    this.scene.add(rim);
    const warm = new THREE.PointLight(0xff6820, 80, 260, 2);
    warm.position.set(0, 0, 95);
    this.scene.add(warm);

    const grid = new THREE.GridHelper(310, 30, 0x252932, 0x191c23);
    grid.rotation.x = Math.PI / 2;
    grid.position.z = -5;
    grid.material.transparent = true;
    grid.material.opacity = .35;
    this.scene.add(grid);
  }

  async loadGeometries() {
    const loader = new STLLoader();
    const entries = Object.entries(ASSET);
    let complete = 0;
    const values = await Promise.all(entries.map(async ([id, url]) => {
      let geometry;
      try {
        geometry = await loader.loadAsync(url.href);
        geometry.computeVertexNormals();
      } catch (error) {
        console.warn(`Geometry fallback: ${id}`, error);
        geometry = fallbackGeometry(id.replace('propCW', 'prop').replace('propCCW', 'prop'));
      }
      complete += 1;
      this.onProgress(complete / entries.length, id);
      return [id, geometry];
    }));
    return Object.fromEntries(values);
  }

  mesh(geometry, partId) {
    const mesh = new THREE.Mesh(geometry, this.materials[partId]);
    mesh.userData.partId = partId;
    return mesh;
  }

  addNode(partId, object, base, explode, entry) {
    object.traverse(child => {
      if (!child.isMesh) return;
      child.userData.partId = partId;
      child.material = this.materials[partId];
    });
    const node = { partId, object, base, explode, entry };
    const p = base(this.motorX, this.motorY);
    object.position.set(p[0], p[1], p[2]);
    this.model.add(object);
    this.nodes.push(node);
    this.partNodes[partId].push(node);
    return object;
  }

  buildModel(g) {
    this.addNode('frame', this.mesh(g.frame, 'frame'), () => [0, 0, 0], [0, 0, -8], [0, 0, -32]);

    [-1, 1].forEach(sy => {
      this.addNode('crossbars', this.mesh(g.crossbar, 'crossbars'), (mx, my) => [0, sy * my, 2.2], [0, sy * 14, 10], [0, sy * 42, 28]);
    });

    [-1, 1].forEach(sx => [-1, 1].forEach(sy => {
      const pod = this.mesh(g.pod, 'pods');
      this.addNode('pods', pod, (mx, my) => [sx * mx, sy * my, 3.05], [sx * 22, sy * 22, 19], [sx * 36, sy * 36, 44]);

      const motor = this.mesh(cylinderZ(3.5, 16, 48), 'motors');
      this.addNode('motors', motor, (mx, my) => [sx * mx, sy * my, 12.85], [sx * 27, sy * 27, 34], [sx * 42, sy * 42, 68]);

      const shaft = this.mesh(cylinderZ(.4, 3.5, 24), 'fasteners');
      this.addNode('motors', shaft, (mx, my) => [sx * mx, sy * my, 22.6], [sx * 27, sy * 27, 34], [sx * 42, sy * 42, 68]);

      const guard = this.mesh(g.guard, 'guards');
      guard.rotation.x = Math.PI;
      this.addNode('guards', guard, (mx, my) => [sx * mx, sy * my, 24.25], [sx * 36, sy * 36, 44], [sx * 55, sy * 55, 85]);

      const propGeometry = sx * sy > 0 ? g.propCW : g.propCCW;
      const prop = this.mesh(propGeometry, 'props');
      prop.rotation.z = sx < 0 ? Math.PI / 6 : 0;
      this.addNode('props', prop, (mx, my) => [sx * mx, sy * my, 22.85], [sx * 45, sy * 45, 58], [sx * 64, sy * 64, 105]);

      const podFastener = this.fastenerPair();
      this.addNode('fasteners', podFastener, (mx, my) => [sx * (mx + 7.5), sy * my, 0], [sx * 18, sy * 13, 24], [sx * 28, sy * 20, 52]);
    }));

    [-1, 1].forEach(sx => [-1, 1].forEach(sy => {
      const frameFastener = this.fastenerPair();
      this.addNode('fasteners', frameFastener, (mx, my) => [sx * 31, sy * my, 0], [sx * 10, sy * 14, 20], [sx * 18, sy * 26, 46]);
    }));

    const electronics = new THREE.Group();
    const shell = this.mesh(fallbackBox(36, 40, 5, 3), 'electronics');
    shell.position.z = 2.5;
    electronics.add(shell);
    const board = this.mesh(fallbackBox(29, 33, 1.2, 1.8), 'electronics');
    board.position.z = 5.5;
    electronics.add(board);
    this.addNode('electronics', electronics, () => [0, 0, 2.2], [0, 0, 38], [0, 0, 72]);
  }

  fastenerPair() {
    const group = new THREE.Group();
    const head = this.mesh(cylinderZ(3.1, 1.4, 6), 'fasteners');
    head.position.z = 4.5;
    const shank = this.mesh(cylinderZ(1.45, 7.5, 36), 'fasteners');
    shank.position.z = .75;
    const nut = this.mesh(cylinderZ(3.5, 2.8, 6), 'fasteners');
    nut.position.z = -1.4;
    group.add(head, shank, nut);
    return group;
  }

  buildLabels() {
    if (!this.labelLayer) return;
    PART_ORDER.forEach(id => {
      const label = document.createElement('span');
      label.className = 'part-label';
      label.textContent = PARTS[id].name;
      this.labelLayer.appendChild(label);
      this.labelEls.set(id, label);
    });
  }

  bindResize() {
    this.resizeObserver = new ResizeObserver(() => {
      const rect = this.canvas.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      this.renderer.setSize(width, height, false);
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
    });
    this.resizeObserver.observe(this.canvas);
  }

  bindPointerSelection() {
    if (!this.interactive) return;
    const ray = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let down = null;
    this.canvas.addEventListener('pointerdown', event => { down = [event.clientX, event.clientY, performance.now()]; });
    this.canvas.addEventListener('pointerup', event => {
      if (!down || Math.hypot(event.clientX - down[0], event.clientY - down[1]) > 7 || performance.now() - down[2] > 450) return;
      const rect = this.canvas.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      ray.setFromCamera(pointer, this.camera);
      const hits = ray.intersectObjects(this.model.children, true).filter(hit => {
        const id = hit.object.userData.partId;
        return id && this.partState[id].opacity > .35 && this.partState[id].enabled;
      });
      this.selectPart(hits[0]?.object.userData.partId || null);
    });
  }

  selectPart(id) {
    this.selectedId = id && PARTS[id] ? id : null;
    this.onSelect(this.selectedId, this.selectedId ? PARTS[this.selectedId] : null);
  }

  setView(name, immediate = false) {
    const positions = {
      iso: [120, -145, 104],
      top: [0, -.01, 225],
      side: [0, -225, 31],
      front: [-225, 0, 31],
    };
    const pos = positions[name] || positions.iso;
    this.camera.up.set(name === 'top' ? 0 : 0, name === 'top' ? 1 : 0, name === 'top' ? 0 : 1);
    this.cameraGoal = new THREE.Vector3(...pos);
    this.targetGoal = new THREE.Vector3(0, 0, 8);
    if (immediate) {
      this.camera.position.copy(this.cameraGoal);
      this.controls.target.copy(this.targetGoal);
      this.cameraGoal = null;
      this.targetGoal = null;
      this.controls.update();
    }
  }

  setAutoRotate(on) {
    this.controls.autoRotate = Boolean(on) && !this.reducedMotion;
    this.controls.autoRotateSpeed = .7;
  }

  setLabels(on) {
    this.labelsOn = Boolean(on);
    if (this.labelLayer) this.labelLayer.classList.toggle('visible', this.labelsOn);
  }

  setExplode(value) {
    this.explodeTarget = THREE.MathUtils.clamp(value, 0, 1);
  }

  setAssemblyStep(step) {
    this.storyStep = THREE.MathUtils.clamp(Math.round(step), 0, 7);
    this.explodeTarget = 0;
    this.selectPart(null);
  }

  setAdjustment(xSpacing, ySpacing) {
    this.motorXTarget = THREE.MathUtils.clamp(xSpacing / 2, 28.7, 39.3);
    this.motorYTarget = THREE.MathUtils.clamp(ySpacing / 2, 26.5, 35.5);
  }

  setPartVisibility(id, visible) {
    if (!this.partState[id]) return;
    this.partState[id].enabled = Boolean(visible);
    if (!visible && this.selectedId === id) this.selectPart(null);
  }

  updateNodes() {
    this.explode += (this.explodeTarget - this.explode) * (this.reducedMotion ? 1 : .09);
    this.motorX += (this.motorXTarget - this.motorX) * (this.reducedMotion ? 1 : .1);
    this.motorY += (this.motorYTarget - this.motorY) * (this.reducedMotion ? 1 : .1);

    PART_ORDER.forEach(id => {
      const state = this.partState[id];
      const inStory = this.storyStep >= PARTS[id].threshold;
      const targetOpacity = state.enabled && inStory ? 1 : 0;
      state.opacity += (targetOpacity - state.opacity) * (this.reducedMotion ? 1 : .105);
      const selectedFactor = this.selectedId && this.selectedId !== id ? .16 : 1;
      const mat = this.materials[id];
      mat.opacity = state.opacity * mat.userData.baseOpacity * selectedFactor;
      mat.depthWrite = mat.opacity > .55;
      mat.color.copy(mat.userData.baseColor);
      mat.emissive.setHex(this.selectedId === id ? 0xff5b18 : 0x000000);
      mat.emissiveIntensity = this.selectedId === id ? .28 : 0;
    });

    this.nodes.forEach(node => {
      const state = this.partState[node.partId];
      const base = node.base(this.motorX, this.motorY);
      const entryFactor = 1 - state.opacity;
      const target = new THREE.Vector3(
        base[0] + node.explode[0] * this.explode + node.entry[0] * entryFactor,
        base[1] + node.explode[1] * this.explode + node.entry[1] * entryFactor,
        base[2] + node.explode[2] * this.explode + node.entry[2] * entryFactor,
      );
      node.object.position.lerp(target, this.reducedMotion ? 1 : .1);
      node.object.visible = state.opacity > .006;
    });
  }

  updateLabels() {
    if (!this.labelsOn || !this.labelLayer) return;
    const rect = this.canvas.getBoundingClientRect();
    PART_ORDER.forEach(id => {
      const label = this.labelEls.get(id);
      const node = this.partNodes[id][0];
      const state = this.partState[id];
      if (!label || !node || state.opacity < .4) {
        if (label) label.style.display = 'none';
        return;
      }
      const point = new THREE.Vector3();
      node.object.getWorldPosition(point);
      point.project(this.camera);
      const visible = point.z < 1 && Math.abs(point.x) < 1.15 && Math.abs(point.y) < 1.15;
      label.style.display = visible ? 'block' : 'none';
      label.style.left = `${(point.x * .5 + .5) * rect.width}px`;
      label.style.top = `${(-point.y * .5 + .5) * rect.height}px`;
    });
  }

  animate() {
    if (!this.running) return;
    requestAnimationFrame(() => this.animate());
    this.updateNodes();
    if (this.cameraGoal && this.targetGoal) {
      const alpha = this.reducedMotion ? 1 : .09;
      this.camera.position.lerp(this.cameraGoal, alpha);
      this.controls.target.lerp(this.targetGoal, alpha);
      if (this.camera.position.distanceTo(this.cameraGoal) < .2) {
        this.camera.position.copy(this.cameraGoal);
        this.controls.target.copy(this.targetGoal);
        this.cameraGoal = null;
        this.targetGoal = null;
      }
    }
    this.controls.update();
    this.updateLabels();
    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    this.running = false;
    this.resizeObserver?.disconnect();
    this.renderer?.dispose();
  }
}
