const puppeteer = require('puppeteer');

const BASE_URL = 'http://localhost:3000';
const TIMEOUT = 30000;

describe('Frontend CRUD E2E Tests', () => {
  let browser;
  let page;

  beforeAll(async () => {
    browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  });

  afterAll(async () => {
    await browser.close();
  });

  beforeEach(async () => {
    page = await browser.newPage();
    await page.goto(BASE_URL, { waitUntil: 'networkidle0', timeout: TIMEOUT });
  });

  afterEach(async () => {
    await page.close();
  });

  it('should load the page with heading "Todo List"', async () => {
    const heading = await page.$eval('h1', el => el.textContent);
    expect(heading).toBe('Todo List');
  });

  it('should show error when adding empty todo', async () => {
    await page.click('#addBtn');
    await page.waitForSelector('#errorMsg:not(.hidden)', { timeout: 5000 });
    const errorVisible = await page.$eval('#errorMsg', el => !el.classList.contains('hidden'));
    expect(errorVisible).toBe(true);
  });

  it('should add a new todo', async () => {
    await page.type('#todoInput', 'E2E Test Todo');
    await page.click('#addBtn');
    await page.waitForSelector('#todoList li', { timeout: 5000 });
    const todoText = await page.$eval('.todo-title', el => el.textContent);
    expect(todoText).toBe('E2E Test Todo');
  });

  it('should toggle todo completion', async () => {
    await page.type('#todoInput', 'Toggle me');
    await page.click('#addBtn');
    await page.waitForSelector('#todoList li', { timeout: 5000 });
    await page.click('.complete-btn');
    await page.waitForSelector('li.completed', { timeout: 5000 });
    const isCompleted = await page.$eval('li', el => el.classList.contains('completed'));
    expect(isCompleted).toBe(true);
  });

  it('should delete a todo', async () => {
    await page.type('#todoInput', 'Delete me');
    await page.click('#addBtn');
    await page.waitForSelector('#todoList li', { timeout: 5000 });
    await page.click('.delete-btn');
    await page.waitForSelector('#emptyState:not(.hidden)', { timeout: 5000 });
    const emptyVisible = await page.$eval('#emptyState', el => !el.classList.contains('hidden'));
    expect(emptyVisible).toBe(true);
  });

  it('should inline edit a todo on double-click', async () => {
    await page.type('#todoInput', 'Edit me');
    await page.click('#addBtn');
    await page.waitForSelector('#todoList li', { timeout: 5000 });
    await page.dblclick('.todo-title');
    await page.waitForSelector('li.editing', { timeout: 5000 });
    await page.$eval('.edit-input', el => { el.value = ''; });
    await page.type('.edit-input', 'Edited todo');
    await page.keyboard.press('Enter');
    await page.waitForSelector('li:not(.editing)', { timeout: 5000 });
    const updatedText = await page.$eval('.todo-title', el => el.textContent);
    expect(updatedText).toBe('Edited todo');
  });

  it('should persist todos after page reload', async () => {
    await page.type('#todoInput', 'Persist me');
    await page.click('#addBtn');
    await page.waitForSelector('#todoList li', { timeout: 5000 });
    await page.reload({ waitUntil: 'networkidle0' });
    await page.waitForSelector('#todoList li', { timeout: 5000 });
    const todoText = await page.$eval('.todo-title', el => el.textContent);
    expect(todoText).toBe('Persist me');
  });
});
