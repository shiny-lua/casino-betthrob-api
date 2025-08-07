import express from 'express';

import authRoute from './main/routes/auth.router';
import userRoute from './main/routes/user.router';
import kycRoute from './main/routes/kyc.router';
import gsPayRoute from './main/routes/gs-pay.router';
import agPayRoute from './main/routes/ag-pay.router';
import playerRoute from './main/routes/player.router';
import affiliateRoute from './main/routes/affiliate.router';
import casinoRoute from './main/routes/casino.router';
import currencyRoute from './main/routes/currency.router';
import preferenceRoute from './main/routes/preference.router';
import settingRoute from './main/routes/setting.router';
import nowpayRoute from './main/routes/nowpay.router';
import withdrawRoute from './main/routes/withdraw.router';
import transactionRoute from './main/routes/transaction.router';
import bonusRoute from './main/routes/bonus.router';
import notifcationRoute from './main/routes/notification.router';
import depositRoute from './main/routes/deposit.router';
import vipTiersRoute from './main/routes/vip-tiers.router';
import vipLevelRoute from './main/routes/vip-level.router';
import vipSpinPrizeRoute from './main/routes/vip-spin-prize.router';
import vipSpinRoute from './main/routes/vip-spin.router';
import vipBonusRoute from './main/routes/vip-bonus.router';
import bannerRoute from './main/routes/banner.router';
import sportRoute from './main/routes/sport.router';
import verifyRoute from './main/routes/verify.router';
import referralCodeRoute from './main/routes/referral-code.router';
import rewardRoute from './main/routes/reward.router';
import helpRoute from './main/routes/help.router';

const routes = [
    {
        path: '/auth',
        route: authRoute
    },
    {
        path: '/users',
        route: userRoute
    },
    {
        path: '/player',
        route: playerRoute
    },
    {
        path: '/affiliate',
        route: affiliateRoute
    },
    {
        path: '/currency',
        route: currencyRoute
    },
    {
        path: '/preference',
        route: preferenceRoute
    },
    {
        path: '/casino',
        route: casinoRoute
    },
    {
        path: '/kyc',
        route: kycRoute
    },
    {
        path: '/gs-pay',
        route: gsPayRoute
    },
    {
        path: '/ag-pay',
        route: agPayRoute
    },
    {
        path: '/setting',
        route: settingRoute
    },
    {
        path: '/nowpay',
        route: nowpayRoute
    },
    {
        path: '/withdraw',
        route: withdrawRoute
    },
    {
        path: '/transaction',
        route: transactionRoute
    },
    {
        path: '/bonus',
        route: bonusRoute
    },
    {
        path: '/notification',
        route: notifcationRoute
    },
    {
        path: '/deposit',
        route: depositRoute
    },
    {
        path: '/vip-tiers',
        route: vipTiersRoute
    },
    {
        path: '/vip-level',
        route: vipLevelRoute
    },
    {
        path: '/vip-spin-prize',
        route: vipSpinPrizeRoute
    },
    {
        path: '/vip-spin',
        route: vipSpinRoute
    },
    {
        path: '/vip-bonus',
        route: vipBonusRoute
    },
    {
        path: '/banner',
        route: bannerRoute
    },
    {
        path: '/sport',
        route: sportRoute
    },
    {
        path: '/verify',
        route: verifyRoute
    },
    {
        path: '/referral-code',
        route: referralCodeRoute
    },
    {
        path: '/reward',
        route: rewardRoute
    },
    {
        path: '/help',
        route: helpRoute
    }
];

const router = express.Router();

// eslint-disable-next-line
routes.forEach((route: any) => {
    router.use(route.path, route.route);
});

export default router;
