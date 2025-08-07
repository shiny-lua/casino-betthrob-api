// model
import CasinoLogModel from '@main/models/casino-log.model';

export interface ITransaction {
    member_account: string;
    product_code: number;
    game_type: string;
    id: string;
    action: string;
    wager_code: string;
    wager_status: string;
    wager_type: string;
    round_id: string;
    channel_code: string;
    amount: number;
    bet_amount: number;
    valid_bet_amount: number;
    prize_amount: number;
    tip_amount: number;
    settled_at: number;
    created_at: number;
    game_code: string;
    currency: string;
    payload: object;
}

const createTransaction = async (log: ITransaction) => {
    return await CasinoLogModel.create(log);
};

const createMultiTransaction = async (logs: ITransaction[]) => {
    return await CasinoLogModel.insertMany(logs);
};

const updateTransaction = async (member_account: string, log: Partial<ITransaction>) => {
    return await CasinoLogModel.updateOne({ member_account }, log);
};

const getDuplicateTransactions = async (ids: string[]) => {
    return await CasinoLogModel.find({ id: { $in: ids } });
};

const getByWargerCode = async (wagerCode: string) => {
    return await CasinoLogModel.findOne({ wager_code: wagerCode });
};

export default {
    createTransaction,
    createMultiTransaction,
    updateTransaction,
    getDuplicateTransactions,
    getByWargerCode
};
