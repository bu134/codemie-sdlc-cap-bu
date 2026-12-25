const API = '/api/todos';

async function fetchTodos() {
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

async function renderAll() {
  const list = document.getElementById('todoList');
  const empty = document.getElementById('emptyState');
  try {
    const todos = await fetchTodos();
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
      await createTodo(title);
      input.value = '';
      await renderAll();
    } catch (e) { showError(e.message); }
  };

  addBtn.addEventListener('click', addTodo);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') addTodo(); });
});
