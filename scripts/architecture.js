import { architectures } from './data/architecture.js';
import { projectCards, projectContent } from './data/projects.js';
import { createFlowInterface } from './flow.js';

export function initArchitecture(root) {
  createFlowInterface(root, {
    kind: 'architecture',
    label: 'Architecture demonstration',
    projects: projectCards().map((card) => ({ id: card.dataset.project, name: projectContent(card).name })),
    getData: (id) => architectures[id],
  });
}
