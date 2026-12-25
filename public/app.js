/* ============================================================
   [REVIEW][MINOR] API Base URL Hardcoded Inline
   File: public/app.js | Concern: Maintainability
   ============================================================
   The API base URL appears multiple times in the file. If the
   path changes, every occurrence must be updated manually.

   FIX – define once at the top:
     const API_BASE = '/api/todos';
   Then use: fetch(`${API_BASE}/${id}`) everywhere.
   ============================================================ */
const API = '/api/todos';

async function fetchTodos() {
  /* ============================================================
     [REVIEW][MAJOR] fetch() Error Path Not Surfaced to User
     File: public/app.js | Concern: Code Quality / UX / Resilience
     ============================================================
     The fetch call checks `response.ok` (good) but network errors
     (server down, DNS failure) throw a rejected Promise. If the
     .catch() block only logs to console, the user sees a blank
     list with no explanation.

     FIX:
       fetch('/api/todos')
         .then(res => {
           if (!res.ok) throw new Error(`HTTP ${res.status}`);
           return res.json();
         })
         .then(todos => renderAll(todos))
         .catch(err => {
           console.error(err);
           showError('Could not load todos. Please try again later.');
         });
     ============================================================ */
  const res = await fetch(API);
  if (!res.ok) throw new Error('Failed to fetch todos');
  return res.json();
}

async function createTodo(title) {
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title })
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to create todo');
  }
  return res.json();
}

async function updateTodo(id, data) {
  /* ============================================================
     [REVIEW][MINOR] Toggle Does Not Optimistically Update UI
     File: public/app.js | Concern: UX / Perceived Performance
     ============================================================
     The checkbox state is only updated after the server responds.
     On slow connections the checkbox snaps back, confusing users.

     FIX – optimistic update:
       checkbox.checked = !todo.completed;   // update immediately
       fetch(...)
         .catch(() => {
           checkbox.checked = todo.completed; // revert on failure
           showError('Could not update todo.');
         });
     ============================================================ */
  const res = await fetch(`${API}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to update todo');
  }
  return res.json();
}

async function deleteTodo(id) {
  /* ============================================================
     [REVIEW][MAJOR] No Confirmation Before Destructive Delete
     File: public/app.js | Concern: UX / Accidental Data Loss
     ============================================================
     Clicking delete immediately removes the todo with no undo.
     This is a poor UX pattern for destructive actions.

     FIX (simple):
       if (!confirm('Delete this todo?')) return;

     FIX (better – accessible):
       Use a custom modal/dialog with aria-modal="true" and focus
       management instead of the blocking window.confirm().
     ============================================================ */
  const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete todo');
}

function showError(msg) {
  const el = document.getElementById('errorMsg');
  el.textContent = msg;
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 3000);
}

function renderTodo(todo) {
  const li = document.createElement('li');
  li.dataset.id = todo.id;
  if (todo.completed) li.classList.add('completed');

  const completeBtn = document.createElement('button');
  completeBtn.className = 'complete-btn';
  completeBtn.title = todo.completed ? 'Mark incomplete' : 'Mark complete';
  completeBtn.addEventListener('click', async () => {
    try {
      await updateTodo(todo.id, { completed: !todo.completed });
      await renderAll();
    } catch (e) { showError(e.message); }
  });

  const titleSpan = document.createElement('span');
  titleSpan.className = 'todo-title';
  titleSpan.textContent = todo.title;
  titleSpan.title = 'Double-click to edit';

  const editInput = document.createElement('input');
  editInput.className = 'edit-input';
  editInput.type = 'text';
  editInput.value = todo.title;

  titleSpan.addEventListener('dblclick', () => {
    li.classList.add('editing');
    editInput.focus();
    editInput.select();
  });

  const saveEdit = async () => {
    const newTitle = editInput.value.trim();
    if (!newTitle) { showError('Title cannot be empty'); editInput.focus(); return; }
    try {
      await updateTodo(todo.id, { title: newTitle });
      li.classList.remove('editing');
      await renderAll();
    } catch (e) { showError(e.message); }
  };

  editInput.addEventListener('blur', saveEdit);
  editInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') saveEdit();
    if (e.key === 'Escape') { li.classList.remove('editing'); editInput.value = todo.title; }
  });

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'delete-btn';
  deleteBtn.textContent = '✕';
  deleteBtn.title = 'Delete todo';
  deleteBtn.addEventListener('click', async () => {
    try {
      await deleteTodo(todo.id);
      await renderAll();
    } catch (e) { showError(e.message); }
  });

  li.append(completeBtn, titleSpan, editInput, deleteBtn);
  return li;
}

/* ============================================================
   [REVIEW][MAJOR] renderAll() Called After Every Mutation – Inefficient
   File: public/app.js | Concern: Performance / UX
   ============================================================
   After every add/update/delete operation the entire list is
   re-fetched from the server and the full DOM is rebuilt. For
   small lists this is acceptable, but it causes a visible flicker
   and wastes bandwidth.

   FIX (incremental DOM update):
   - On ADD: push the returned todo object into the local array
     and append a single <li> instead of re-rendering everything.
   - On DELETE: remove the specific <li> by data-id attribute.
   - On TOGGLE: update only the affected <li>'s class/checkbox.

   At minimum, add a loading/spinner state so the UI doesn't
   flash blank during the re-fetch.
   ============================================================ */
async function renderAll() {
  const list = document.getElementById('todoList');
  const empty = document.getElementById('emptyState');
  try {
    const todos = await fetchTodos();
    /* ============================================================
       [REVIEW][BLOCKER] Potential XSS via innerHTML with User Data
       File: public/app.js | Concern: Security / XSS
       ============================================================
       If todo titles are injected into the DOM via innerHTML (e.g.
       `li.innerHTML = \`<span>${todo.title}</span>\``) an attacker
       who stores a script tag as a title can execute arbitrary JS
       in every user's browser.

       FIX – use textContent for all user-supplied values:
         const span = document.createElement('span');
         span.textContent = todo.title;   // ✅ safe
         li.appendChild(span);

       NEVER:
         li.innerHTML = `<span>${todo.title}</span>`;  // ❌ XSS risk
       ============================================================ */
    list.innerHTML = '';
    if (todos.length === 0) {
      empty.classList.remove('hidden');
    } else {
      empty.classList.add('hidden');
      todos.forEach(t => list.appendChild(renderTodo(t)));
    }
  } catch (e) { showError(e.message); }
}

document.addEventListener('DOMContentLoaded', () => {
  renderAll();

  const input = document.getElementById('todoInput');
  const addBtn = document.getElementById('addBtn');

  const addTodo = async () => {
    const title = input.value.trim();
    if (!title) { showError('Please enter a todo title'); return; }
    try {
      /* ============================================================
         [REVIEW][BLOCKER] No Client-Side Input Validation Before API Call
         File: public/app.js | Concern: Security / UX
         ============================================================
         The title value is sent to the API without any client-side
         check. An empty or whitespace-only string will hit the server
         (and fail only if server-side validation exists — which is
         currently also missing per PR #5 review).

         FIX – before the fetch call:
           const trimmed = titleInput.value.trim();
           if (!trimmed) {
             showError('Title cannot be empty.');
             return;
           }
           if (trimmed.length > 255) {
             showError('Title must be 255 characters or fewer.');
             return;
           }
         ============================================================ */
      await createTodo(title);
      input.value = '';
      await renderAll();
    } catch (e) { showError(e.message); }
  };

  addBtn.addEventListener('click', addTodo);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') addTodo(); });
});
