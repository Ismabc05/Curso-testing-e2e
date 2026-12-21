const request = require('supertest');
const createApp = require('../src/app');
const { models } = require('../src/db/sequelize');
const { upSeed, downSeed } = require('./utils/umzug')

describe('tests for /auth path', () => {
  let app = null;
  let server = null;
  let api = null;

  beforeAll( async () => {
    app = createApp();
    server = app.listen(9000);
    api = request(app);
    await upSeed()
  });

  describe('POST /login', () => {
    test('should return a 401 unauthorized with invalid credentials', async () => {
      const inputData = {
        email: 'emailfake@gmail.com',
        password: 'gfbfggfgbn'
      };
      const response = await api.post('/api/v1/auth/login').send(inputData);
      expect(response.statusCode).toBe(401);
    });

    test('should return a 200 with valid credentials', async () => {
      const user = await models.User.findByPk(1);
      const inputData = {
        email: user.email,
        password: 'admin123'
      };
      const response = await api.post('/api/v1/auth/login').send(inputData);
      expect(response.statusCode).toBe(200);
      expect(response.body.user.email).toEqual(inputData.email);
      expect(response.body.user.password).toBeUndefined();
      expect(response.body.access_token).toBeTruthy();

    });
  });

  afterAll( async () => {
    server.close();
    await downSeed()
  })
});
