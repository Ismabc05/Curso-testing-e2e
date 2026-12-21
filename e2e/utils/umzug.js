const sequelize = require('./../../src/db/sequelize')
const { Umzug, SequelizeStorage } = require('umzug');

const umzug = new Umzug({
  migrations: { glob: './src/db/seeders/*.js'},
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize }),
  logger: undefined,
})

const upSeed = async () => {
  try {
    await sequelize.sync({force: true });
    await umzug.up()
  } catch (error) {
    console.error('Error al ejecutar el seed:', error);
  }
};

const downSeed = async () => {
  try {
    await sequelize.drop() // Elimina todas las tablas de la base de datos
  } catch (error) {
    console.error('Error al ejecutar el down seed:', error);
  }
}

module.exports = {
  upSeed,
  downSeed
}
