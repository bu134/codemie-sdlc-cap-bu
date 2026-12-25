# 🔍 PR #6 — Code Review Summary
## `feat: Full CRUD Frontend UI with fetch() API (EPMCDMETST-83882)`
**Reviewer:** CodeMie AI Code Review (Phase 5)
**Date:** 2025
**Verdict:** ⛔ **CHANGES REQUESTED**

---

## 📊 Findings by Severity

| Severity | Count |
|----------|-------|
| 🔴 BLOCKER | 2 |
| 🟠 MAJOR   | 3 |
| 🟡 MINOR   | 7 |
| **Total**  | **12** |

---

## ✅ Key Strengths

1. **`response.ok` Checked** — All fetch calls check `res.ok` before calling `.json()`. ✅
2. **`async/await` Used Consistently** — Clean, readable async patterns throughout `app.js`. ✅
3. **try/catch on Async Functions** — Async functions are wrapped in try/catch. ✅
4. **API Route Constant Defined** — `const API = '/api/todos'` is defined once at the top (partially). ✅
5. **Semantic HTML Structure** — Uses `<form>`, `<ul>`, `<li>` appropriately. ✅
6. **CSS Custom Properties / Clean Styling** — Stylesheet is well-organized and readable. ✅

---

## 🔴 BLOCKERS (Must Fix Before Merge)

### BLOCKER-1 — XSS via `innerHTML` with User-Supplied Data (`public/app.js`)
Todo titles from the server are injected into the DOM using `innerHTML`. An attacker who stores `<img src=x onerror="alert(1)">` as a todo title will execute arbitrary JavaScript in every user's browser.

```js
// ❌ Current (XSS vulnerable)
li.innerHTML = `<span class="todo-title">${todo.title}</span>`;

// ✅ Fix – use textContent for ALL user data
const span = document.createElement('span');
span.className = 'todo-title';
span.textContent = todo.title;  // safe — no HTML parsing
li.appendChild(span);
```

### BLOCKER-2 — No Client-Side Input Validation (`public/app.js`)
The form submit handler sends the raw input value to the API without trimming or length-checking. An empty string or whitespace-only title is submitted to the server.

```js
// ✅ Fix – add before the fetch call in the submit handler
const trimmed = titleInput.value.trim();
if (!trimmed) {
  showError('Title cannot be empty.');
  return;
}
if (trimmed.length > 255) {
  showError('Title must be 255 characters or fewer.');
  return;
}
```

---

## 🟠 MAJOR Issues

### MAJOR-1 — Network Errors Not Surfaced to User (`public/app.js`)
When the server is unreachable, `fetch()` throws a `TypeError`. The catch block only logs to console — the user sees a blank list with no message.

```js
// ✅ Fix
} catch (err) {
  console.error('[fetchTodos] Network error:', err);
  showError('Could not load todos. The server may be unavailable.');
}
```
> **Note:** A `showError(message)` helper function should be implemented to display a visible error banner in the UI.

### MAJOR-2 — No Confirmation Before Destructive Delete (`public/app.js`)
Clicking the delete button immediately removes the todo with no undo mechanism.

```js
// ✅ Fix (simple)
async function deleteTodo(id) {
  if (!confirm('Are you sure you want to delete this todo?')) return;
  // ... rest of function
}

// ✅ Fix (accessible – preferred)
// Implement a custom <dialog> modal with aria-modal="true",
// focus trap, and keyboard (Escape) dismissal.
```

### MAJOR-3 — Full Re-render After Every Mutation (`public/app.js`)
`renderAll()` re-fetches the entire list from the server and rebuilds the full DOM after every add, update, and delete. This causes visible flicker and wastes bandwidth.

```js
// ✅ Fix – incremental DOM updates
// On ADD: append a single new <li> from the API response
// On DELETE: remove the specific <li> by data-id
// On TOGGLE: update only the affected <li>'s class and checkbox
```

---

## 🟡 MINOR Issues

### MINOR-1 — Missing `<label>` for Text Input (`public/index.html`)
```html
<!-- ✅ Fix -->
<label for="todoInput" class="sr-only">New todo title</label>
<input type="text" id="todoInput" aria-label="New todo title" ... />
```

### MINOR-2 — Button Missing `type="submit"` (`public/index.html`)
```html
<!-- ✅ Fix -->
<button type="submit" id="addBtn">Add</button>
```

### MINOR-3 — Todo List Missing `aria-live` Region (`public/index.html`)
```html
<!-- ✅ Fix -->
<ul id="todoList" aria-live="polite" aria-label="Todo list"></ul>
```

### MINOR-4 — Missing `<meta name="viewport">` (`public/index.html`)
```html
<!-- ✅ Fix -->
<meta name="viewport" content="width=device-width, initial-scale=1.0">
```

### MINOR-5 — Script Tag Missing `defer` (`public/index.html`)
```html
<!-- ✅ Fix -->
<script src="app.js" defer></script>
```

### MINOR-6 — No Responsive Media Queries (`public/style.css`)
```css
/* ✅ Fix – add at bottom of style.css */
@media (max-width: 600px) {
  .container { padding: 1rem; width: 100%; }
  input[type="text"] { font-size: 16px; } /* prevents iOS auto-zoom */
}
```

### MINOR-7 — Focus Styles May Be Suppressed (`public/style.css`)
```css
/* ✅ Fix */
button:focus-visible,
input:focus-visible {
  outline: 2px solid #005fcc;
  outline-offset: 2px;
}
```

---

## 📋 Action Items Checklist

- [ ] Replace all `innerHTML` assignments that include user data with `textContent` / `createElement`
- [ ] Add client-side validation (empty check + 255 char limit) before submitting the form
- [ ] Implement a visible `showError()` UI helper and call it in all catch blocks
- [ ] Add delete confirmation (native `confirm()` or accessible custom dialog)
- [ ] Add `<label>` or `aria-label` to the todo input field
- [ ] Add `type="submit"` to the Add button
- [ ] Add `aria-live="polite"` to the todo list `<ul>`
- [ ] Add `<meta name="viewport">` to `<head>`
- [ ] Add `defer` to the `<script>` tag
- [ ] Add responsive `@media` breakpoints in `style.css`
- [ ] Fix focus-visible styles for keyboard accessibility
- [ ] Verify colour contrast ratios meet WCAG AA (4.5:1 for normal text)
