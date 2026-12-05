const svg = 'http://www.w3.org/2000/svg';
const tiles = ['top-left', 'top', 'top-right', 'left', 'right', 'bottom-left', 'bottom', 'bottom-right'];
const assets = tiles.map((tile) => new URL('../assets/optics/' + tile + '.png', import.meta.url).href);
const visibilityQueries = ['(prefers-reduced-transparency: reduce)', '(prefers-contrast: more)', '(forced-colors: active)'];

function vector(tag, attributes) {
  const node = document.createElementNS(svg, tag);
  setVector(node, attributes);
  return node;
}

function setVector(node, attributes) {
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
}

function loadMap(url) {
  const image = new Image();
  image.src = url;
  return image.decode();
}

export function supportsOpticalBackdrop() {
  const chromium = navigator.userAgentData?.brands.some(({ brand }) => brand === 'Chromium');
  return Boolean(chromium && CSS.supports('backdrop-filter', 'url("#optical-filter")'));
}

function createLens(surface, definitions, index) {
  const id = 'optical-filter-' + index;
  const filter = vector('filter', {
    id,
    filterUnits: 'userSpaceOnUse',
    primitiveUnits: 'userSpaceOnUse',
    'color-interpolation-filters': 'sRGB',
  });
  const field = vector('feFlood', { 'flood-color': '#808080', result: 'neutral' });
  const patches = assets.map((href, tile) => vector('feImage', {
    href,
    preserveAspectRatio: 'none',
    result: 'patch-' + tile,
  }));
  const merge = vector('feMerge', { result: 'lens-normals' });
  merge.append(vector('feMergeNode', { in: 'neutral' }), ...patches.map((_, tile) => (
    vector('feMergeNode', { in: 'patch-' + tile })
  )));
  const bend = vector('feDisplacementMap', {
    in: 'SourceGraphic',
    in2: 'lens-normals',
    xChannelSelector: 'R',
    yChannelSelector: 'G',
  });
  filter.append(field, ...patches, merge, bend);
  definitions.append(filter);
  surface.style.setProperty('--optical-filter', 'url("#' + id + '")');
  let previousSize;

  return function resize(width, height, radius, strength) {
    const bevel = Math.min(radius, width / 2, height / 2);
    if (bevel < 1) return false;
    const size = [width, height, bevel, strength].join('/');
    if (previousSize === size) return true;
    previousSize = size;

    const right = width - bevel;
    const bottom = height - bevel;
    const middleWidth = Math.max(0.01, width - 2 * bevel);
    const middleHeight = Math.max(0.01, height - 2 * bevel);
    setVector(filter, { x: -1, y: -1, width: width + 2, height: height + 2 });
    setVector(bend, { x: 0, y: 0, width, height, scale: strength });
    const positions = [
      [0, 0, bevel, bevel], [bevel, 0, middleWidth, bevel], [right, 0, bevel, bevel],
      [0, bevel, bevel, middleHeight], [right, bevel, bevel, middleHeight],
      [0, bottom, bevel, bevel], [bevel, bottom, middleWidth, bevel], [right, bottom, bevel, bevel],
    ];
    positions.forEach(([x, y, tileWidth, tileHeight], tile) => {
      setVector(patches[tile], { x, y, width: tileWidth, height: tileHeight });
    });
    return true;
  };
}

export async function initOptics() {
  const surfaces = [...document.querySelectorAll('[data-optical]')];
  if (!surfaces.length) return;
  const preferences = visibilityQueries.map((query) => matchMedia(query));
  const allowsBlur = CSS.supports('backdrop-filter', 'blur(1px)');
  const opticalCapable = 'ResizeObserver' in window && supportsOpticalBackdrop();
  let rendererReady = false;
  let frame = 0;
  const resized = new Map();

  function update() {
    frame = 0;
    const opaque = preferences.some((preference) => preference.matches);
    const measured = surfaces.map((surface) => {
      const { width, height } = surface.getBoundingClientRect();
      const style = getComputedStyle(surface);
      return [surface, width, height, parseFloat(style.borderTopLeftRadius), parseFloat(style.getPropertyValue('--optical-strength'))];
    });
    for (const [surface, width, height, radius, strength] of measured) {
      const solid = opaque || surface.closest('[data-menu-open]') || !allowsBlur;
      let mode = solid ? 'solid' : 'frosted';
      if (!solid && rendererReady && width && height && resized.get(surface)(width, height, radius, strength)) {
        mode = 'refractive';
      }
      surface.dataset.opticalMode = mode;
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  preferences.forEach((preference) => preference.addEventListener('change', schedule));
  const header = document.querySelector('.site-header');
  if (header) new MutationObserver(schedule).observe(header, { attributes: true, attributeFilter: ['data-menu-open'] });
  const top = document.querySelector('.floating-top');
  if (top) new MutationObserver(schedule).observe(top, { attributes: true, attributeFilter: ['hidden'] });
  schedule();
  if (!opticalCapable) return;

  try {
    await Promise.all(assets.map(loadMap));
  } catch {
    return;
  }

  const symbol = vector('svg', { class: 'optics-definitions', 'aria-hidden': 'true', width: 0, height: 0 });
  const definitions = vector('defs', {});
  symbol.append(definitions);
  document.body.append(symbol);
  const observer = new ResizeObserver(schedule);
  surfaces.forEach((surface, index) => {
    resized.set(surface, createLens(surface, definitions, index));
    observer.observe(surface);
  });
  rendererReady = true;
  schedule();
}
