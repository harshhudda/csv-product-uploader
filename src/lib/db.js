import { Sequelize } from 'sequelize';

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './database.sqlite',
  logging: false,
});

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('SQLite connected successfully');
  } catch (error) {
    console.error('SQLite connection failed:', error.message);
    process.exit(1);
  }
};

export { sequelize, connectDB };
