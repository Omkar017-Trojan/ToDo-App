const request = require('supertest');
const app = require('../src/app');

describe('Protected API routes', () => {
  test('task routes reject requests without a token', async () => {
    await expect(request(app).get('/api/tasks').send()).resolves.toHaveProperty('status', 401);
  });

  test('profile routes reject requests without a token', async () => {
    await expect(request(app).get('/api/users/me').send()).resolves.toHaveProperty('status', 401);
  });

  test('other task operations reject requests without a token', async () => {
    const id = '507f1f77bcf86cd799439011';
    await expect(request(app).get(`/api/tasks/${id}`).send()).resolves.toHaveProperty('status', 401);
    await expect(request(app).patch(`/api/tasks/${id}/complete`).send()).resolves.toHaveProperty('status', 401);
    await expect(request(app).delete(`/api/tasks/${id}`).send()).resolves.toHaveProperty('status', 401);
  });
});
