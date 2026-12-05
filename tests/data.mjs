import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { architectures } from '../scripts/data/architecture.js';
import { pipeline } from '../scripts/data/pipeline.js';

const html = await readFile('index.html', 'utf8');
const projects = [...html.matchAll(/<article\b[^>]*\bdata-project="([a-z]+)"[^>]*>([\s\S]*?)<\/article>/g)];
assert.deepEqual(projects.map(([, id]) => id), Object.keys(architectures));

for (const [, id, card] of projects) {
  const repository = architectures[id].repository;
  assert(card.includes('href="https://github.com/' + repository + '"'));
  assert.match(card, /class="project-intro"[^>]*>[^<]+/);
  assert.match(card, /class="tags"[^>]*>\s+<li>[^<]+/);
}

for (const graph of [...Object.values(architectures), pipeline]) {
  assert.match(graph.revision, /^[a-f0-9]{40}$/);
  assert.match(graph.repository, /^Manan-2805\/[a-z0-9-]+$/i);
  const ids = graph.nodes.map((node) => node.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(graph.groups.flatMap(([, members]) => members).sort(), [...ids].sort());
  for (const node of graph.nodes) {
    assert.match(node.path, /^(?:[\w.-]+\/)*[\w.-]+$/);
    assert(!node.path.split('/').includes('..'));
    assert(node.tech && node.name && node.description);
  }
  for (const edge of graph.edges) assert(edge.length === 2 && edge.every((id) => ids.includes(id)));
  for (const { steps, failure } of graph.flows) {
    assert(steps.length > 1 && steps.every((id) => ids.includes(id)));
    assert(!failure || steps.includes(failure));
    for (let position = 1; position < steps.length; position += 1) {
      const [previous, current] = steps.slice(position - 1, position + 1);
      assert(graph.edges.some(([from, to]) => from === previous && to === current), previous + ' to ' + current);
    }
  }
}
console.log('Passed project text, repository and diagram consistency checks.');
