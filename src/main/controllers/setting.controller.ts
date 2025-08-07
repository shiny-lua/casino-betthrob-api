import { groupBy } from 'lodash';
import httpStatus from 'http-status';
import { Response } from 'express';
// utils
import ApiError from '@utils/ApiError';
import catchAsync from '@utils/catchAsync';
// middlewares
import { AuthRequest } from '@middlewares/auth';
// service
import preferenceService from '@main/services/preference.service';
import nowpayService from '@main/services/nowpay.service';
import currencyService from '@main/services/currency.service';
import bannerService from '@main/services/banner.service';

export const getPreference = catchAsync(async (req: AuthRequest, res: Response) => {
    const preference = await preferenceService.getPreference(String(req.user._id), String(req.user.currencyId));
    return res.send(preference);
});

export const getDefaultData = catchAsync(async (req: AuthRequest, res: Response) => {
    const cryptoCurrencies = await nowpayService.getCurrencies();
    const currencies = await currencyService.getEnableCurrencies();
    const banners = await bannerService.getBanners();
    return res.send({ cryptoCurrencies: groupBy(cryptoCurrencies, 'network'), currencies, banners });
});
