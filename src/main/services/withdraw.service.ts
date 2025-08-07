// model
import WithdrawModel, { IWithdraw } from '@main/models/withdraw.model';

export interface ICreateWithdraw {
    userId: string;
    currencyId: string;
    currency: string;
    amount: number;
    status: string;
    payoutType: string;
    description?: string;
    data?: Object;
}

const createWithdraw = async (log: ICreateWithdraw) => {
    return await WithdrawModel.create(log);
};

const updateWithdraw = async (id: string, log: Partial<IWithdraw>) => {
    return await WithdrawModel.findOneAndUpdate({ _id: id }, log, { new: true });
};

interface IWithdrawsFilter {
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

const getWithdraws = async (filter: IWithdrawsFilter) => {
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
    const total = await WithdrawModel.countDocuments(conditions);

    const data = await WithdrawModel.aggregate([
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

interface IPlayerWithdrawsFilter {
    status: string;
    userId: string;
    currentPage: number;
    rowsPerPage: number;
    date?: {
        start: string | Date;
        end: string | Date;
    };
}
const getPlayerWithdraw = async (filter: IPlayerWithdrawsFilter) => {
    // eslint-disable-next-line
    const conditions: any = { userId: filter.userId };

    if (filter.date) {
        const start = new Date(filter.date.start);
        const end = new Date(filter.date.end);
        conditions.createdAt = { $gte: start, $lte: end };
    }

    if (filter.status !== 'all') {
        conditions.status = filter.status;
    }

    const skip = (filter.currentPage - 1) * filter.rowsPerPage;
    const total = await WithdrawModel.countDocuments(conditions);

    const data = await WithdrawModel.aggregate([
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
        }
    ]);

    return { data, total };
};

const getPendingWithdraw = async (userId: string) => {
    return await WithdrawModel.findOne({ userId, status: 'pending' });
};

const getWithdrawById = async (id: string) => {
    return await WithdrawModel.findOne({ _id: id }).lean();
};

export default {
    getWithdraws,
    getPendingWithdraw,
    createWithdraw,
    getWithdrawById,
    updateWithdraw,
    getPlayerWithdraw
};
