import { element } from './dom.js';
import { reducedMotion } from './motion.js';

const svgNS = 'http://www.w3.org/2000/svg';
const htmlNS = 'http://www.w3.org/1999/xhtml';

function vector(tag, attrs = {}) {
  const item = document.createElementNS(svgNS, tag);
  for (const [key, value] of Object.entries(attrs)) item.setAttribute(key, value);
  return item;
}

function pathBetween(source, target, index) {
  const fromX = source.x + source.width / 2;
  const toX = target.x + target.width / 2;
  if (source.y === target.y && Math.abs(fromX - toX) < source.width * 1.6) {
    const sign = Math.sign(toX - fromX);
    return 'M' + (fromX + sign * source.width / 2) + ' ' + (source.y + source.height / 2) + 'H' + (toX - sign * target.width / 2 - sign * 3);
  }

  const forward = source.y <= target.y;
  const start = source.y + (forward ? source.height - 1 : 0);
  const end = target.y + (forward ? -3 : target.height + 2);
  const channel = start + (forward ? 1 : -1) * (5 + index % 4 * 3);
  if (source.y === target.y) {
    return 'M' + fromX + ' ' + start + 'V' + channel + 'H' + toX + 'V' + (target.y + target.height + 2);
  }
  if (fromX === toX && Math.abs(start - end) < 48) {
    return 'M' + fromX + ' ' + start + 'V' + end;
  }

  // Route long connections between columns instead of drawing through labels.
  const lane = fromX + (fromX < toX ? 1 : -1) * (source.width / 2 + 6 + index % 3 * 3);
  const exit = end + (forward ? -3 : 6);
  return 'M' + fromX + ' ' + start + 'V' + channel + 'H' + lane + 'V' + exit + 'H' + toX + 'V' + end;
}

function createDiagram(canvas, data, id, onSelect) {
  const title = vector('title', { id: id + '-graph-title' });
  title.textContent = 'Architecture components and request paths';
  const description = vector('desc', { id: id + '-graph-description' });
  description.textContent = 'Arrow paths show data movement. Activate any component button to read its description and source.';
  const svg = vector('svg', {
    role: 'group',
    'aria-labelledby': title.id,
    'aria-describedby': description.id,
  });
  const marker = vector('marker', {
    id: id + '-arrow', markerWidth: 8, markerHeight: 8, refX: 5, refY: 3,
    orient: 'auto', markerUnits: 'userSpaceOnUse',
  });
  marker.append(vector('path', { d: 'M0 0L6 3L0 6Z', class: 'diagram-arrow' }));
  const pattern = vector('pattern', { id: id + '-grid', width: 16, height: 16, patternUnits: 'userSpaceOnUse' });
  pattern.append(vector('circle', { class: 'diagram-grid', cx: 3, cy: 3, r: 0.8 }));
  const definitions = vector('defs');
  definitions.append(marker, pattern);
  svg.append(title, description, definitions);
  const regions = data.groups.map(([label, ids]) => {
    const rect = vector('rect', { class: 'diagram-zone', rx: 15 });
    const grid = vector('rect', { fill: 'url(#' + id + '-grid)', rx: 15 });
    const caption = vector('text', { class: 'diagram-caption', x: 12 });
    caption.textContent = label;
    svg.append(rect, grid, caption);
    return { rect, grid, caption, ids };
  });
  const wires = data.edges.map(([a, b]) => {
    const wire = vector('path', { class: 'diagram-wire', 'marker-end': 'url(#' + id + '-arrow)', 'aria-hidden': 'true' });
    svg.append(wire);
    return { a, b, wire };
  });
  const components = new Map(data.nodes.map((node) => {
    const item = vector('foreignObject', { height: 61 });
    const button = document.createElementNS(htmlNS, 'button');
    button.type = 'button';
    button.className = 'graph-chip';
    button.setAttribute('aria-pressed', 'false');
    button.append(node.name, element('span', {}, [node.tech]));
    button.addEventListener('click', () => onSelect(node.id));
    item.append(button);
    svg.append(item);
    return [node.id, { item, button }];
  }));
  const pulse = vector('circle', { class: 'flow-marker', r: 5, visibility: 'hidden', 'aria-hidden': 'true' });
  svg.append(pulse);
  canvas.replaceChildren(svg);
  let lastWidth = 0;
  let generation = 0;
  let frame = 0;

  let layoutFrame = 0;
  function layout(width) {
    layoutFrame = 0;
    if (width === lastWidth) return;
    lastWidth = width;
    const columns = width >= 505 ? 3 : 2;
    const compact = width < 380;
    const rowHeight = compact ? 81 : 61;
    const rowPitch = rowHeight + 20;
    svg.classList.toggle('diagram-compact', compact);
    const positions = new Map();
    let top = 1;

    for (const region of regions) {
      const columnsUsed = Math.min(columns, region.ids.length);
      const gap = 18;
      const nodeWidth = (width - 32 - gap * (columnsUsed - 1)) / columnsUsed;
      const rows = Math.ceil(region.ids.length / columnsUsed);
      const height = 40 + rows * rowPitch;
      for (const background of [region.rect, region.grid]) {
        background.setAttribute('x', '0.5');
        background.setAttribute('y', String(top));
        background.setAttribute('width', String(width - 1));
        background.setAttribute('height', String(height));
      }
      region.caption.setAttribute('y', String(top + 22));
      region.ids.forEach((key, index) => {
        const row = Math.floor(index / columnsUsed);
        const column = row % 2 ? columnsUsed - 1 - index % columnsUsed : index % columnsUsed;
        const x = 16 + column * (nodeWidth + gap);
        const y = top + 36 + row * rowPitch;
        positions.set(key, { x, y, width: nodeWidth, height: rowHeight });
        const { item } = components.get(key);
        item.setAttribute('width', String(nodeWidth));
        item.setAttribute('height', String(rowHeight));
        item.setAttribute('x', String(x));
        item.setAttribute('y', String(y));
      });
      top += height + 11;
    }
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + (top - 9));
    svg.setAttribute('width', String(width));
    svg.setAttribute('height', String(top - 9));
    wires.forEach(({ a, b, wire }, index) => wire.setAttribute('d', pathBetween(positions.get(a), positions.get(b), index)));
  }

  const observer = new ResizeObserver(([entry]) => {
    const width = Math.max(245, Math.floor(entry.contentRect.width));
    if (width === lastWidth) return;
    if (layoutFrame) cancelAnimationFrame(layoutFrame);
    layoutFrame = requestAnimationFrame(() => layout(width));
  });
  observer.observe(canvas);

  function stopPulse() {
    generation += 1;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    pulse.setAttribute('visibility', 'hidden');
  }

  function update(current, previous, seen, failed, animate) {
    stopPulse();
    components.forEach(({ button }, key) => {
      button.setAttribute('aria-pressed', String(key === current));
      if (key === failed) {
        button.dataset.state = 'failed';
        button.setAttribute('aria-description', 'Simulated failure');
      } else if (seen.has(key)) {
        button.dataset.state = 'complete';
        button.setAttribute('aria-description', 'Completed demonstration step');
      } else {
        delete button.dataset.state;
        button.removeAttribute('aria-description');
      }
    });
    let activeWire;
    wires.forEach(({ a, b, wire }) => {
      const match = a === previous && b === current;
      wire.toggleAttribute('data-current', match);
      if (match) activeWire = wire;
    });
    if (!animate || reducedMotion.matches || !activeWire?.hasAttribute('d')) return;
    const length = activeWire.getTotalLength();
    const started = performance.now();
    const run = generation;
    pulse.setAttribute('visibility', 'visible');
    function animatePulse(time) {
      if (run !== generation || document.hidden || reducedMotion.matches) {
        stopPulse();
        return;
      }
      const progress = Math.min(1, (time - started) / 520);
      const point = activeWire.getPointAtLength(length * Math.max(0, progress));
      pulse.setAttribute('cx', String(point.x));
      pulse.setAttribute('cy', String(point.y));
      if (progress < 1) frame = requestAnimationFrame(animatePulse);
      else stopPulse();
    }
    frame = requestAnimationFrame(animatePulse);
  }

  return {
    update,
    stopPulse,
    destroy() {
      stopPulse();
      observer.disconnect();
      if (layoutFrame) cancelAnimationFrame(layoutFrame);
    },
  };
}

function isDataValid(data) {
  const ids = data.nodes.map(({ id }) => id);
  const known = new Set(ids);
  const assigned = data.groups.flatMap(([, group]) => group);
  return known.size === ids.length && assigned.length === ids.length && new Set(assigned).size === ids.length
    && assigned.every((id) => known.has(id))
    && data.edges.flat().every((id) => known.has(id))
    && data.flows.every(({ steps }) => steps.length && steps.every((id) => known.has(id)));
}

export function createFlowInterface(root, config) {
  const bar = element('div', { class: 'demo-bar' });
  const canvas = element('div', { class: 'demo-canvas' });
  const panel = element('div', { class: 'demo-panel', role: 'group', 'aria-label': 'Selected component' });
  const canvasWrapper = element('div', { class: 'demo-body' }, [canvas, panel]);
  const componentSelect = element('select');
  const scenario = element('select');
  const project = config.projects ? element('select') : null;
  const projectOptions = config.projects || [];
  if (project) {
    projectOptions.forEach(({ id, name }) => project.append(element('option', { value: id }, [name])));
    bar.append(element('label', {}, ['Project ', project]));
  }
  bar.append(
    element('label', {}, [config.kind === 'pipeline' ? 'Scenario ' : 'Request flow ', scenario]),
    element('label', {}, ['Component ', componentSelect]),
    element('span', { class: 'demo-badge' }, [config.label]),
  );

  const button = (label, className = 'button') => element('button', { type: 'button', class: className }, [label]);
  const play = button('Play', 'button primary');
  const pause = button('Pause');
  const step = button('Step');
  const reset = button('Reset');
  const status = element('p', { role: 'status' });
  const controls = element('div', { class: 'demo-controls' }, [play, pause, step, reset, status]);
  root.replaceChildren(bar, canvasWrapper, controls);
  let data;
  let diagram;
  let flowIndex = 0;
  let stepIndex = -1;
  let timer = 0;

  const flow = () => data.flows[flowIndex];

  function showNode(id, previous, animate) {
    const selected = data.nodes.find((node) => node.id === id);
    if (!selected) return;
    const seen = new Set(flow().steps.slice(0, stepIndex + 1));
    const failed = seen.has(flow().failure) ? flow().failure : null;
    componentSelect.value = selected.id;
    diagram.update(id, previous, seen, failed, animate);
    const source = 'https://github.com/' + data.repository + '/blob/' + data.revision + '/' + selected.path;
    panel.replaceChildren(
      element('p', { class: 'component-tech' }, [selected.tech]),
      element('h3', {}, [selected.name]),
      element('p', {}, [selected.description]),
      element('a', { href: source }, ['View source']),
    );
  }

  function buttonStates() {
    pause.disabled = !timer;
    play.disabled = Boolean(timer);
    step.disabled = stepIndex === flow().steps.length - 1;
  }

  function halt() {
    if (timer) clearInterval(timer);
    timer = 0;
    buttonStates();
  }

  function selectComponent(id) {
    halt();
    showNode(id);
    const name = data.nodes.find((node) => node.id === id).name;
    status.textContent = 'Selected ' + name + '.';
  }

  function restart() {
    halt();
    stepIndex = -1;
    showNode(flow().steps[0]);
    buttonStates();
    status.textContent = 'Ready. This demonstration runs entirely in your browser.';
  }

  function advance() {
    const { steps, failure } = flow();
    if (stepIndex >= steps.length - 1) return;
    const previous = steps[stepIndex];
    stepIndex += 1;
    const current = steps[stepIndex];
    showNode(current, previous, true);
    const name = data.nodes.find((node) => node.id === current).name;
    const result = current === failure ? ' Simulated failure.' : '';
    const end = stepIndex === steps.length - 1;
    status.textContent = 'Step ' + (stepIndex + 1) + ' of ' + steps.length + ': ' + name + '.' + result
      + (end ? ' Demonstration complete.' : '');
    if (end) {
      const hadPauseFocus = document.activeElement === pause;
      halt();
      if (hadPauseFocus) reset.focus();
    }
    else buttonStates();
  }

  function loadData(next) {
    if (!isDataValid(next)) return false;
    diagram?.destroy();
    data = next;
    flowIndex = 0;
    scenario.replaceChildren(...data.flows.map((entry, index) => element('option', { value: index }, [entry.name])));
    componentSelect.replaceChildren(...data.nodes.map((node) => element('option', { value: node.id }, [node.name])));
    diagram = createDiagram(canvas, data, config.kind, selectComponent);
    restart();
    return true;
  }

  if (!loadData(config.getData(project?.value))) return false;
  project?.addEventListener('change', () => loadData(config.getData(project.value)));
  scenario.addEventListener('change', () => {
    flowIndex = Number(scenario.value);
    restart();
  });
  componentSelect.addEventListener('change', () => selectComponent(componentSelect.value));
  play.addEventListener('click', () => {
    if (stepIndex === flow().steps.length - 1) restart();
    timer = setInterval(advance, reducedMotion.matches ? 1350 : 1120);
    advance();
    if (timer) pause.focus({ preventScroll: true });
  });
  pause.addEventListener('click', () => {
    halt();
    diagram.stopPulse();
    status.textContent = 'Demonstration paused.';
    play.focus();
  });
  step.addEventListener('click', () => {
    halt();
    advance();
    if (step.disabled) reset.focus();
  });
  reset.addEventListener('click', restart);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && timer) {
      halt();
      diagram.stopPulse();
      status.textContent = 'Demonstration paused.';
    }
  });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && timer) {
      halt();
      diagram.stopPulse();
      status.textContent = 'Demonstration paused.';
    }
  }).observe(root);
  root.hidden = false;
  root.parentElement.querySelector('[data-fallback]').open = false;
  return true;
}
