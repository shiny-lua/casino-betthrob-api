// model
import { RootFilterQuery, UpdateQuery } from 'mongoose';
import BannerModel, { IBanner } from '@main/models/banner.model';

export interface ICreateBanner {
    image: string;
    order: number;
}

const createBanner = async (log: ICreateBanner) => {
    return await BannerModel.create(log);
};

const patchUpdate = async (condition: RootFilterQuery<IBanner>, data: UpdateQuery<IBanner>) => {
    return await BannerModel.findOneAndUpdate(condition, data, { new: true });
};

const getBannerById = async (id: string) => {
    return await BannerModel.findOne({ _id: id }).lean();
};

const getBannerList = async () => {
    return await BannerModel.find().sort('order');
};

const getBanners = async () => {
    return await BannerModel.find({ status: true }, { image: 1, order: 1 }).sort('order');
};

const deleteBannerById = async (id: string) => {
    return await BannerModel.deleteOne({ _id: id });
};

export default {
    getBanners,
    createBanner,
    getBannerList,
    getBannerById,
    patchUpdate,
    deleteBannerById
};
