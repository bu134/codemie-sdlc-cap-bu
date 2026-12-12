const puppeteer = require('puppeteer');

const BASE_URL = 'http://localhost:3000';
const results = [];

function pass(name) { results.push({ name, status: 'PASS' }); console.log(`  ✅ PASS: ${name}`); }
function fail(name, err) { results.push({ name, status: 'FAIL', error: err.message }); console.log(`  ❌ FAIL: ${name} — ${err.message}`); }

async function run() {
  console.log('\n=== EPMCDMETST-78391: Backend DB Persistence ===\n');
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();

  // Test 1: App loads at localhost:3000
  try {
    await page.goto(BASE_URL, { waitUntil: 'networkidle0', timeout: 10000 });
    const title = await page.title();
    if (!title) throw new Error('No page title');
    pass('App loads at localhost:3000');
  } catch(e) { fail('App loads at localhost:3000', e); }

  // Test 2: POST /api/auth/register returns JWT token
  try {
    const res = await page.evaluate(async (url) => {
      const r = await fetch(`${url}/api/auth/register`, {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ username:'testuser78391', email:'test78391@demo.com', password:'password123' })
      });
      return { status: r.status, body: await r.json() };
    }, BASE_URL);
    if (res.status !== 201 && res.status !== 409) throw new Error(`Expected 201 or 409, got ${res.status}`);
    pass('POST /api/auth/register returns valid response');
  } catch(e) { fail('POST /api/auth/register returns valid response', e); }

  // Test 3: POST /api/auth/login returns JWT token
  let token = null;
  try {
    // Register fresh user for login test
    await page.evaluate(async (url) => {
      await fetch(`${url}/api/auth/register`, {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ username:'logintest91', email:'login91@demo.com', password:'password123' })
      });
    }, BASE_URL);

    const res = await page.evaluate(async (url) => {
      const r = await fetch(`${url}/api/auth/login`, {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ email:'login91@demo.com', password:'password123' })
      });
      return { status: r.status, body: await r.json() };
    }, BASE_URL);
    if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
    if (!res.body.token) throw new Error('No token in response');
    token = res.body.token;
    pass('POST /api/auth/login returns JWT token');
  } catch(e) { fail('POST /api/auth/login returns JWT token', e); }

  // Test 4: POST /api/todos creates a todo (requires auth)
  try {
    if (!token) throw new Error('No auth token available');
    const res = await page.evaluate(async (url, tok) => {
      const r = await fetch(`${url}/api/todos`, {
        method: 'POST', headers: {'Content-Type':'application/json','Authorization':`Bearer ${tok}`},
        body: JSON.stringify({ text:'Test todo from Puppeteer', priority:'high' })
      });
      return { status: r.status, body: await r.json() };
    }, BASE_URL, token);
    if (res.status !== 201) throw new Error(`Expected 201, got ${res.status}`);
    if (!res.body.id || !res.body.text) throw new Error('Missing id or text in response');
    pass('POST /api/todos creates todo with correct response shape');
  } catch(e) { fail('POST /api/todos creates todo with correct response shape', e); }

  // Test 5: GET /api/todos returns array
  try {
    if (!token) throw new Error('No auth token available');
    const res = await page.evaluate(async (url, tok) => {
      const r = await fetch(`${url}/api/todos`, { headers: {'Authorization':`Bearer ${tok}`} });
      return { status: r.status, body: await r.json() };
    }, BASE_URL, token);
    if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
    if (!Array.isArray(res.body)) throw new Error('Response is not an array');
    pass('GET /api/todos returns array of todos');
  } catch(e) { fail('GET /api/todos returns array of todos', e); }

  // Test 6: GET /api/todos without token returns 401
  try {
    const res = await page.evaluate(async (url) => {
      const r = await fetch(`${url}/api/todos`);
      return { status: r.status };
    }, BASE_URL);
    if (res.status !== 401) throw new Error(`Expected 401, got ${res.status}`);
    pass('GET /api/todos without auth returns 401 Unauthorized');
  } catch(e) { fail('GET /api/todos without auth returns 401 Unauthorized', e); }

  await browser.close();
  return results;
}

module.exports = { run };
