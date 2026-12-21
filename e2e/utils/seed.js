const bcrypt = require('bcrypt');
const sequelize = require('./../../src/db/sequelize')
const { models } = sequelize;

const upSeed = async () => {
  try {
    await sequelize.sync({ force: true }) // Sincroniza todos los modelos con la base de datos, eliminando las tablas existentes y recreándolas sin necesidad de migraciones
    const password = 'admin123';
    const hashedPassword = await bcrypt.hash(password, 10);
    await models.User.create({
      email: 'admin@mail.com',
      password: hashedPassword,
      role: 'admin'
    });
    // Con bulkCreate podemos insertar múltiples registros en la base de datos de una sola vez
    await models.Category.bulkCreate([
      { name: 'Category 1', image: 'https://api.lorem.space/image/game?w=150&h=220' },
      { name: 'Category 2', image: 'https://api.lorem.space/image/game?w=150&h=220' }
    ]);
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
