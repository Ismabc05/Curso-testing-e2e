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

  describe('GET /products/', () => {
    test('should return all products', async () => {
      const response = await api.get('/api/v1/products/');
      expect(response.statusCode).toBe(200);
      const product = await models.Product.findAll()
      expect(response.body.length).toEqual(product.length)
      expect(response.body[0].category).toBeTruthy()
    });
    test('should return 2 products with limit = 2 and offset = 0', async () => {
      const limit = 2;
      const offset = 0;
      const response = await api.get(`/api/v1/products?limit=${limit}&offset=${offset}`);
      expect(response.statusCode).toBe(200);
      expect(response.body.length).toEqual(2)
    });
    test('should return 2 products with limit = 2 and offset = 0', async () => {
      const limit = 2;
      const offset = 2;
      const response = await api.get(`/api/v1/products?limit=${limit}&offset=${offset}`);
      expect(response.statusCode).toBe(200);
      expect(response.body.length).toEqual(2)
    });
  });

  afterAll(async () => {
    server.close();
    await downSeed();
  })
});
