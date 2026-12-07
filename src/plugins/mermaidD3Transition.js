import path from 'node:path';
import {fileURLToPath} from 'node:url';

const clientModule = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '../client/mermaidD3Transition.js',
);

export default function mermaidD3TransitionPlugin() {
  return {
    name: 'mermaid-d3-transition',
    getClientModules() {
      return [clientModule];
    },
  };
}
