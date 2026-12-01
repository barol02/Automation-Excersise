#!/usr/bin/env node
/**
 * Turns test result JSON files into readable summaries for CI.
 *
 *   node scripts/report-summary.js ui  <playwright-results.json>   -> Markdown
 *   node scripts/report-summary.js api <newman-results.json>       -> Markdown
 *   node scripts/report-summary.js index <siteDir>                 -> writes <siteDir>/index.html
 *
 * Markdown is appended to $GITHUB_STEP_SUMMARY (shown on the Actions run page)
 * or printed to the console when run locally.
 */
const fs = require('fs');
const path = require('path');

function readJson(file) {
    try {
        return JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch {
        return null;
    }
}

const firstLine = text => String(text ?? '').replace(/\u001b\[[0-9;]*m/g, '').split('\n').find(l => l.trim()) ?? '';
const formatDuration = ms => `${Math.round(ms / 1000)}s`;

// ---------- Playwright ----------

function summarizeUi(report) {
    if (!report) return null;
    const failed = [];
    const flaky = [];
    const walk = (suite, parents) => {
        const titles = suite.title ? [...parents, suite.title] : parents;
        for (const spec of suite.specs ?? []) {
            for (const test of spec.tests ?? []) {
                const name = [...titles, spec.title].filter(Boolean).slice(1).join(' › ') || spec.title;
                const lastError = [...(test.results ?? [])].reverse().find(r => r.error)?.error?.message;
                if (test.status === 'unexpected') failed.push({ name, error: firstLine(lastError) });
                if (test.status === 'flaky') flaky.push({ name, error: firstLine(lastError) });
            }
        }
        for (const child of suite.suites ?? []) walk(child, titles);
    };
    for (const suite of report.suites ?? []) walk(suite, []);

    const s = report.stats ?? {};
    return {
        passed: s.expected ?? 0,
        failed: s.unexpected ?? 0,
        flaky: s.flaky ?? 0,
        skipped: s.skipped ?? 0,
        duration: s.duration ?? 0,
        failedTests: failed,
        flakyTests: flaky,
    };
}

function uiMarkdown(sum) {
    if (!sum) return '### UI tests (Playwright)\n\nNo results file found. The test run probably crashed before finishing.\n';
    const icon = sum.failed ? '❌' : '✅';
    let md = `### ${icon} UI tests (Playwright)\n\n`;
    md += '| Passed | Failed | Flaky | Skipped | Duration |\n|---|---|---|---|---|\n';
    md += `| ${sum.passed} | ${sum.failed} | ${sum.flaky} | ${sum.skipped} | ${formatDuration(sum.duration)} |\n\n`;
    if (sum.failedTests.length) {
        md += '**Failed**\n\n' + sum.failedTests.map(t => `- ${t.name}: \`${t.error}\``).join('\n') + '\n\n';
    }
    if (sum.flakyTests.length) {
        md += '**Flaky** (failed first, passed on retry; often the site\'s "under heavy load" page)\n\n'
            + sum.flakyTests.map(t => `- ${t.name}: \`${t.error}\``).join('\n') + '\n\n';
    }
    return md;
}

// ---------- Newman ----------

function summarizeApi(report) {
    if (!report?.run) return null;
    const { stats, failures = [], timings = {} } = report.run;
    return {
        requests: stats.requests.total,
        assertions: stats.assertions.total,
        failedAssertions: stats.assertions.failed,
        duration: (timings.completed ?? 0) - (timings.started ?? 0),
        failures: failures.map(f => ({
            name: `${f.source?.name ?? 'request'} › ${f.error?.test ?? f.error?.name ?? ''}`,
            error: firstLine(f.error?.message),
        })),
    };
}

function apiMarkdown(sum) {
    if (!sum) return '### API tests (Postman / Newman)\n\nNo results file found. The test run probably crashed before finishing.\n';
    const icon = sum.failedAssertions ? '❌' : '✅';
    let md = `### ${icon} API tests (Postman / Newman)\n\n`;
    md += '| Requests | Assertions | Failed | Duration |\n|---|---|---|---|\n';
    md += `| ${sum.requests} | ${sum.assertions} | ${sum.failedAssertions} | ${formatDuration(sum.duration)} |\n\n`;
    if (sum.failures.length) {
        md += '**Failed**\n\n' + sum.failures.map(f => `- ${f.name}: \`${f.error}\``).join('\n') + '\n\n';
    }
    return md;
}

// ---------- GitHub Pages index ----------

const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function indexHtml(siteDir) {
    const ui = summarizeUi(readJson(path.join(siteDir, 'ui', 'results.json')));
    const api = summarizeApi(readJson(path.join(siteDir, 'api', 'api-results.json')));
    const env = process.env;
    const repoUrl = `${env.GITHUB_SERVER_URL ?? 'https://github.com'}/${env.GITHUB_REPOSITORY ?? ''}`;
    const runUrl = `${repoUrl}/actions/runs/${env.GITHUB_RUN_ID ?? ''}`;
    const sha = (env.GITHUB_SHA ?? 'local').slice(0, 7);
    const trigger = { schedule: 'Daily scheduled run', push: 'Push', workflow_dispatch: 'Manual run' }[env.GITHUB_EVENT_NAME] ?? env.GITHUB_EVENT_NAME ?? 'local';
    const when = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';

    const badge = ok => ok === null
        ? '<span class="badge unknown">No results</span>'
        : ok ? '<span class="badge pass">Passed</span>' : '<span class="badge fail">Failed</span>';
    const list = (title, items) => items.length
        ? `<h3>${title}</h3><ul>${items.map(i => `<li><strong>${escapeHtml(i.name)}</strong><br><code>${escapeHtml(i.error)}</code></li>`).join('')}</ul>`
        : '';

    const uiCard = `
      <section class="card">
        <header><h2>UI tests <small>Playwright</small></h2>${badge(ui ? ui.failed === 0 : null)}</header>
        ${ui ? `<dl>
          <div><dt>Passed</dt><dd>${ui.passed}</dd></div>
          <div><dt>Failed</dt><dd>${ui.failed}</dd></div>
          <div><dt>Flaky</dt><dd>${ui.flaky}</dd></div>
          <div><dt>Duration</dt><dd>${formatDuration(ui.duration)}</dd></div>
        </dl>
        ${list('Failed', ui.failedTests)}
        ${list('Flaky (passed on retry)', ui.flakyTests)}` : '<p>No results were produced.</p>'}
        <a class="button" href="ui/index.html">Open full Playwright report</a>
      </section>`;

    const apiCard = `
      <section class="card">
        <header><h2>API tests <small>Postman / Newman</small></h2>${badge(api ? api.failedAssertions === 0 : null)}</header>
        ${api ? `<dl>
          <div><dt>Requests</dt><dd>${api.requests}</dd></div>
          <div><dt>Assertions</dt><dd>${api.assertions}</dd></div>
          <div><dt>Failed</dt><dd>${api.failedAssertions}</dd></div>
          <div><dt>Duration</dt><dd>${formatDuration(api.duration)}</dd></div>
        </dl>
        ${list('Failed', api.failures)}` : '<p>No results were produced.</p>'}
        <a class="button" href="api/api-report.html">Open full API report</a>
      </section>`;

    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Test Results</title>
<style>
  :root { --bg:#f6f7f9; --card:#fff; --text:#1d2330; --muted:#5d6675; --border:#dde1e7;
          --pass:#1a7f37; --pass-bg:#dafbe1; --fail:#cf222e; --fail-bg:#ffebe9; --accent:#0969da; }
  @media (prefers-color-scheme: dark) {
    :root { --bg:#0d1117; --card:#161b22; --text:#e6edf3; --muted:#8d96a0; --border:#30363d;
            --pass:#3fb950; --pass-bg:#12261e; --fail:#f85149; --fail-bg:#2d1214; --accent:#4493f8; }
  }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--bg); color:var(--text); font:16px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; }
  main { max-width: 960px; margin: 0 auto; padding: 32px 16px; }
  h1 { margin: 0 0 4px; font-size: 1.6rem; }
  .meta { color: var(--muted); margin: 0 0 24px; }
  .meta a { color: var(--accent); }
  .grid { display:grid; gap:16px; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); }
  .card { background:var(--card); border:1px solid var(--border); border-radius:10px; padding:20px; }
  .card header { display:flex; justify-content:space-between; align-items:center; gap:8px; }
  .card h2 { margin:0; font-size:1.15rem; }
  .card h2 small { color:var(--muted); font-weight:400; font-size:.85rem; }
  .card h3 { font-size:.95rem; margin:16px 0 6px; }
  .badge { font-size:.8rem; font-weight:600; padding:2px 10px; border-radius:99px; white-space:nowrap; }
  .pass { color:var(--pass); background:var(--pass-bg); }
  .fail { color:var(--fail); background:var(--fail-bg); }
  .unknown { color:var(--muted); background:var(--bg); }
  dl { display:grid; grid-template-columns: repeat(4, 1fr); gap:8px; margin:16px 0 0; }
  dl div { background:var(--bg); border-radius:8px; padding:8px; text-align:center; }
  dt { color:var(--muted); font-size:.75rem; }
  dd { margin:0; font-size:1.25rem; font-weight:600; font-variant-numeric: tabular-nums; }
  ul { margin:0; padding-left:18px; font-size:.9rem; }
  li { margin-bottom:6px; overflow-wrap:anywhere; }
  code { color:var(--muted); font-size:.8rem; }
  .button { display:inline-block; margin-top:16px; color:var(--accent); font-weight:600; text-decoration:none; }
  .button:hover { text-decoration:underline; }
</style>
</head>
<body>
<main>
  <h1>Automation Exercise: test results</h1>
  <p class="meta">${escapeHtml(trigger)} · ${escapeHtml(when)} · commit <a href="${repoUrl}/commit/${escapeHtml(env.GITHUB_SHA ?? '')}">${escapeHtml(sha)}</a> · <a href="${runUrl}">CI run</a></p>
  <div class="grid">${uiCard}${apiCard}</div>
</main>
</body>
</html>
`;
}

// ---------- GitHub annotations ----------

/**
 * Prints failures as GitHub "::error" annotations. They appear on the run page
 * and, unlike the job logs, can be read without logging in to GitHub.
 */
function annotate(kind, sum) {
    if (!process.env.GITHUB_ACTIONS) return;
    const clean = s => String(s).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
    if (!sum) {
        console.log(`::error title=${kind} tests::No results file found. The test run probably crashed before finishing.`);
        return;
    }
    const failures = kind === 'UI' ? sum.failedTests : sum.failures;
    for (const f of failures.slice(0, 10)) {
        console.log(`::error title=${clean(kind)} test failed: ${clean(f.name).replace(/[:,]/g, ' ')}::${clean(f.error)}`);
    }
    if (kind === 'UI') {
        for (const f of sum.flakyTests.slice(0, 10)) {
            console.log(`::warning title=Flaky UI test: ${clean(f.name).replace(/[:,]/g, ' ')}::${clean(f.error)}`);
        }
    }
}

// ---------- CLI ----------

const [mode, target] = process.argv.slice(2);
let output;
if (mode === 'ui') {
    const sum = summarizeUi(readJson(target));
    annotate('UI', sum);
    output = uiMarkdown(sum);
} else if (mode === 'api') {
    const sum = summarizeApi(readJson(target));
    annotate('API', sum);
    output = apiMarkdown(sum);
} else if (mode === 'index') {
    fs.writeFileSync(path.join(target, 'index.html'), indexHtml(target));
    console.log(`Wrote ${path.join(target, 'index.html')}`);
    process.exit(0);
} else {
    console.error('Usage: report-summary.js ui|api <results.json>  |  report-summary.js index <siteDir>');
    process.exit(1);
}

if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, output + '\n');
else console.log(output);
