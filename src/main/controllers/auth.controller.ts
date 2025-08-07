import moment from 'moment';
import jwt from 'jsonwebtoken';
import httpStatus from 'http-status';
import * as UAParser from 'ua-parser-js';
import { Request, Response } from 'express';
// utils
import ApiError from '@utils/ApiError';
import catchAsync from '@utils/catchAsync';
import { getGeoInfo } from '@utils/getCountry';
import { generateReferral, getIpAddress } from '@utils/utils';
// service
import userService from '@main/services/user.service';
import sessionService from '@main/services/session.service';
import authLogService from '@main/services/auth-log.service';
import balanceService from '@main/services/balance.service';
import preferenceService from '@main/services/preference.service';
import affiliateService from '@main/services/affiliate.service';
import currencyService from '@main/services/currency.service';
import referralCodeService from '@main/services/referral-code.service';
// config
import config from '@config/index';
import { AFFILIATE_ROLE } from '@config/static';
// middlewares
import { AuthRequest } from '@middlewares/auth';
import { AffiliateAuthRequest } from '@middlewares/affiliate-auth';
import affiliateLogService from '@main/services/affiliate-log.service';

export const adminLogin = catchAsync(async (req: Request, res: Response) => {
    const { username, password } = req.body;
    const user = await userService.getUserByUsername(username as string);

    if (!user) {
        throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
    }
    if (!(await user.isPasswordMatch(String(password)))) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Password does not match');
    }

    if (user.status !== 'active') {
        throw new ApiError(httpStatus.BAD_REQUEST, `Your account is ${user.status}`);
    }

    if (user.role !== 'admin') {
        throw new ApiError(httpStatus.BAD_REQUEST, `You do not have permission to login`);
    }

    const token = jwt.sign({ id: user._id, username: user.username }, config.jwt.secret);
    const expiredTime = moment().add(config.jwt.accessExpirationMinutes, 'minutes').toDate();
    await sessionService.createSession({ userId: String(user._id), token, expiredTime });

    const userIp = getIpAddress(req);
    const userAgent = req.headers['user-agent'];
    const isMobile = /mobile/i.test(userAgent);
    const parser = new UAParser.UAParser(userAgent);
    const result = parser.getResult();
    const country = {
        code: 'Unknown',
        name: 'Unknown'
    };
    const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress) as string;
    if (ip) {
        const { data } = await getGeoInfo(ip);
        country.code = data.countryCode;
        country.name = data.country;
    }

    await authLogService.createAuthLog({
        userId: String(user._id),
        ip: userIp || '',
        userAgent,
        os: result.os.name + ' ' + result.os.version,
        browser: result.browser.name + ' ' + result.browser.version,
        device: isMobile ? 'mobile' : 'desktop',
        country
    });

    return res.send({ user, accessToken: token });
});

export const me = catchAsync(async (req: AuthRequest, res: Response) => {
    const user = req.user;
    return res.send(user);
});

export const register = catchAsync(async (req: Request, res: Response) => {
    const { email, username, password, currencyId, inviteCode } = req.body;

    if (await userService.usernameTaken(username)) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
    }

    if (await userService.emailTaken(email)) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
    }

    const currency = await currencyService.getCurrencyById(currencyId);

    if (!currency) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid Currency');
    }

    const newUser: any = {
        username,
        email,
        currencyId,
        password,
        role: 'user',
        currency: currency.name,
        country: {
            code: 'Unknown',
            name: 'Unknown'
        }
    };

    if (inviteCode) {
        if (inviteCode.startsWith('p-') && inviteCode.split('p-')[1]) {
            const referralCode = await referralCodeService.getReferralCodeByCode(inviteCode.split('p-')[1]);
            if (referralCode) {
                newUser.invitorId = String(referralCode.userId);
                newUser.inviteCode = inviteCode.split('p-')[1];
            }
        } else {
            const invitor = await affiliateService.getAffiliateByReferralCode(inviteCode);
            if (invitor) {
                newUser.invitorId = String(invitor._id);
                newUser.path = [...invitor.path, String(invitor._id)];
            }
        }
    }

    const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress) as string;
    if (ip) {
        const { data } = await getGeoInfo(ip);
        newUser.country.code = data.countryCode;
        newUser.country.name = data.country;
    }

    const user = await userService.createUser(newUser);
    await balanceService.createBalance(String(user._id), String(user.currencyId));
    await preferenceService.createPreference({ userId: String(user._id) });
    return res.send({ user });
});

export const login = catchAsync(async (req: Request, res: Response) => {
    const { username, password } = req.body;

    let user: any;
    user = await userService.getUserByUsername(username);
    if (!user) {
        user = await userService.getUserByEmail(username);
    }
    if (!user) {
        user = await userService.getUserByPhone(username);
    }

    if (!user) {
        throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
    }
    if (!(await user.isPasswordMatch(String(password)))) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Password does not match');
    }

    if (user.status !== 'active') {
        throw new ApiError(httpStatus.BAD_REQUEST, `Your account is ${user.status}`);
    }

    if (user.role !== 'user') {
        throw new ApiError(httpStatus.BAD_REQUEST, `You do not have permission to login`);
    }

    const token = jwt.sign({ id: user._id, username: user.username }, config.jwt.secret);
    const expiredTime = moment().add(config.jwt.accessExpirationMinutes, 'minutes').toDate();
    await sessionService.createSession({ userId: String(user._id), token, expiredTime });

    const userIp = getIpAddress(req);

    const userAgent = req.headers['user-agent'];
    const parser = new UAParser.UAParser(userAgent);
    const result = parser.getResult();

    const country = {
        code: 'Unknown',
        name: 'Unknown'
    };

    if (userIp) {
        const { data } = await getGeoInfo(userIp);
        country.code = data.countryCode;
        country.name = data.country;
    }

    await authLogService.createAuthLog({
        userId: String(user._id),
        ip: userIp || '',
        userAgent,
        os: result.os.name + ' ' + result.os.version,
        browser: result.browser.name + ' ' + result.browser.version,
        device: result.device.type || 'desktop',
        country
    });

    const balance = await balanceService.getBalanceByUser(user._id);
    const affiliateLog = await affiliateLogService.getAffiliateByUser({ childId: user._id });
    await global.redis.set(
        `${user._id}-info`,
        JSON.stringify({
            invitorId: user.invitorId,
            invitorCode: user.invitorCode,
            currency: user.currency,
            path: user.path,
            affiliateInit: user.affiliateInit,
            referralInit: user.referralInit,
            lastVipLevelAmount: affiliateLog ? affiliateLog.lastVipLevelAmount : -1
        })
    );
    return res.send({ user, balance, accessToken: token });
});

export const logout = catchAsync(async (req: AuthRequest, res: Response) => {
    await sessionService.deleteSessionByUserId(String(req.user._id));
    await authLogService.updateAuthLog(String(req.user._id), 'Manual logout');
    await global.redis.del(`${req.user._id}-info`);
    return res.status(httpStatus.NO_CONTENT).send();
});

export const affiliateMe = catchAsync(async (req: AffiliateAuthRequest, res: Response) => {
    const affiliate = req.affiliate;
    return res.send(affiliate);
});

export const affiliateLogin = catchAsync(async (req: Request, res: Response) => {
    const { username, password } = req.body;

    let affiliate: any;
    affiliate = await affiliateService.getAffiliateByUsername(username);
    if (!affiliate) {
        affiliate = await affiliateService.getAffiliateByEmail(username);
    }

    if (!affiliate) {
        throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
    }
    if (!(await affiliate.isPasswordMatch(String(password)))) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Password does not match');
    }

    if (affiliate.status !== 'active') {
        throw new ApiError(httpStatus.BAD_REQUEST, `Your account is ${affiliate.status}`);
    }

    const token = jwt.sign({ id: affiliate._id, username: affiliate.username }, config.jwt.secret);
    const expiredTime = moment().add(config.jwt.accessExpirationMinutes, 'minutes').toDate();
    await sessionService.createSession({ userId: String(affiliate._id), token, expiredTime });

    return res.send({ affiliate, accessToken: token });
});

export const affiliateRegister = catchAsync(async (req: Request, res: Response) => {
    const { email, username, firstName, lastName, password, referralCode } = req.body;

    if (await userService.usernameTaken(username)) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
    }

    if (await userService.emailTaken(email)) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
    }

    const parent = await affiliateService.getAffiliateByReferralCode(referralCode);

    if (!parent) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid Referral code');
    }

    const parentRoleIndex = AFFILIATE_ROLE.findIndex((r) => r === parent.role);

    if (parentRoleIndex === AFFILIATE_ROLE.length - 1) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid parent');
    }

    const newRole = AFFILIATE_ROLE[parentRoleIndex + 1];

    let referral = generateReferral();
    let otpCheck = await affiliateService.getAffiliateByReferralCode(referral);

    while (otpCheck) {
        referral = generateReferral();
        otpCheck = await affiliateService.getAffiliateByReferralCode(referral);
    }

    const newAffiliate: any = {
        username,
        email,
        firstName,
        lastName,
        password,
        parentId: parent._id,
        path: [...parent.path, parent._id],
        referralCode: referral,
        role: newRole,
        status: 'active'
    };

    const affiliate = await affiliateService.createAffiliate(newAffiliate);

    const token = jwt.sign({ id: affiliate._id, username: affiliate.username }, config.jwt.secret);
    const expiredTime = moment().add(config.jwt.accessExpirationMinutes, 'minutes').toDate();
    await sessionService.createSession({ userId: String(affiliate._id), token, expiredTime });

    return res.send({ affiliate, accessToken: token });
});

export const affiliateLogout = catchAsync(async (req: AffiliateAuthRequest, res: Response) => {
    await sessionService.deleteSessionByUserId(String(req.affiliate._id));
    return res.status(httpStatus.NO_CONTENT).send();
});
