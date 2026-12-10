const request = require('supertest');
const createApp = require('../src/app');

describe('tests for app', () => {
  let app = null;
  let server = null;
  let api = null;

  beforeEach(() => {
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

  afterEach(() => {
    server.close();
  })
});
