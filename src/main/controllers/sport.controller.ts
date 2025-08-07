import httpStatus from 'http-status';
import { Response } from 'express';
// utils
import ApiError from '@utils/ApiError';
import catchAsync from '@utils/catchAsync';
// middlewares
import { AuthRequest } from '@middlewares/auth';
// service
import SportService from '@main/services/sport.service';

export const getSports = catchAsync(async (req: AuthRequest, res: Response) => {
    const sports = await SportService.getSports();
    return res.send(sports);
});

export const getSportList = catchAsync(async (req: AuthRequest, res: Response) => {
    const Sports = await SportService.getSportList();
    return res.send(Sports);
});

export const createSport = catchAsync(async (req: AuthRequest, res: Response) => {
    const data = req.body;
    if (req.file) {
        data.image = req.file.filename;
    }
    const sport = await SportService.createSport(data);
    return res.send(sport);
});

export const updateSport = catchAsync(async (req: AuthRequest, res: Response) => {
    const { sportId } = req.params;
    const data = req.body;
    if (req.file) {
        data.image = req.file.filename;
    }

    const Sport = await SportService.patchUpdate({ _id: sportId }, data);
    return res.send(Sport);
});

export const deleteSport = catchAsync(async (req: AuthRequest, res: Response) => {
    const { sportId } = req.params;
    const Sport = await SportService.getSportById(sportId);
    if (!Sport) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Vip Level not found');
    }

    await SportService.deleteSportById(sportId);
    return res.status(httpStatus.NO_CONTENT).send();
});
