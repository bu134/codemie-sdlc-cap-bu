const request = require('supertest');
const app = require('../../server');

describe('GET /api/todos', () => {
  it('should return 200 and an array', async () => {
    const res = await request(app).get('/api/todos');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});

describe('POST /api/todos', () => {
  it('should create a todo and return 201', async () => {
    const res = await request(app)
      .post('/api/todos')
      .send({ title: 'Test todo' });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Test todo');
    expect(res.body.completed).toBe(0);
    expect(res.body.id).toBeDefined();
  });

  it('should return 400 for empty title', async () => {
    const res = await request(app)
      .post('/api/todos')
      .send({ title: '' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it('should return 400 for missing title', async () => {
    const res = await request(app)
      .post('/api/todos')
      .send({});
    expect(res.status).toBe(400);
  });
});

describe('PUT /api/todos/:id', () => {
  let todoId;
  beforeEach(async () => {
    const res = await request(app)
      .post('/api/todos')
      .send({ title: 'Update me' });
    todoId = res.body.id;
  });

  it('should update title and return 200', async () => {
    const res = await request(app)
      .put(`/api/todos/${todoId}`)
      .send({ title: 'Updated title' });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Updated title');
  });

  it('should toggle completed and return 200', async () => {
    const res = await request(app)
      .put(`/api/todos/${todoId}`)
      .send({ completed: true });
    expect(res.status).toBe(200);
    expect(res.body.completed).toBe(1);
  });

  it('should return 404 for non-existent id', async () => {
    const res = await request(app)
      .put('/api/todos/99999')
      .send({ title: 'Ghost' });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/todos/:id', () => {
  let todoId;
  beforeEach(async () => {
    const res = await request(app)
      .post('/api/todos')
      .send({ title: 'Delete me' });
    todoId = res.body.id;
  });

  it('should delete todo and return 204', async () => {
    const res = await request(app).delete(`/api/todos/${todoId}`);
    expect(res.status).toBe(204);
  });

  it('should return 404 for non-existent id', async () => {
    const res = await request(app).delete('/api/todos/99999');
    expect(res.status).toBe(404);
  });
});
