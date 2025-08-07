import httpStatus from 'http-status';
import { Response } from 'express';
// utils
import ApiError from '@utils/ApiError';
import catchAsync from '@utils/catchAsync';
// middlewares
import { AuthRequest } from '@middlewares/auth';
// service
import BannerService from '@main/services/banner.service';

export const getBannerList = catchAsync(async (req: AuthRequest, res: Response) => {
    const banners = await BannerService.getBannerList();
    return res.send(banners);
});

export const getBanners = catchAsync(async (req: AuthRequest, res: Response) => {
    const banners = await BannerService.getBanners();
    return res.send(banners);
});

export const createBanner = catchAsync(async (req: AuthRequest, res: Response) => {
    const data = req.body;
    if (req.file) {
        data.image = req.file.filename;
    }
    const banner = await BannerService.createBanner(data);
    return res.send(banner);
});

export const updateBanner = catchAsync(async (req: AuthRequest, res: Response) => {
    const { bannerId } = req.params;
    const data = req.body;
    if (req.file) {
        data.image = req.file.filename;
    }
    const banner = await BannerService.patchUpdate({ _id: bannerId }, data);
    return res.send(banner);
});

export const deleteBanner = catchAsync(async (req: AuthRequest, res: Response) => {
    const { bannerId } = req.params;
    const banner = await BannerService.deleteBannerById(bannerId);
    if (!banner) {
        throw new ApiError(httpStatus.NOT_FOUND, 'Banner not found');
    }

    await BannerService.deleteBannerById(bannerId);
    return res.status(httpStatus.NO_CONTENT).send();
});
