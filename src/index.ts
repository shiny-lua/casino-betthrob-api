import path from 'path';
import { createClient } from 'redis';
import moduleAlias from 'module-alias';
import * as mongoose from 'mongoose';

import config from './config';
import logger from './config/logger';

const aliasData =
    config.env === 'production'
        ? {
              '@root': path.join(__dirname, '..', 'dist'),
              '@main': `${path.join(__dirname, '..', 'dist', 'main')}`,
              '@utils': `${path.join(__dirname, '..', 'dist', 'utils')}`,
              '@config': `${path.join(__dirname, '..', 'dist', 'config')}`,
              '@middlewares': `${path.join(__dirname, '..', 'dist', 'middlewares')}`
          }
        : {
              '@root': path.join(__dirname, '..'),
              '@main': `${__dirname}/main`,
              '@utils': `${__dirname}/utils`,
              '@config': `${__dirname}/config`,
              '@middlewares': `${__dirname}/middlewares`
          };
moduleAlias.addAliases(aliasData);

import appServer from './app';

import { initTables } from './initialize.service';

const main = async () => {
    mongoose.set('strictQuery', true);
    await mongoose
        .connect(config.mongodbURL)
        .then(async () => {
            console.log('--database connection successful--');
            initTables();
            const client = createClient();
            client.on('error', (err) => console.log('Redis Client Error', err));
            await client.connect();

            global.redis = client;
        })
        .catch((err) => {
            console.log('--error connecting to database---');
            console.log(err);
        });

    const server = appServer.listen(config.port, () => {
        logger.info(`Listening to port ${config.port}`);
    });

    const exitHandler = () => {
        if (server) {
            server.close(() => {
                logger.info('Server closed');
                process.exit(1);
            });
        } else {
            process.exit(1);
        }
    };

    const unexpectedErrorHandler = (error) => {
        logger.error(error);
        exitHandler();
    };

    process.on('uncaughtException', unexpectedErrorHandler);
    process.on('unhandledRejection', unexpectedErrorHandler);

    process.on('SIGTERM', () => {
        logger.info('SIGTERM received');
        if (server) {
            server.close();
        }
    });
};

main();
