import { RootFilterQuery, UpdateQuery } from 'mongoose';
// models
import CurrencyModel, { ICurrency } from '@main/models/currency.model';

const nameTaken = async (name: string, id?: string) => {
    return await CurrencyModel.isNameTaken(name.toUpperCase(), id);
};

const getCurrencyByName = async (name: string) => {
    return await CurrencyModel.findOne({ name: name.toUpperCase() });
};

const getCurrencyById = async (id: string) => {
    return await CurrencyModel.findById(id);
};

const getCurrencies = async () => {
    return await CurrencyModel.find();
};

const getEnableCurrencies = async () => {
    return await CurrencyModel.find({ status: true }, { name: 1, icon: 1 });
};

interface ICreateCurrency {
    name: string;
    icon: string;
    status: boolean;
}

const createCurrency = async (data: ICreateCurrency) => {
    return await CurrencyModel.create(data);
};

const patchUpdate = async (condition: RootFilterQuery<ICurrency>, data: UpdateQuery<ICurrency>) => {
    return await CurrencyModel.findOneAndUpdate(condition, data, { new: true });
};

const deleteCurrency = async (currencyId: string) => {
    return await CurrencyModel.deleteOne({ _id: currencyId });
};

export default {
    nameTaken,

    getCurrencyByName,
    getCurrencyById,
    getCurrencies,
    getEnableCurrencies,

    createCurrency,

    patchUpdate,

    deleteCurrency
};
