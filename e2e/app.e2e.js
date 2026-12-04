const request = require('supertest');
const express = require('express');

describe('tests for app', () => {
  let app = null;
  let server = null;
  let api = null;

  beforeEach(() => {
    app = express();

    app.get('/hello', (req, res) => {
      res.status(200).json({ message: 'Hello, World!' });
    });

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
