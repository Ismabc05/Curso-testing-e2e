const request = require('supertest');
const createApp = require('../src/app');
const { models } = require('../src/db/sequelize');
const { upSeed, downSeed } = require('./utils/umzug');

// Creamos un mock para espiar
const mockSendMail = jest.fn()

jest.mock('nodemailer', () => {
  return {
    createTransport: jest.fn().mockImplementation(() => {
      return {
        sendMail: mockSendMail,
      }
    })
  }
})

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

  describe('POST /recovery', () => {

    beforeAll(() => {
      mockSendMail.mockClear();
    })

    test('should return 401', async () => {
      const inputData = {
        email: 'biuvndfvb@gmail.com'
      }
      const request = await api.post(`/api/v1/auth/recovery`).send(inputData)
      expect(request.statusCode).toEqual(401)
    })

    test('should send mail', async () => {
      const user = await models.User.findByPk('1')
      const inputData = {
        email: user.email,
      }
      mockSendMail.mockResolvedValue(true)
      const {statusCode, body} = await api.post(`/api/v1/auth/recovery`).send(inputData)
      expect(statusCode).toEqual(200)
      expect(body.message).toEqual('mail sent')
      expect(mockSendMail).toHaveBeenCalled()
    })
  })

  afterAll( async () => {
    server.close();
    await downSeed()
  })
});
