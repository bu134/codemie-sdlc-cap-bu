const STORAGE_KEY = 'todos';

let todos = [];
let currentFilter = 'all';

function loadTodos() {
    const stored = localStorage.getItem(STORAGE_KEY);
    todos = stored ? JSON.parse(stored) : [];
}

function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function addTodo(text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    todos.push({
        id: generateId(),
        text: trimmed,
        completed: false,
        createdAt: new Date().toISOString()
    });
    saveTodos();
    render();
}

function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        render();
    }
}

function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    saveTodos();
    render();
}

function clearCompleted() {
    todos = todos.filter(t => !t.completed);
    saveTodos();
    render();
}

function getFilteredTodos() {
    if (currentFilter === 'active') return todos.filter(t => !t.completed);
    if (currentFilter === 'completed') return todos.filter(t => t.completed);
    return todos;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(text));
    return div.innerHTML;
}

function render() {
    const list = document.getElementById('todo-list');
    const filtered = getFilteredTodos();

    if (filtered.length === 0) {
        list.innerHTML = '<li class="empty-state">No tasks here.</li>';
    } else {
        list.innerHTML = filtered.map(todo => `
            <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
                <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
                <span class="todo-text">${escapeHtml(todo.text)}</span>
                <button class="delete-btn" title="Delete">&times;</button>
            </li>
        `).join('');
    }

    const activeCount = todos.filter(t => !t.completed).length;
    document.getElementById('items-left').textContent =
        `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === currentFilter);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    loadTodos();
    render();

    const input = document.getElementById('todo-input');
    const addBtn = document.getElementById('add-btn');

    addBtn.addEventListener('click', () => {
        addTodo(input.value);
        input.value = '';
    });

    input.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
            addTodo(input.value);
            input.value = '';
        }
    });

    document.getElementById('todo-list').addEventListener('click', e => {
        const item = e.target.closest('.todo-item');
        if (!item) return;
        const id = item.dataset.id;
        if (e.target.classList.contains('todo-checkbox')) toggleTodo(id);
        if (e.target.classList.contains('delete-btn')) deleteTodo(id);
    });

    document.getElementById('clear-completed').addEventListener('click', clearCompleted);

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            currentFilter = btn.dataset.filter;
            render();
        });
    });
});
