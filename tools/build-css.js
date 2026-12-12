// Builds css/output.css with the locally installed Tailwind CSS v4 CLI.
// Usage: node build-css.js [--watch]
const { spawnSync } = require('child_process');
const path = require('path');
const tools = __dirname;
const cli = path.join(tools, 'node_modules', '@tailwindcss', 'cli', 'dist', 'index.mjs');
const args = [cli, '-i', path.join(tools, '..', 'css', 'input.css'), '-o', path.join(tools, '..', 'css', 'output.css')];
if (process.argv.includes('--watch')) args.push('--watch'); else args.push('--minify');
const r = spawnSync(process.execPath, args, {
  stdio: 'inherit',
  env: Object.assign({}, process.env, { NODE_PATH: path.join(tools, 'node_modules') })
});
process.exit(r.status === null ? 1 : r.status);
