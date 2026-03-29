const { Sequelize } = require('sequelize');
const config = require('./config');
const logger = require('../utils/logger');

// Create Sequelize instance
const sequelize = new Sequelize(
  config.mysql.database,
  config.mysql.user,
  config.mysql.password,
  {
    host: config.mysql.host,
    port: config.mysql.port,
    dialect: config.mysql.dialect,
    pool: config.mysql.pool,
    logging: (msg) => logger.debug(msg),
    define: {
      timestamps: true,
      underscored: true,
      freezeTableName: true,
    },
  }
);

const connectMySQL = async () => {
  try {
    await sequelize.authenticate();
    logger.info(`MySQL Connected: ${config.mysql.host}:${config.mysql.port}`);

    // Sync models in development (creates tables if they don't exist)
    if (config.nodeEnv === 'development') {
      await sequelize.sync({ alter: false });
      logger.info('MySQL database synchronized');
    }

    // Graceful shutdown
    process.on('SIGINT', async () => {
      try {
        await sequelize.close();
        logger.info('MySQL connection closed through app termination');
      } catch (err) {
        logger.error(`Error closing MySQL connection: ${err.message}`);
      }
    });
  } catch (error) {
    logger.error(`Error connecting to MySQL: ${error.message}`);
    // Don't exit process, allow MongoDB to continue working
    logger.warn('Application will continue with MongoDB only');
  }
};

module.exports = { sequelize, connectMySQL };
