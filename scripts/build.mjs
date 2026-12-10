// Builds app/ into dist/: stamps the commit into the page (plan R6) and fills config.js.
// BOARD_API and BOARD_SESSION come from the environment, so the session stays out of the source.
import { execFileSync } from 'node:child_process';
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
if (git('status', '--porcelain')) throw new Error('Commit first: the stamped sha must name this exact source.');
const { BOARD_API, BOARD_SESSION } = process.env;
if (!BOARD_API || !BOARD_SESSION) throw new Error('Set BOARD_API and BOARD_SESSION.');

const sha = git('rev-parse', 'HEAD');
rmSync('dist', { recursive: true, force: true });
cpSync('app', 'dist', { recursive: true });
writeFileSync(
  'dist/config.js',
  `export const API = ${JSON.stringify(BOARD_API)};\nexport const SESSION = ${JSON.stringify(BOARD_SESSION)};\n`,
);
const page = readFileSync('dist/index.html', 'utf8');
writeFileSync(
  'dist/index.html',
  page
    .replace('name="build" content="dev"', `name="build" content="${sha}"`)
    .replace('data-testid="build-sha">dev<', `data-testid="build-sha">${sha}<`),
);
console.log(sha);
