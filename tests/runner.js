const fs = require('fs');
const path = require('path');

async function runAll() {
  const start = Date.now();
  console.log('╔══════════════════════════════════════════════════╗');
  console.log('║   Todo App - Puppeteer Test Execution Report     ║');
  console.log('╚══════════════════════════════════════════════════╝');
  console.log(`Started: ${new Date().toISOString()}\n`);

  const specs = [
    { file: './tests/puppeteer/EPMCDMETST-78391.spec.js', story: 'EPMCDMETST-78391' }
  ];

  const allResults = [];

  for (const spec of specs) {
    try {
      const { run } = require(path.resolve(spec.file));
      const results = await run();
      allResults.push({ story: spec.story, results });
    } catch (err) {
      console.error(`Failed to run ${spec.file}:`, err.message);
      allResults.push({ story: spec.story, results: [{ name: 'Suite execution', status: 'FAIL', error: err.message }] });
    }
  }

  const duration = ((Date.now() - start) / 1000).toFixed(1);
  const allTests = allResults.flatMap(s => s.results);
  const passed = allTests.filter(t => t.status === 'PASS').length;
  const failed = allTests.filter(t => t.status === 'FAIL').length;

  console.log('\n══════════════════════════════════════════════════');
  console.log(`Total: ${allTests.length} | Passed: ${passed} | Failed: ${failed} | Duration: ${duration}s`);
  console.log('══════════════════════════════════════════════════\n');

  // JSON report
  const jsonReport = {
    runAt: new Date().toISOString(),
    duration: `${duration}s`,
    summary: { total: allTests.length, passed, failed },
    suites: allResults
  };
  fs.writeFileSync('./tests/results/report.json', JSON.stringify(jsonReport, null, 2));

  // HTML report
  const rows = allResults.flatMap(s =>
    s.results.map(t => {
      let screenshotHtml = '';
      if (t.screenshot && fs.existsSync(t.screenshot)) {
        const imgData = fs.readFileSync(t.screenshot).toString('base64');
        screenshotHtml = `<br><img src="data:image/png;base64,${imgData}" style="max-width:480px;border:1px solid #e2e8f0;border-radius:4px;margin-top:8px;" alt="screenshot">`;
      }
      return `
      <tr class="${t.status === 'PASS' ? 'pass' : 'fail'}">
        <td>${s.story}</td>
        <td>${t.name}${screenshotHtml}</td>
        <td><span class="badge">${t.status}</span></td>
        <td>${t.error || '-'}</td>
      </tr>`;
    })
  ).join('');

  const html = `<!DOCTYPE html>
<html><head><meta charset="UTF-8"><title>Test Report</title>
<style>
  body { font-family: 'Segoe UI', sans-serif; margin: 40px; background: #f5f5f5; }
  h1 { color: #333; } .summary { background: white; padding: 20px; border-radius: 8px; margin-bottom: 24px; display: flex; gap: 32px; }
  .stat { text-align: center; } .stat .num { font-size: 2.5rem; font-weight: bold; }
  .total .num { color: #333; } .pass-stat .num { color: #22c55e; } .fail-stat .num { color: #ef4444; }
  table { width: 100%; border-collapse: collapse; background: white; border-radius: 8px; overflow: hidden; }
  th { background: #1e293b; color: white; padding: 12px 16px; text-align: left; }
  td { padding: 12px 16px; border-bottom: 1px solid #e2e8f0; }
  tr.pass { background: #f0fdf4; } tr.fail { background: #fef2f2; }
  .badge { padding: 4px 12px; border-radius: 999px; font-weight: 600; font-size: 12px; }
  tr.pass .badge { background: #dcfce7; color: #16a34a; }
  tr.fail .badge { background: #fee2e2; color: #dc2626; }
  .meta { color: #64748b; font-size: 14px; margin-bottom: 24px; }
</style></head>
<body>
  <h1>Puppeteer Test Execution Report</h1>
  <p class="meta">Generated: ${new Date().toISOString()} &nbsp;|&nbsp; Duration: ${duration}s &nbsp;|&nbsp; Repo: bu134/codemie-sdlc-cap-bu</p>
  <div class="summary">
    <div class="stat total"><div class="num">${allTests.length}</div><div>Total</div></div>
    <div class="stat pass-stat"><div class="num">${passed}</div><div>Passed</div></div>
    <div class="stat fail-stat"><div class="num">${failed}</div><div>Failed</div></div>
  </div>
  <table><thead><tr><th>Story</th><th>Test Case</th><th>Status</th><th>Error</th></tr></thead>
  <tbody>${rows}</tbody></table>
</body></html>`;

  fs.writeFileSync('./tests/results/report.html', html);
  console.log('Reports saved:');
  console.log('  tests/results/report.json');
  console.log('  tests/results/report.html');

  process.exit(failed > 0 ? 1 : 0);
}

runAll().catch(err => { console.error(err); process.exit(1); });
