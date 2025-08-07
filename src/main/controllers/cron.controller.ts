import axios from 'axios';
import { CronJob } from 'cron';
// config
import config from '@config/index';
// controller
import { initAuth } from './nowpay.controller';
// service
import userService from '@main/services/user.service';
import casinoService from '@main/services/casino.service';
import settingService from '@main/services/setting.service';
import affiliateLogService from '@main/services/affiliate-log.service';
// models
import NowpayCurrencyModel from '@main/models/nowpay-currency.model';
import TransactionModel from '@main/models/transaction.model';
import moment from 'moment';

const getFiatRate = async () => {
    try {
        const response = await axios.get(
            `https://api.exchangeratesapi.io/v1/latest?access_key=${config.exchangeRateKey}&base=USD`
        );
        if (response.data && response.data.success) {
            settingService.updateSetting({ rates: response.data.rates });
        }
    } catch (error) {
        console.log('---get fiat rate api error start---');
        console.error(error.message);
        console.log('---get fiat rate api error end---');
    }
};

const getCryptoRate = async () => {
    try {
        const cryptoCurrencies = await NowpayCurrencyModel.find({ rate_code: { $ne: '' } });
        console.log('-get crypto rate--', cryptoCurrencies.length, '===', new Date());
        const codeObject: any = {};
        cryptoCurrencies.forEach((c) => {
            codeObject[c.rate_code] = c._id;
        });

        try {
            const response = await axios.get(
                `https://api.coingecko.com/api/v3/simple/price?ids=${Object.keys(codeObject).join(',')}&vs_currencies=usd`
            );
            const responseObject = response.data;
            for (const key in responseObject) {
                await NowpayCurrencyModel.updateOne({ _id: codeObject[key] }, { usd: responseObject[key].usd });
            }
            console.log('-get crypto rate end--', Object.keys(responseObject).length);
        } catch (error) {
            console.log(error.message);
        }
    } catch (error) {
        console.log('---get crypto rate api error start---');
        console.error(error.message);
        console.log('---get crypto rate api error end---');
    }
};

export const affiliateLogCron = async () => {
    try {
        const now = new Date();
        const thirtyMinutesAgo = moment().add(-4, 'hours').toDate();

        const affiliateBetData = await TransactionModel.aggregate([
            {
                $match: {
                    type: 'bet',
                    createdAt: {
                        $gte: thirtyMinutesAgo,
                        $lte: now
                    }
                }
            },
            {
                $group: {
                    _id: '$userId',
                    totalAmount: { $sum: '$amount' }
                }
            },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'user'
                }
            },
            {
                $unwind: '$user'
            }
        ]);

        const setting = await settingService.getSetting();

        for (let i = 0; i < affiliateBetData.length; i++) {
            if (affiliateBetData[i].user.inviteCode) {
                const percent = affiliateBetData[i].category === 'sports' ? 1 : 0.6;
                const amount = Math.abs(Number(affiliateBetData[i].totalAmount));

                const bonus = amount * 0.01 * setting.referralCommissionRate * percent;
                console.log(amount, '--amount--', bonus);
                if (!affiliateBetData[i].user.affiliateInit) {
                    await affiliateLogService.createAffiliateLog({
                        invitorId: String(affiliateBetData[i].user.invitorId),
                        childId: String(affiliateBetData[i].user._id),
                        referralCode: affiliateBetData[i].user.inviteCode,
                        currency: affiliateBetData[i].user.currency,
                        betAmount: amount,
                        commissionAmount: bonus
                    });
                    await userService.patchUpdate({ _id: affiliateBetData[i].user._id }, { affiliateInit: true });
                } else {
                    await affiliateLogService.updateAffiliateLog(
                        { invitorId: affiliateBetData[i].user.invitorId, childId: affiliateBetData[i].user._id },
                        { $inc: { betAmount: amount, commissionAmount: bonus } }
                    );
                }
            }
        }
    } catch (error) {
        console.log('---get affiliate log error start---');
        console.error(error.message);
        console.log('---get affiliate log error end---');
    }
};

export const startGetFiatRateCron = () => {
    getFiatRate();
    const job = new CronJob('0 * * * *', getFiatRate);
    job.start();
};

export const startGetCryptoRateCron = () => {
    getCryptoRate();
    const job = new CronJob('*/10 * * * *', getCryptoRate);
    job.start();
};

export const startGetNowpayAuthCron = () => {
    initAuth();
    const job = new CronJob('* * * * *', initAuth);
    job.start();
};

export const startRecentGameCron = () => {
    casinoService.randomRecentGame();
    const job = new CronJob('* * * * * *', casinoService.randomRecentGame);
    job.start();
};

export const startAffiliateLogCron = () => {
    affiliateLogCron();
    const job = new CronJob('*/30 * * * *', affiliateLogCron);
    job.start();
};
