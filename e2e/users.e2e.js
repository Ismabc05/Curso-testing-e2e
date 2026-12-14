const request = require('supertest');
const createApp = require('../src/app');
const { models } = require('../src/db/sequelize');

describe('tests for /users path', () => {
  let app = null;
  let server = null;
  let api = null;

  beforeEach(() => {
    app = createApp();
    server = app.listen(9000);
    api = request(app);
  });

  describe('GET /users/', () => {
    test('should return all users', async () => {
      const response = await api.get('/api/v1/users/');
      expect(response.statusCode).toBe(200);
    });
  });

  describe('GET /users/{id}', () => {
    test('should return a user', async () => {
      const user = await models.User.findByPk('1');
      const response = await api.get(`/api/v1/users/${user.id}`);
      expect(response.statusCode).toBe(200);
      expect(response.body.id).toBe(user.id);
      expect(response.body.email).toBe(user.email);
    });
  });

  describe('POST /users', () => {
    test('should return a 201 created with valid data', async () => {
      const inputData = {
        email: "maria@gmail.com",
        password: "validPassword123"
      }
      const { statusCode } = await api.post('/api/v1/users').send(inputData);
      expect(statusCode).toBe(201);
    });

    test('should return a 400 bad request with invalid password', async () => {
      const inputData = {
        email: "ismael@gmail.com",
        password: "---"
      }
      const { statusCode, body } = await api.post('/api/v1/users').send(inputData);
      expect(statusCode).toBe(400);
      expect(body.message).toMatch(/password/);
    });

    test('should return a 400 bad request with invalid email', async () => {
      const inputData = {
        email: "----",
        password: "gfvhsgieuge"
      }
      const response = await api.post('/api/v1/users').send(inputData);
      expect(response.statusCode).toBe(400);
      expect(response.body.message).toMatch(/email/);
    });
  });

  describe('PUT /users', () => {
    test('Should return a 404 not found when trying to update a non-existent user', async () => {
      const inputData = {
        email: "nonexistent@gmail.com",
        password: "newPassword123"
      }
      const response = await api.put('/api/v1/users/999').send(inputData);
      expect(response.statusCode).toBe(404);
    });

    test('Should return a 400 bad request when trying to update a user with invalid email data', async () => {
      const inputData = {
        email: "---",
      }
      const response = await api.patch('/api/v1/users/5').send(inputData);
      expect(response.statusCode).toBe(400);
      expect(response.body.message).toMatch(/email/);
    });

    test('Should return a 400 bad request when trying to update a user with invalid password data', async () => {
      const inputData = {
        password: "---"
      }
      const response = await api.patch('/api/v1/users/5').send(inputData);
      expect(response.statusCode).toBe(400);
      expect(response.body.message).toMatch(/password/);
    });

    test('Should return a 200 OK when updating a user with valid data', async () => {
      const inputData = {
        email: "ramon@gmail.com"
      }
      const response = await api.patch('/api/v1/users/5').send(inputData);
      expect(response.statusCode).toBe(200);
      expect(response.body.email).toBe(inputData.email);
    });
  });

  describe('DELETE /users', () => {
    test('Should return a 404 not found when trying to delete a non-existent user', async () => {
      const response = await api.delete('/api/v1/users/999');
      expect(response.statusCode).toBe(404);
      expect(response.body.message).toMatch(/not found/);
    });

    test('Should return a 201 OK when deleting an existing user', async () => {
      const response = await api.delete('/api/v1/users/5');
      expect(response.statusCode).toBe(201);
      expect(response.body.id).toBe("5");
    });
  });

  afterEach(() => {
    server.close();
  })
});
