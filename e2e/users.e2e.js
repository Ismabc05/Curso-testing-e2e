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
  })

  describe('DELETE /users', () => {
  })

  afterEach(() => {
    server.close();
  })
});
