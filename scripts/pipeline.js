import { pipeline } from './data/pipeline.js';
import { createFlowInterface } from './flow.js';

export function initPipeline(root) {
  createFlowInterface(root, {
    kind: 'pipeline',
    label: 'Simulated workflow',
    getData: () => pipeline,
  });
}
