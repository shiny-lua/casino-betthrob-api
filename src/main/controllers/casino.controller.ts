import axios from 'axios';
import crypto from 'crypto';
import { groupBy } from 'lodash';
import httpStatus from 'http-status';
import { isValidObjectId } from 'mongoose';
import { Request, Response } from 'express';
import * as UAParser from 'ua-parser-js';
// utils
import ApiError from '@utils/ApiError';
import catchAsync from '@utils/catchAsync';
import { getIpAddress, getMainCurrency } from '@utils/utils';
// middlewares
import { AuthRequest } from '@middlewares/auth';
// config
import config from '@config/index';
import { GS_CURRENCY_RATIO, GS_PRODUCT_CODE, GS_TRANSACTION_ACTION } from '@config/static';
// service
import casinoService from '@main/services/casino.service';
import currencyService from '@main/services/currency.service';
import balanceService from '@main/services/balance.service';
import casinoLogService from '@main/services/casino-log.service';
import transactionService from '@main/services/transaction.service';
import agCasinoService from '@main/services/ag-casino.service';
import playerBonusService from '@main/services/player-bonus.service';
import sportService from '@main/services/sport.service';
import userService from '@main/services/user.service';

const getLanguge = (lang: string) => {
    switch (lang) {
        case 'cn':
            return 2;
        case 'fr':
            return 10;
        case 'vi':
            return 7;
        case 'pt':
            return 12;
        default:
            return 0;
    }
};

export const generatMD5 = (requestTime: number, requestKey: string) => {
    const keyString = `${requestTime}${config.casino.secretKey}${requestKey}${config.casino.operatorCode}`;
    return crypto.createHash('md5').update(keyString).digest('hex');
};

export const checkMD5 = (operator_code: string, request_time: number, request_key: string) => {
    const keyString = `${operator_code}${request_time}${request_key}${config.casino.secretKey}`;
    return crypto.createHash('md5').update(keyString).digest('hex');
};

export const getProviderList = async (offset: number, size: number) => {
    try {
        console.info('===get casino provider start=== ', offset);
        const requestTime = new Date().valueOf();
        const sign = generatMD5(requestTime, 'productlist');
        const paramData = {
            operator_code: config.casino.operatorCode,
            sign,
            request_time: requestTime,
            offset,
            size
        };
        console.log(paramData);
        const response = await axios.get(`${config.casino.host}/api/operators/available-products`, {
            params: paramData
        });
        console.log('--get provider--');
        console.log(`${config.casino.host}/api/operators/available-products`);
        console.log(response.data);
        console.log('--get provider--');
        if (response.data.code) {
            console.info('===get casino games error===');
            console.error(response.data);
        } else {
            const data = [];
            const groupData = groupBy(response.data, 'product_title');
            Object.keys(groupData).forEach((key) => {
                const currency = groupData[key].map((g) => g.currency);
                data.push({ ...groupData[key][0], currency });
            });
            await casinoService.createProviders(data);
            await sportService.createSports(data.filter((f) => f.game_type === 'SPORT_BOOK'));
            if (response.data.length < size) {
                console.info('===get casino provider end===', response.data.length);
            } else {
                await getProviderList(offset + size, size);
            }
        }
    } catch (error) {
        console.info('===get casino games error===');
        console.error(error.message);
    }
};

export const getGameList = async () => {
    try {
        console.info('===get casino games start===');
        for (let i = 0; i < GS_PRODUCT_CODE.length; i++) {
            const requestTime = new Date().valueOf();
            const sign = generatMD5(requestTime, 'gamelist');
            const data = {
                product_code: GS_PRODUCT_CODE[i],
                operator_code: config.casino.operatorCode,
                sign,
                request_time: requestTime
            };
            const response = await axios.get(`${config.casino.host}/api/operators/provider-games`, {
                params: data
            });

            if (response.data.code === 0 && response.data.provider_games) {
                const gameList = [];
                const groupByGameCode = groupBy(response.data.provider_games, 'game_code');
                Object.keys(groupByGameCode).map((key) => {
                    const currencies = [];
                    groupByGameCode[key].forEach((game) => {
                        currencies.push(game.support_currency);
                    });

                    gameList.push({
                        ...groupByGameCode[key][0],
                        support_currency: currencies.join()
                    });
                });
                await casinoService.createGames(gameList);
            }
        }
        console.info('===get casino games end===');
    } catch (error) {
        console.info('===get casino games error===');
        console.error(error.message);
    }
};

export const launchGame = catchAsync(async (req: AuthRequest, res: Response) => {
    try {
        const reqData = req.body;
        const requestTime = new Date().valueOf();
        const ip = getIpAddress(req);
        const userAgent = req.headers['user-agent'];
        const parser = new UAParser.UAParser(userAgent);
        const result = parser.getResult();
        const sign = generatMD5(requestTime, 'launchgame');

        const language = getLanguge(reqData.language || '');
        const supportCurrency = reqData.currency.split(',');

        if (!supportCurrency.includes(req.user.currency)) {
            if (req.user.currency === 'IDR') {
                const idrCurrency = supportCurrency.find((item) => item === 'IDR2');
                if (!idrCurrency) {
                    return res.send({ status: false, message: 'This game does not support your currency' });
                }
            }
        }
        const data = {
            operator_code: config.casino.operatorCode,
            member_account: req.user._id,
            password: req.user.password,
            nickname: req.user.username,
            currency: req.user.currency,
            game_code: reqData.gameCode,
            product_code: reqData.productCode,
            game_type: reqData.gameType,
            language_code: language,
            ip: ip.split(', ')[0],
            platform: result.device.type ? String(result.device.type).toUpperCase() : 'WEB',
            sign,
            request_time: requestTime,
            operator_lobby_url: 'https://betthrob.com'
        };
        console.log(data, '--send data---');
        const response = await axios.post(`${config.casino.host}/api/operators/launch-game`, data);
        console.log(response.data);

        if (response.data.code === 200) {
            return res.send({ status: true, url: response.data.url });
        }
        return res.send({ status: false, message: response.data.message });
    } catch (error) {
        console.log(error.response);
        throw new ApiError(httpStatus.NOT_FOUND, error.message);
    }
});

export const getActiveProviders = catchAsync(async (req: AuthRequest, res: Response) => {
    const providers = await casinoService.getActiveProviders(req.body.gameType);
    return res.send(providers);
});

export const getGames = catchAsync(async (req: AuthRequest, res: Response) => {
    const { productIds, gameType, currentPage, perPage } = req.body;
    const games = await casinoService.getGames(productIds, gameType, currentPage, perPage);
    return res.send(games);
});

export const getAllGameList = catchAsync(async (req: AuthRequest, res: Response) => {
    const { productCode, currentPage, perPage } = req.body;
    if (productCode === 'ag-slot') {
        const games = await agCasinoService.getAllGameList(currentPage, perPage);
        return res.send(games);
    }
    const games = await casinoService.getAllGameList(productCode, currentPage, perPage);
    return res.send(games);
});

export const getRecommendGameList = catchAsync(async (req: AuthRequest, res: Response) => {
    const agRecommend = await agCasinoService.getRecommendGames();
    const gsRecommend = await casinoService.getRecommendGames();
    return res.send([...agRecommend, ...gsRecommend]);
});

export const updateGame = catchAsync(async (req: AuthRequest, res: Response) => {
    const { gameId } = req.params;
    const { provider } = req.body;

    const data = req.body;
    if (req.file) {
        data.ownImg = req.file.filename;
    }

    if (provider === 'ag-slot') {
        const games = await agCasinoService.updateGame(gameId, data);
        return res.send(games);
    }

    const games = await casinoService.updateGame(gameId, data);
    return res.send(games);
});

export const getSports = catchAsync(async (req: AuthRequest, res: Response) => {
    const sports = await casinoService.getSports();
    return res.send(sports);
});

export const getGameDetail = catchAsync(async (req: AuthRequest, res: Response) => {
    const game = await casinoService.gameDetail(req.params.gameCode);
    if (!game) {
        throw new ApiError(httpStatus.NOT_FOUND, 'Game not found');
    }
    return res.send(game);
});

export const gameSearch = catchAsync(async (req: AuthRequest, res: Response) => {
    const { name, gameType, currentPage, perPage } = req.body;
    if (gameType === 'SLOT') {
        const game = await agCasinoService.searchGames(name, currentPage, perPage);
        return res.send(game);
    } else if (gameType === '') {
        const agGame = await agCasinoService.searchGames(name, currentPage, perPage);
        if (agGame.count < perPage) {
            const game = await casinoService.searchGames(name, gameType, currentPage, perPage - agGame.count);
            return res.send({ data: [...agGame.data, ...game.data], count: agGame.count + game.count });
        }
        return res.send(agGame);
    } else {
        const game = await casinoService.searchGames(name, gameType, currentPage, perPage);
        return res.send(game);
    }
});

export const recentBigWin = catchAsync(async (req: AuthRequest, res: Response) => {
    const game = await casinoService.recentBigWin();
    return res.send(game);
});

// ---callback---

export const getBalance = async (req: Request, res: Response): Promise<void> => {
    try {
        const { batch_requests, operator_code, currency, sign, request_time } = req.body;
        const checkSign = checkMD5(operator_code, request_time, 'getbalance');

        console.log(sign !== checkSign);
        if (sign !== checkSign) {
            const zeroArray = batch_requests.map((batchItem) => ({
                member_account: batchItem.member_account,
                product_code: batchItem.product_code,
                balance: 0,
                code: 1004,
                message: 'Incorrect Signature'
            }));
            res.send({ data: zeroArray });
            return;
        }

        let ratio = 1;

        if (Object.keys(GS_CURRENCY_RATIO).includes(currency)) {
            ratio = GS_CURRENCY_RATIO[currency];
        }

        const currentName = ratio === 1 ? currency : getMainCurrency(currency);

        const currencyData = await currencyService.getCurrencyByName(currentName);

        console.log(req.body, currencyData);
        if (!currencyData) {
            const zeroArray = batch_requests.map((batchItem) => ({
                member_account: batchItem.member_account,
                product_code: batchItem.product_code,
                balance: 0,
                code: 999,
                message: 'Invalid currency'
            }));
            res.send({ data: zeroArray });
            return;
        }

        const balances = await balanceService.getCasinoCallbackBalances(
            batch_requests.map((batchItem) => batchItem.member_account),
            String(currencyData._id)
        );

        const balanceArray = batch_requests.map((batchItem) => {
            const matchingItem = balances.find((item2) => String(item2.userId) === batchItem.member_account);
            return {
                member_account: batchItem.member_account,
                product_code: batchItem.product_code,
                ...(matchingItem
                    ? {
                          balance: matchingItem.amount / ratio,
                          code: 0,
                          message: ''
                      }
                    : {
                          balance: 0,
                          code: 1000,
                          message: 'Member Not Exists'
                      })
            };
        });

        res.send({ data: balanceArray });
        return;
    } catch (error) {
        console.log('---get GS balance error---');
        console.log(error);
        res.send({ code: 999, message: 'Internal Server Error' });
    }
};

export const withdraw = async (req: Request, res: Response): Promise<void> => {
    try {
        const { batch_requests, operator_code, currency, sign, request_time } = req.body;
        const checkSign = checkMD5(operator_code, request_time, 'withdraw');

        if (sign !== checkSign) {
            const zeroArray = batch_requests.map((batchItem) => ({
                member_account: batchItem.member_account,
                product_code: batchItem.product_code,
                balance: 0,
                code: 1004,
                message: 'Incorrect Signature'
            }));
            console.log(req.body, '---Incorrect Signature in withdraw---');

            res.send({ data: zeroArray });
            return;
        }

        let ratio = 1;

        if (Object.keys(GS_CURRENCY_RATIO).includes(currency)) {
            ratio = GS_CURRENCY_RATIO[currency];
        }

        const currentName = ratio === 1 ? currency : getMainCurrency(currency);

        const currencyData = await currencyService.getCurrencyByName(currentName);

        let transactions = [];
        const responseData = [];

        for (let i = 0; i < batch_requests.length; i++) {
            let betAmount = 0;
            const batchTransactions = [];
            let isValidAction = true;

            const transactionIds = batch_requests[i].transactions.map((transaction) => transaction.id);
            const duplicateTransactions = await casinoLogService.getDuplicateTransactions(transactionIds);
            console.log(batch_requests[i]);

            if (duplicateTransactions.length > 0) {
                responseData.push({
                    member_account: batch_requests[i].member_account,
                    product_code: batch_requests[i].product_code,
                    code: 1003,
                    message: 'Duplicate Transaction'
                });
                isValidAction = false;
                continue;
            }

            for (let j = 0; j < batch_requests[i].transactions.length; j++) {
                if (!GS_TRANSACTION_ACTION.includes(batch_requests[i].transactions[j].action)) {
                    responseData.push({
                        member_account: batch_requests[i].member_account,
                        product_code: batch_requests[i].product_code,
                        code: 999,
                        message: 'Invalid Action'
                    });
                    isValidAction = false;
                    break;
                }
                if (!currencyData) {
                    responseData.push({
                        member_account: batch_requests[i].member_account,
                        product_code: batch_requests[i].product_code,
                        code: 999,
                        message: 'Invalid currency'
                    });
                    isValidAction = false;
                    break;
                }

                betAmount += Number(batch_requests[i].transactions[j].amount);
                console.log(batch_requests[i].transactions[j]);
                batchTransactions.push({
                    ...batch_requests[i].transactions[j],
                    member_account: batch_requests[i].member_account,
                    amount: Number(batch_requests[i].transactions[j].amount),
                    bet_amount: Number(batch_requests[i].transactions[j].bet_amount),
                    valid_bet_amount: Number(batch_requests[i].transactions[j].valid_bet_amount),
                    prize_amount: Number(batch_requests[i].transactions[j].prize_amount),
                    tip_amount: Number(batch_requests[i].transactions[j].tip_amount),
                    product_code: batch_requests[i].product_code,
                    game_type: batch_requests[i].game_type,
                    currency
                });
            }
            if (isValidAction) {
                if (isValidObjectId(batch_requests[i].member_account)) {
                    const realAmount = Number((betAmount * ratio).toFixed(2));
                    const updatedBalance = await balanceService.debitBalance(
                        batch_requests[i].member_account,
                        realAmount
                    );
                    if (updatedBalance) {
                        let game, provider;
                        if (batchTransactions[0].game_code) {
                            game = await casinoService.getGameByCode(batchTransactions[0].game_code);
                        } else {
                            provider = await casinoService.getProviderByCode(batch_requests[i].product_code);
                        }
                        const user = await userService.getUserById(batch_requests[i].member_account);

                        const tranactionLog = await transactionService.createTransaction({
                            userId: batch_requests[i].member_account,
                            relatedId: batchTransactions[0].id,
                            tnxId: new Date().valueOf().toString(),
                            amount: Number(realAmount.toFixed(2)),
                            beforeAmount: Number(updatedBalance.amount + Math.abs(realAmount)),
                            afterAmount: Number(updatedBalance.amount.toFixed(2)),
                            currencyName: currencyData.name.toUpperCase(),
                            type: 'bet',
                            typeDescription: 'Bet',
                            gameName: game ? game.game_name : provider.product_title,
                            gameId: game ? game.game_code : provider.product_code,
                            provider: 'gs-casino',
                            category: game ? 'casino' : 'sports',
                            path: user.path
                        });

                        playerBonusService.updateProcess(
                            batch_requests[i].member_account,
                            Number(realAmount.toFixed(2)),
                            'casino',
                            String(tranactionLog._id)
                        );

                        responseData.push({
                            member_account: batch_requests[i].member_account,
                            product_code: batch_requests[i].product_code,
                            before_balance: (updatedBalance.amount - realAmount) / ratio,
                            balance: updatedBalance.amount / ratio,
                            code: 0,
                            message: ''
                        });
                        console.log('-withdraw response balance-', updatedBalance.amount / ratio);
                        transactions = transactions.concat(batchTransactions);
                    } else {
                        responseData.push({
                            member_account: batch_requests[i].member_account,
                            product_code: batch_requests[i].product_code,
                            code: 1001,
                            message: 'Insufficient Balance'
                        });
                    }
                } else {
                    responseData.push({
                        member_account: batch_requests[i].member_account,
                        product_code: batch_requests[i].product_code,
                        code: 1000,
                        message: 'Member not Exist'
                    });
                }
            }
        }
        await casinoLogService.createMultiTransaction(transactions);
        res.send({ data: responseData });
        return;
    } catch (error) {
        console.log('---GS withdraw error---');
        console.log(error);
        res.send({ code: 999, message: 'Internal Server Error' });
    }
};

export const deposit = async (req: Request, res: Response): Promise<void> => {
    try {
        console.log(req.body, '---deposit body---');
        const { batch_requests, operator_code, currency, sign, request_time } = req.body;
        const checkSign = checkMD5(operator_code, request_time, 'deposit');

        if (sign !== checkSign) {
            const invalidArray = batch_requests.map((batchItem) => ({
                member_account: batchItem.member_account,
                product_code: batchItem.product_code,
                balance: 0,
                code: 1004,
                message: 'Incorrect Signature'
            }));
            res.send({ data: invalidArray });
            return;
        }

        let ratio = 1;

        if (Object.keys(GS_CURRENCY_RATIO).includes(currency)) {
            ratio = GS_CURRENCY_RATIO[currency];
        }

        const currentName = ratio === 1 ? currency : getMainCurrency(currency);

        const currencyData = await currencyService.getCurrencyByName(currentName);

        console.log(req.body, '---deposit body---');
        console.log(currencyData, '---deposit currencyData---');

        let transactions = [];
        const responseData = [];

        for (let i = 0; i < batch_requests.length; i++) {
            let betAmount = 0;
            let betNotExist = false;
            const batchTransactions = [];

            const transactionIds = batch_requests[i].transactions.map((transaction) => transaction.id);
            const duplicateTransactions = await casinoLogService.getDuplicateTransactions(transactionIds);

            if (duplicateTransactions.length > 0) {
                responseData.push({
                    member_account: batch_requests[i].member_account,
                    product_code: batch_requests[i].product_code,
                    code: 1003,
                    message: 'Duplicate Transaction'
                });
                continue;
            }

            for (let j = 0; j < batch_requests[i].transactions.length; j++) {
                if (batch_requests[i].transactions[j].action === 'CANCEL') {
                    const existBet = await casinoLogService.getByWargerCode(
                        batch_requests[i].transactions[j].wager_code
                    );
                    if (!existBet) {
                        betNotExist = true;
                        break;
                    }
                }
                betAmount += Number(batch_requests[i].transactions[j].amount);

                batchTransactions.push({
                    ...batch_requests[i].transactions[j],
                    member_account: batch_requests[i].member_account,
                    amount: Number(batch_requests[i].transactions[j].amount),
                    bet_amount: Number(batch_requests[i].transactions[j].bet_amount),
                    valid_bet_amount: Number(batch_requests[i].transactions[j].valid_bet_amount),
                    prize_amount: Number(batch_requests[i].transactions[j].prize_amount),
                    tip_amount: Number(batch_requests[i].transactions[j].tip_amount),
                    product_code: batch_requests[i].product_code,
                    game_type: batch_requests[i].game_type,
                    currency
                });
            }

            if (isValidObjectId(batch_requests[i].member_account)) {
                if (betNotExist) {
                    responseData.push({
                        member_account: batch_requests[i].member_account,
                        product_code: batch_requests[i].product_code,
                        code: 1006,
                        message: 'Bet Not Exist'
                    });
                } else {
                    const realAmount = Number((betAmount * ratio).toFixed(2));

                    const updatedBalance = await balanceService.creditBalance(
                        batch_requests[i].member_account,
                        realAmount
                    );

                    let game, provider;
                    if (batchTransactions[0].game_code) {
                        game = await casinoService.getGameByCode(batchTransactions[0].game_code);
                    } else {
                        provider = await casinoService.getProviderByCode(batch_requests[i].product_code);
                    }
                    const user = await userService.getUserById(batch_requests[i].member_account);

                    await transactionService.createTransaction({
                        userId: batch_requests[i].member_account,
                        relatedId: batchTransactions[0].id,
                        tnxId: new Date().valueOf().toString(),
                        amount: Number(realAmount.toFixed(2)),
                        beforeAmount: Number(updatedBalance.amount - realAmount),
                        afterAmount: Number(updatedBalance.amount.toFixed(2)),
                        currencyName: currencyData.name.toUpperCase(),
                        type: 'win',
                        typeDescription: 'Win',
                        gameName: game ? game.game_name : provider.product_title,
                        gameId: game ? game.game_code : provider.product_code,
                        provider: 'gs-casino',
                        category: game ? 'casino' : 'sports',
                        path: user.path
                    });

                    responseData.push({
                        member_account: batch_requests[i].member_account,
                        product_code: batch_requests[i].product_code,
                        before_balance: (updatedBalance.amount - realAmount) / ratio,
                        balance: updatedBalance.amount / ratio,
                        code: 0,
                        message: ''
                    });
                    transactions = transactions.concat(batchTransactions);
                }
            } else {
                responseData.push({
                    member_account: batch_requests[i].member_account,
                    product_code: batch_requests[i].product_code,
                    code: 1000,
                    message: 'Member not Exist'
                });
            }
        }
        await casinoLogService.createMultiTransaction(transactions);
        res.send({ data: responseData });
        return;
    } catch (error) {
        console.log('---GS deposit error---');
        console.log(error);
        res.send({ code: 999, message: 'Internal Server Error' });
    }
};

export const pushBetData = async (req: Request, res: Response): Promise<void> => {
    try {
        const { operator_code, wagers, sign, request_time } = req.body;
        const checkSign = checkMD5(operator_code, request_time, 'pushbetdata');

        if (sign !== checkSign) {
            res.send({ code: 999, message: 'Internal Server Error' });
            return;
        }

        for (let i = 0; i < wagers.length; i++) {
            if (!isValidObjectId(wagers[i].member_account)) {
                res.send({ code: 1000, message: 'Member Not Exists' });
                return;
            }
            await casinoLogService.updateTransaction(wagers[i].member_account, {
                ...wagers[i],
                bet_amount: wagers[i].bet_amount,
                valid_bet_amount: wagers[i].valid_bet_amount,
                prize_amount: wagers[i].prize_amount,
                tip_amount: wagers[i].tip_amount
            });
        }
        res.send({
            code: 0,
            message: ''
        });
        return;
    } catch (error) {
        console.log('---GS pushBet error---');
        console.log(error);
        res.send({ code: 999, message: 'Internal Server Error' });
    }
};
