const request = require('supertest');
const createApp = require('../src/app');
const { models } = require('../src/db/sequelize');
const { upSeed, downSeed } = require('./utils/umzug');

describe('tests for /users path', () => {
  let app = null;
  let server = null;
  let api = null;

  beforeAll(async () => {
    app = createApp();
    server = app.listen(9000);
    api = request(app);
    await upSeed();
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
        email: "pepitoo@gmail.com",
        password: "pepitoo123"
      }
      const { statusCode, body } = await api.post('/api/v1/users').send(inputData);
      expect(statusCode).toBe(201);
      const user = await models.User.findByPk(body.id);
      expect(user).toBeTruthy();
      expect(user.email).toBe(inputData.email);
      expect(user.role).toEqual('admin');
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
    test('should return a 404 user not found', async () => {
      const inputData = {
        email: 'pepito@gmail.com'
      };
      const request = await api.patch('/api/v1/users/5').send(inputData)
      expect(request.statusCode).toBe(404)
      expect(request.body.message).toMatch(/not found/)
    })
    test('should return a 400 bad request with email invalid', async () => {
      const inputData = {
        email: '---'
      };
      const user = await models.User.findByPk('2')
      const request = await api.patch(`/api/v1/users/${user.id}`).send(inputData)
      expect(request.statusCode).toBe(400)
      expect(request.body.message).toMatch(/valid email/)
    })
    test('should return a 400 bad request with password invalid', async () => {
      const inputData = {
        password: '---'
      };
      const user = await models.User.findByPk('2')
      const request = await api.patch(`/api/v1/users/${user.id}`).send(inputData)
      expect(request.statusCode).toBe(400)
      expect(request.body.message).toMatch(/not allowed/)
    })
    test('should return a 200', async () => {
      const inputData = {
        email: 'pepito@mail.com'
      };
      const user = await models.User.findByPk('2')
      const request = await api.patch(`/api/v1/users/${user.id}`).send(inputData)
      expect(request.statusCode).toBe(200)
      const updatedUser = await models.User.findByPk('2')
      expect(updatedUser.email).toBe(inputData.email);
    })
  })

  afterAll(async () => {
    server.close();
    await downSeed();
  })
});
