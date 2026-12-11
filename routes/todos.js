const express = require('express');
const router = express.Router();
const { getDb } = require('../db/database');

// GET /api/todos - list all todos for current user (supports ?search=&priority=&category=)
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const { search, priority, category } = req.query;
    let query = 'SELECT * FROM todos WHERE user_id = ?';
    const params = [req.user.id];

    if (search) {
      query += ' AND text LIKE ?';
      params.push(`%${search}%`);
    }
    if (priority) {
      query += ' AND priority = ?';
      params.push(priority);
    }
    if (category) {
      query += ' AND category_id = ?';
      params.push(category);
    }

    query += ' ORDER BY position ASC, created_at ASC';
    const todos = db.prepare(query).all(...params);
    res.json(todos);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/todos - create a new todo
router.post('/', (req, res) => {
  try {
    const db = getDb();
    const { text, priority = 'medium', due_date, category_id } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'text is required' });
    }

    const maxPos = db.prepare('SELECT MAX(position) as maxPos FROM todos WHERE user_id = ?').get(req.user.id);
    const position = (maxPos.maxPos || 0) + 1;

    const result = db.prepare(
      'INSERT INTO todos (text, priority, due_date, category_id, position, user_id) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(text.trim(), priority, due_date || null, category_id || null, position, req.user.id);

    const todo = db.prepare('SELECT * FROM todos WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(todo);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/todos/:id - update a todo
router.put('/:id', (req, res) => {
  try {
    const db = getDb();
    const { text, completed, priority, due_date, category_id } = req.body;

    const todo = db.prepare('SELECT * FROM todos WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!todo) return res.status(404).json({ error: 'Todo not found' });

    db.prepare(
      'UPDATE todos SET text = ?, completed = ?, priority = ?, due_date = ?, category_id = ? WHERE id = ? AND user_id = ?'
    ).run(
      text ?? todo.text,
      completed !== undefined ? (completed ? 1 : 0) : todo.completed,
      priority ?? todo.priority,
      due_date !== undefined ? due_date : todo.due_date,
      category_id !== undefined ? category_id : todo.category_id,
      req.params.id,
      req.user.id
    );

    const updated = db.prepare('SELECT * FROM todos WHERE id = ?').get(req.params.id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/todos/:id - delete a todo
router.delete('/:id', (req, res) => {
  try {
    const db = getDb();
    const todo = db.prepare('SELECT * FROM todos WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!todo) return res.status(404).json({ error: 'Todo not found' });

    db.prepare('DELETE FROM todos WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /api/todos/:id/position - update drag-drop position
router.patch('/:id/position', (req, res) => {
  try {
    const db = getDb();
    const { position } = req.body;
    if (position === undefined) return res.status(400).json({ error: 'position is required' });

    const todo = db.prepare('SELECT * FROM todos WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!todo) return res.status(404).json({ error: 'Todo not found' });

    db.prepare('UPDATE todos SET position = ? WHERE id = ? AND user_id = ?').run(position, req.params.id, req.user.id);
    res.json({ id: req.params.id, position });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
