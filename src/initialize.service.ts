import path from 'path';
import fs from 'fs-extra';
// controllers
import {
    getGameList as getAgGameList,
    getCategoryList as getAgCategoryList
} from '@main/controllers/ag-casino.controller';
import { getGameList, getProviderList } from '@main/controllers/casino.controller';
import {
    startAffiliateLogCron,
    startGetCryptoRateCron,
    startGetFiatRateCron,
    startGetNowpayAuthCron,
    startRecentGameCron
} from '@main/controllers/cron.controller';
import { initCurrency } from '@main/controllers/nowpay.controller';
// services
import nowpayService from '@main/services/nowpay.service';
// models
import UserModel from '@main/models/user.model';
import GameModel from '@main/models/game.model';
import AgGameModel from '@main/models/ag-game.model';
import SettingModel from '@main/models/setting.model';
import ProviderModel from '@main/models/provider.model';
import AffiliateModel from '@main/models/affiliate.model';
import AgCategoryModel from '@main/models/ag-category.model';
import NowpayCurrencyModel from '@main/models/nowpay-currency.model';
// utils
import { generateReferral } from '@utils/utils';
// config
import { GAME_BANNER } from '@config/static';

const createAdminAccount = async () => {
    const adminAccount = await UserModel.findOne({ username: 'admin' });
    if (!adminAccount) {
        await UserModel.create({
            username: 'admin',
            email: 'admin@gmail.com',
            currency: 'USD',
            country: {
                code: 'cn',
                country: 'China'
            },
            promoCode: 'dfg534lo',
            password: '123123',
            role: 'admin'
        });
    }

    const companyAccount = await AffiliateModel.findOne({ role: 'company' });
    if (!companyAccount) {
        let referral = generateReferral();
        await AffiliateModel.create({
            username: 'company',
            firstName: 'company1',
            lastName: 'company2',
            email: 'company@betthrob.com',
            password: '123123',
            role: 'company',
            status: 'active',
            referralCode: referral,
            commission: 100
        });
    }
};

const initCasino = async () => {
    const providerCount = await ProviderModel.countDocuments();
    if (providerCount === 0) {
        await getProviderList(0, 100);
    }
    const gameCount = await GameModel.countDocuments();
    if (gameCount === 0) {
        await getGameList();
    }

    const agCategoryCount = await AgCategoryModel.countDocuments();
    if (agCategoryCount === 0) {
        await getAgCategoryList();
    }

    const agGameCount = await AgGameModel.countDocuments();
    if (agGameCount === 0) {
        await getAgGameList();
    }
    for (let i = 0; i < GAME_BANNER.length; i++) {
        await AgGameModel.updateOne({ gameCode: GAME_BANNER[i].gameCode }, { ownImg: GAME_BANNER[i].ownImg });
        // await GameModel.updateOne({ game_code: GAME_BANNER[i].game_code }, { ownImg: GAME_BANNER[i].ownImg });
    }
};

const initNowpaymentCode = async () => {
    const currencyCount = await NowpayCurrencyModel.countDocuments();
    if (currencyCount === 0) {
        await initCurrency();
        await nowpayService.initRateCodeByCode();
        await nowpayService.initRateCodeByName();
        await nowpayService.initRateCodeByNameSlug();
        await nowpayService.initRateCodeByCgId();
    }
};

const createFolder = () => {
    const base = path.join(__dirname, '..', 'public');
    fs.mkdirsSync(path.join(base, 'avatars'));
    fs.mkdirsSync(path.join(base, 'bonus'));
    fs.mkdirsSync(path.join(base, 'banners'));
    fs.mkdirsSync(path.join(base, 'kyc'));
    fs.mkdirsSync(path.join(base, 'vip'));
    fs.mkdirsSync(path.join(base, 'files'));
    fs.mkdirsSync(path.join(base, 'frontend'));
    fs.mkdirsSync(path.join(base, 'games'));
};

const initSetting = async () => {
    const count = await SettingModel.countDocuments();
    if (count === 0) {
        await SettingModel.create({ name: 'setting' });
    }
};

const initTables = async () => {
    try {
        await createAdminAccount();
        createFolder();
        await initCasino();
        await initSetting();
        await initNowpaymentCode();
        startGetFiatRateCron();
        startGetCryptoRateCron();
        startGetNowpayAuthCron();
        startRecentGameCron();
        startAffiliateLogCron();
    } catch (error) {
        console.log('---Table Initialization Error---');
        console.log(error);
    }
};

export { initTables };
