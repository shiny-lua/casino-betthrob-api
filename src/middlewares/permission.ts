import httpStatus from 'http-status';
import { NextFunction, Response } from 'express';

import ApiError from '@utils/ApiError';
import { AuthRequest } from './auth';

export default function permission(roles: string[]) {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user) {
            throw new ApiError(httpStatus.UNAUTHORIZED, 'Unauthorized access');
        }
        if (!roles.includes(req.user.role.slug)) {
            throw new ApiError(httpStatus.FORBIDDEN, 'Permission denied');
        }
        next();
    };
}
