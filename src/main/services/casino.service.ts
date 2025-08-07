// models
import CurrencyModel from '@main/models/currency.model';
import GameModel, { IGame } from '@main/models/game.model';
import ProviderModel from '@main/models/provider.model';

export interface ICreateGame {
    game_code: string;
    game_name: string;
    game_type: string;
    image_url: string;
    product_id: number;
    product_code: number;
    support_currency: string;
    status: string;
}

const createGame = async (data: ICreateGame) => {
    return await GameModel.create(data);
};

const createGames = async (data: ICreateGame[]) => {
    return await GameModel.insertMany(data);
};

export interface ICreateProvider {
    provider: string;
    currency: string;
    status: string;
    provider_id: number;
    product_id: number;
    product_code: number;
    game_type: string;
    product_name: string;
}

const createProvider = async (data: ICreateProvider) => {
    return await ProviderModel.create(data);
};

const createProviders = async (data: ICreateProvider[]) => {
    return await ProviderModel.insertMany(data);
};

const getProviders = async () => {
    return await ProviderModel.find();
};

const getProviderByCode = async (productCode: string) => {
    return await ProviderModel.findOne({ product_code: productCode });
};

const getActiveProviders = async (gameType: string) => {
    const query: any = {
        status: 'ACTIVATED'
    };
    if (gameType) {
        query.game_type = gameType;
    }
    return await ProviderModel.find(query);
};

const getGames = async (productIds: string, gameType: string, currentPage: number, perPage: number) => {
    const query: any = {
        game_type: gameType,
        status: 'ACTIVATED',
        state: true
    };
    if (productIds.length) {
        query.product_id = { $in: productIds };
    }
    const count = await GameModel.countDocuments(query);
    const data = await GameModel.find(query)
        .skip((currentPage - 1) * perPage)
        .limit(perPage);

    return { data, count };
};

const getAllGameList = async (productCode: string, currentPage: number, perPage: number) => {
    const query: any = {
        product_code: Number(productCode)
    };
    const count = await GameModel.countDocuments(query);
    const data = await GameModel.find(query)
        .sort({ game_name: 1, order: 1 })
        .skip((currentPage - 1) * perPage)
        .limit(perPage);

    return { data, count };
};

const getRecommendGames = async () => {
    return await GameModel.aggregate([
        {
            $match: { recommend: true }
        },
        {
            $lookup: {
                from: 'providers',
                as: 'provider',
                localField: 'product_id',
                foreignField: 'product_id'
            }
        },
        {
            $unwind: '$provider'
        }
    ]);
};

const getSports = async () => {
    const sportList = await ProviderModel.find({ game_type: 'SPORT_BOOK' });
    return sportList;
};

const getGameByCode = async (gameCode: string) => {
    return await GameModel.findOne({ game_code: gameCode });
};

const gameDetail = async (gameCode: string) => {
    const game = await GameModel.aggregate([
        {
            $match: { game_code: gameCode, status: 'ACTIVATED' }
        },
        {
            $lookup: {
                from: 'providers',
                as: 'provider',
                localField: 'product_code',
                foreignField: 'product_code'
            }
        },
        {
            $unwind: {
                path: '$provider',
                preserveNullAndEmptyArrays: true
            }
        },
        {
            $project: {
                game_code: 1,
                game_name: 1,
                game_type: 1,
                image_url: 1,
                product_code: 1,
                support_currency: 1,
                provider: '$provider.provider'
            }
        }
    ]);
    if (game.length) {
        return game[0];
    }
    return false;
};

const searchGames = async (name: string, game_type: string, currentPage: number, perPage: number) => {
    const query: any = {
        game_name: { $regex: name, $options: 'i' },
        status: 'ACTIVATED',
        game_type: game_type ? game_type : { $nin: ['SPORT_BOOK', 'SLOT'] }
    };

    const count = await GameModel.countDocuments(query);
    const data = await GameModel.find(query)
        .skip((currentPage - 1) * perPage)
        .limit(perPage);

    return { data, count };
};

const updateGame = async (id: string, updateData: Partial<IGame>) => {
    return await GameModel.findOneAndUpdate({ _id: id }, updateData, { new: true });
};

function getRandomAmount(min: number, max: number) {
    return parseFloat((Math.random() * (max - min) + min).toFixed(2));
}

const randomRecentGame = async () => {
    const count = await GameModel.countDocuments({ status: 'ACTIVATED', game_type: { $ne: 'SPORT_BOOK' } });
    const randomIndex = Math.floor(Math.random() * count);
    const randomGame = await GameModel.findOne(
        { status: 'ACTIVATED', game_type: { $ne: 'SPORT_BOOK' } },
        { game_code: 1, game_name: 1, image_url: 1 }
    ).skip(randomIndex);

    const currencyCount = await CurrencyModel.countDocuments();
    const currencyRandom = Math.floor(Math.random() * currencyCount);
    const randomCurrency = await CurrencyModel.findOne().skip(currencyRandom);

    const betAmount = getRandomAmount(1, 100);
    const profitAmount = getRandomAmount(-betAmount, betAmount * 3);

    const data = {
        game: randomGame,
        currency: randomCurrency.name,
        betAmount,
        currencyIcon: randomCurrency.icon,
        profitAmount,
        username: 'Hidden'
    };
    global.io.emit('recent-bet', data);
};

const recentBigWin = async () => {
    const count = await GameModel.countDocuments({ status: 'ACTIVATED', game_type: { $ne: 'SPORT_BOOK' } });
    const currencyCount = await CurrencyModel.countDocuments();

    const data = [];
    for (let i = 0; i < 31; i += 1) {
        const randomIndex = Math.floor(Math.random() * count);
        const randomGame = await GameModel.findOne(
            { status: 'ACTIVATED', game_type: { $ne: 'SPORT_BOOK' } },
            { game_code: 1, game_name: 1, image_url: 1 }
        ).skip(randomIndex);

        const currencyRandom = Math.floor(Math.random() * currencyCount);
        const randomCurrency = await CurrencyModel.findOne().skip(currencyRandom);

        const betAmount = getRandomAmount(1, 500);
        const profitAmount = getRandomAmount(-betAmount, betAmount * 3);

        const obj = {
            game: randomGame,
            currency: randomCurrency.name,
            betAmount,
            currencyIcon: randomCurrency.icon,
            profitAmount: Math.abs(profitAmount),
            username: 'Hidden'
        };
        data.push(obj);
    }

    return data;
};

export default {
    createGame,
    createGames,
    createProvider,
    createProviders,
    getProviders,
    getProviderByCode,
    getActiveProviders,
    getGames,
    getAllGameList,
    getSports,
    getGameByCode,
    gameDetail,
    searchGames,
    updateGame,
    getRecommendGames,
    randomRecentGame,
    recentBigWin
};
