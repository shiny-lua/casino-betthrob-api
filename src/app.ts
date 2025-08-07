import http from 'http';
import path from 'path';
import cors from 'cors';
import express from 'express';
import socket from 'socket.io';

import gsCasinoRoutes from '@main/routes/gs-callback.router';
import agCasinoRoutes from '@main/routes/ag-callback.router';
import routes from './routes';
import pageRoute from './page.route';
import socketServer from './socket';

import { errorConverter, errorHandler } from './middlewares/error';

const app = express();

app.use(cors());
app.options('*', cors());

app.use(express.json({ limit: '500mb' }));
app.use(express.urlencoded({ limit: '500mb', extended: true }));

app.use(express.static(path.join(__dirname, '../public/AG')));
app.use(express.static(path.join(__dirname, '../public/avatars')));
app.use(express.static(path.join(__dirname, '../public/bonus')));
app.use(express.static(path.join(__dirname, '../public/banners')));
app.use(express.static(path.join(__dirname, '../public/kyc')));
app.use(express.static(path.join(__dirname, '../public/files')));
app.use(express.static(path.join(__dirname, '../public/vip')));
app.use(express.static(path.join(__dirname, '../public/banner')));
app.use(express.static(path.join(__dirname, '../public/games')));
app.use(express.static(path.join(__dirname, '../public/frontend')));

app.use('/v1/api', gsCasinoRoutes);
app.use('/ag-callback', agCasinoRoutes);
app.use('/api', routes);
app.use('*', pageRoute);

app.use(errorConverter);

app.use(errorHandler);

const server = http.createServer(app);
const io = new socket.Server(server);

global.io = io;
socketServer(io);

export default server;
