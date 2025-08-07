import httpStatus from 'http-status';
import { Response } from 'express';
// utils
import ApiError from '@utils/ApiError';
import catchAsync from '@utils/catchAsync';
// middlewares
import { AuthRequest } from '@middlewares/auth';
// service
import depositService from '@main/services/deposit.service';
import nowpayService from '@main/services/nowpay.service';
import gsPayLogService from '@main/services/gs-pay-log.service';
import agPayService from '@main/services/ag-pay.service';
import balanceService from '@main/services/balance.service';
import transactionService from '@main/services/transaction.service';
import userService from '@main/services/user.service';

export const getDeposits = catchAsync(async (req: AuthRequest, res: Response) => {
    const deposits = await depositService.getDeposits(req.body);
    return res.send(deposits);
});

export const getDepositItem = catchAsync(async (req: AuthRequest, res: Response) => {
    const { orderId, payinType } = req.body;
    if (payinType === 'nowpayment') {
        const deposit = await nowpayService.getNowpayLog({ depositId: orderId });
        return res.send(deposit);
    }
    if (payinType === 'gspayment') {
        const deposit = await gsPayLogService.getGsPayDepositLog({ depositId: orderId });
        return res.send(deposit);
    }
    if (payinType === 'agpayment') {
        const deposit = await agPayService.getAgpayLog({ depositId: orderId });
        return res.send(deposit);
    }
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid payment method');
});

export const getPendingDeposit = catchAsync(async (req: AuthRequest, res: Response) => {
    const pending = await depositService.getPendingDeposit(req.user._id);
    return res.send(pending);
});

export const cancelDeposit = catchAsync(async (req: AuthRequest, res: Response) => {
    const { depositId } = req.body;
    const deposit = await depositService.getDepositById(depositId);
    if (!deposit) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Deposit request not found');
    }
    if (deposit.status !== 'pending') {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Deposit request not found');
    }
    const depositItem = await depositService.patchUpdate({ _id: depositId }, { status: 'canceled' });
    return res.send(depositItem);
});

export const adminDeposit = catchAsync(async (req: AuthRequest, res: Response) => {
    const { userId, amount, comment } = req.body;
    const user = await userService.getUserById(userId);

    if (!user) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'User not found');
    }
    const balance = await balanceService.depositBalance(userId, amount);

    const tnxId = new Date().valueOf().toString();

    const depositData = {
        userId: String(user._id),
        currencyId: String(user.currencyId),
        currency: user.currency,
        amount,
        status: 'success',
        payinType: 'manual',
        description: comment
    };
    const deposit = await depositService.createDeposit(depositData);

    await transactionService.createTransaction({
        userId: userId,
        relatedId: String(deposit._id),
        tnxId,
        amount,
        beforeAmount: Number((balance.amount - amount).toFixed(2)),
        afterAmount: Number(balance.amount.toFixed(2)),
        currencyName: user.currency,
        type: 'deposit',
        typeDescription: 'Deposit',
        provider: 'manual',
        path: user.path
    });

    const storedSocketId = await global.redis.get(userId);
    if (storedSocketId) {
        global.io.to(storedSocketId).emit('balance', {
            amount: balance.amount,
            bonus: balance.bonus,
            pending: balance.pending,
            turnover: balance.turnover
        });
    }
    return res.send(balance);
});
