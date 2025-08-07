import path from 'path';
import multer from 'multer';
import { Request } from 'express';
import { v4 as createUUID } from 'uuid';

const maxSize = 2 * 1024 * 1024 * 1024;
const base = path.join(__dirname, '..', '..', 'public');

const storage = multer.diskStorage({
    // eslint-disable-next-line
    destination: (req: Request, file: any, cb: any) => {
        let targetPath = '';
        switch (file.fieldname) {
            case 'avatar':
                targetPath = `${base}/avatars`;
                break;
            case 'frontImg':
            case 'backImg':
                targetPath = `${base}/kyc`;
                break;
            case 'bonus':
                targetPath = `${base}/bonus`;
                break;
            case 'vipTiers':
                targetPath = `${base}/vip`;
                break;
            case 'banner':
                targetPath = `${base}/banners`;
                break;
            case 'game':
                targetPath = `${base}/games`;
                break;
            default:
                targetPath = `${base}/files`;
        }
        cb(null, targetPath);
    },
    // eslint-disable-next-line
    filename: (req: Request, file: any, cb: any) => {
        const ext = path.extname(file.originalname);
        let fileName = '';
        switch (file.fieldname) {
            case 'avatar':
                fileName = `avatar-${new Date().valueOf()}${ext}`;
                break;
            case 'frontImg':
            case 'backImg':
                fileName = `kyc-${new Date().valueOf()}${ext}`;
                break;
            case 'bonus':
                fileName = `bonus-${new Date().valueOf()}${ext}`;
                break;
            case 'vipTiers':
                fileName = `vip-${new Date().valueOf()}${ext}`;
                break;
            case 'banner':
                fileName = `banner-${new Date().valueOf()}${ext}`;
                break;
            case 'game':
                fileName = `game-${new Date().valueOf()}${ext}`;
                break;
            default:
                fileName = `${createUUID()}${ext}`;
        }
        cb(null, fileName);
    }
});

export const uploadFile = multer({
    storage: storage,
    limits: { fileSize: maxSize }
});

export const uploadAvatar = uploadFile.single('avatar');
export const uploadKyc = uploadFile.fields([
    { name: 'frontImg', maxCount: 1 },
    { name: 'backImg', maxCount: 1 }
]);
export const uploadSingleFile = uploadFile.single('file');
export const uploadProjectPhotos = uploadFile.array('photos', Infinity);
export const uploadAnyFiles = uploadFile.any();
