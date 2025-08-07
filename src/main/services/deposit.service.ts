// model
import DepositModel, { IDeposit } from '@main/models/deposit.model';
import { RootFilterQuery, Types, UpdateQuery } from 'mongoose';

export interface ICreateDeposit {
    userId: string;
    currencyId: string;
    currency: string;
    amount: number;
    status: string;
    payinType: string;
    description: string;
    gatewayOrderId?: string;
    data?: Object;
}

const createDeposit = async (log: ICreateDeposit) => {
    return await DepositModel.create(log);
};

const patchUpdate = async (condition: RootFilterQuery<IDeposit>, data: UpdateQuery<IDeposit>) => {
    return await DepositModel.findOneAndUpdate(condition, data, { new: true });
};

interface IDepositsFilter {
    status?: string;
    username?: string;
    isAll?: boolean;
    currentPage: number;
    rowsPerPage: number;
    date?: {
        start: string | Date;
        end: string | Date;
    };
}

const getDeposits = async (filter: IDepositsFilter) => {
    // eslint-disable-next-line
    const conditions: any = {};
    // if (filter.username) conditions.username = { $regex: new RegExp(filter.username, 'i') };

    if (!filter.isAll) {
        if (filter.date) {
            const start = new Date(filter.date.start);
            const end = new Date(filter.date.end);
            conditions.createdAt = { $gte: start, $lte: end };
        }
    }

    if (filter.status !== 'all') {
        conditions.status = filter.status;
    }

    const skip = (filter.currentPage - 1) * filter.rowsPerPage;
    const total = await DepositModel.countDocuments(conditions);

    const data = await DepositModel.aggregate([
        {
            $match: conditions
        },
        {
            $sort: { createdAt: -1 }
        },
        {
            $skip: skip
        },
        {
            $limit: filter.rowsPerPage
        },
        {
            $lookup: {
                from: 'users',
                as: 'user',
                localField: 'userId',
                foreignField: '_id',
                pipeline: [{ $project: { username: 1, avatar: 1 } }]
            }
        },
        {
            $unwind: { path: '$user' }
        }
    ]);

    return { data, total };
};

interface IPlayerDepositsFilter {
    status: string;
    userId: string;
    currentPage: number;
    rowsPerPage: number;
    date?: {
        start: string | Date;
        end: string | Date;
    };
}
const getPlayerDeposit = async (filter: IPlayerDepositsFilter) => {
    // eslint-disable-next-line
    const conditions: any = { userId: new Types.ObjectId(filter.userId) };

    if (filter.date) {
        const start = new Date(filter.date.start);
        const end = new Date(filter.date.end);
        conditions.createdAt = { $gte: start, $lte: end };
    }

    if (filter.status !== 'all') {
        conditions.status = filter.status;
    }

    const skip = (filter.currentPage - 1) * filter.rowsPerPage;
    const total = await DepositModel.countDocuments(conditions);

    const data = await DepositModel.aggregate([
        {
            $match: conditions
        },
        {
            $sort: { createdAt: -1 }
        },
        {
            $skip: skip
        },
        {
            $limit: filter.rowsPerPage
        },
        {
            $lookup: {
                from: 'nowpay-currencies',
                as: 'nowpay',
                localField: 'nowpayCurrency',
                foreignField: 'code',
                pipeline: [
                    {
                        $project: {
                            code: 1,
                            network: 1,
                            name: 1,
                            logo_url: 1
                        }
                    }
                ]
            }
        },
        {
            $unwind: { path: '$nowpay', preserveNullAndEmptyArrays: true }
        }
    ]);

    return { data, total };
};

const getPendingDeposit = async (userId: string) => {
    const pendingDeposit = await DepositModel.aggregate([
        {
            $match: { userId: new Types.ObjectId(userId), status: 'pending' }
        },
        {
            $lookup: {
                from: 'nowpay-currencies',
                as: 'nowpay',
                localField: 'nowpayCurrency',
                foreignField: 'code',
                pipeline: [
                    {
                        $project: {
                            code: 1,
                            network: 1,
                            name: 1,
                            logo_url: 1
                        }
                    }
                ]
            }
        },
        {
            $unwind: { path: '$nowpay', preserveNullAndEmptyArrays: true }
        }
    ]);

    return pendingDeposit[0];
};

const getDepositById = async (id: string) => {
    return await DepositModel.findOne({ _id: id }).lean();
};

export default {
    getDeposits,
    getPendingDeposit,
    createDeposit,
    getDepositById,
    patchUpdate,
    getPlayerDeposit
};
