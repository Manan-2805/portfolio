import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createServer } from 'node:net';
import { chromium } from '@playwright/test';
import { createPortfolioServer } from './server.mjs';

const remotePort = await new Promise((resolvePort) => {
  const temporary = createServer().listen(0, '127.0.0.1', () => {
    const { port } = temporary.address();
    temporary.close(() => resolvePort(port));
  });
});

const outputRoot = resolve('.verification');
await mkdir(outputRoot, { recursive: true });
const profileDir = await mkdtemp(resolve(outputRoot, 'lighthouse-'));
const chrome = spawn(process.env.CHROME_PATH || chromium.executablePath(), [
  '--headless=new', '--no-sandbox', '--disable-dev-shm-usage',
  '--remote-debugging-port=' + remotePort, '--user-data-dir=' + resolve(profileDir, 'browser'),
  'about:blank',
], { stdio: 'ignore' });

const server = createPortfolioServer().listen(0, '127.0.0.1');
await once(server, 'listening');
const url = 'http://127.0.0.1:' + server.address().port + '/portfolio/';
const lhci = resolve('node_modules/@lhci/cli/src/cli.js');
const profiles = ['mobile', 'desktop'];
const summary = {};
const assertionFailures = [];

function run(cwd, args) {
  return new Promise((resolveRun, reject) => {
    const subprocess = spawn(process.execPath, [lhci, ...args], { cwd, stdio: 'inherit' });
    subprocess.on('error', reject);
    subprocess.on('exit', (code) => {
      if (code === 0) resolveRun();
      else reject(new Error('Lighthouse CI ' + args[0] + ' exited ' + code));
    });
  });
}

try {
  const endpoint = 'http://127.0.0.1:' + remotePort + '/json/version';
  let ready = false;
  for (let i = 0; i < 60 && !ready; i += 1) {
    if (chrome.exitCode !== null) throw new Error('Chromium exited before Lighthouse started');
    const result = await fetch(endpoint).catch(() => null);
    ready = result?.ok;
    if (!ready) await new Promise((done) => setTimeout(done, 200));
  }
  if (!ready) throw new Error('Chromium did not start its local debugging endpoint');

  for (const profile of profiles) {
    const directory = resolve(profileDir, profile);
    await mkdir(directory);
    const configuration = {
      ci: {
        collect: {
          url: [url], numberOfRuns: 2,
          settings: {
            port: remotePort,
            ...(profile === 'desktop' ? { preset: 'desktop' } : {}),
          },
        },
        assert: {
          assertions: {
            'categories:performance': ['error', { minScore: 0.95, aggregationMethod: 'median' }],
            'categories:accessibility': ['error', { minScore: 1, aggregationMethod: 'median' }],
            'categories:best-practices': ['error', { minScore: 0.95, aggregationMethod: 'median' }],
            'categories:seo': ['error', { minScore: 0.90, aggregationMethod: 'median' }],
            'is-crawlable': 'error',
            'document-title': 'error',
            'meta-description': 'error',
            'largest-contentful-paint': ['error', { maxNumericValue: 2500, aggregationMethod: 'median' }],
            'cumulative-layout-shift': ['error', { maxNumericValue: 0.1, aggregationMethod: 'median' }],
            'total-byte-weight': ['error', { maxNumericValue: 230000, aggregationMethod: 'median' }],
          },
        },
        upload: { target: 'filesystem', outputDir: 'reports' },
      },
    };
    await writeFile(resolve(directory, 'lighthouserc.json'), JSON.stringify(configuration, null, 2));
    await run(directory, ['collect']);
    await run(directory, ['upload']);
    const reports = resolve(directory, '.lighthouseci');
    const names = (await readdir(reports)).filter((name) => /^lhr-.*\.json$/.test(name)).sort();
    summary[profile] = await Promise.all(names.map(async (name) => {
      const report = JSON.parse(await readFile(resolve(reports, name)));
      const scores = Object.fromEntries(Object.entries(report.categories).map(([key, item]) => [key, Math.round(item.score * 100)]));
      const metrics = Object.fromEntries(['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time',
        'cumulative-layout-shift', 'total-byte-weight'].map((key) => [key, report.audits[key].numericValue]));
      return {
        scores, metrics, version: report.lighthouseVersion,
        browser: report.environment.hostUserAgent,
        robots: report.audits['robots-txt'].score,
      };
    }));
    await writeFile(resolve(profileDir, 'summary.json'), JSON.stringify(summary, null, 2));
    try {
      await run(directory, ['assert']);
    } catch {
      assertionFailures.push(profile);
    }
  }
  console.log('Lighthouse reports: ' + profileDir);
  if (assertionFailures.length) throw new Error('Lighthouse assertions failed for ' + assertionFailures.join(', '));
} finally {
  chrome.kill();
  server.close();
}
