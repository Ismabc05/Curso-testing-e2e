const request = require('supertest');
const createApp = require('../src/app');
const { config } = require('./../src/config/config');

describe('tests for app', () => {
  let app = null;
  let server = null;
  let api = null;

  beforeAll(() => {
    app = createApp();
    server = app.listen(9000);
    api = request(app);
  });

  test('get /hello', async () => {
    const response = await api.get('/hello');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ message: 'Hello, World!' });
    expect(response.headers['content-type']).toMatch(/json/);
  });

  describe('tests for /nueva-ruta', () => {

    test('SHOULD return 401 for unauthorized access', async () => {
      const response = await api.get('/nueva-ruta');
      expect(response.status).toBe(401);
    });

    test('SHOULD return 401 with invalid API key', async () => {
      const response = await api.get('/nueva-ruta').set({
        api: '547958'
      });
      expect(response.status).toBe(401);
    });

    test('SHOULD return 200 with valid API key', async () => {
      const response = await api.get('/nueva-ruta').set({
        api: config.apiKey
      });
      expect(response.status).toBe(200);
    });
  });

  afterAll(() => {
    server.close();
  })
});
