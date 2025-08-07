import mongoose, { Document, Schema } from 'mongoose';

import { toJSON } from '@utils/model-plugins';

export interface IAffiliateLog extends Document {
    _id: Schema.Types.ObjectId;
    invitorId: Schema.Types.ObjectId;
    childId: Schema.Types.ObjectId;
    referralCode: string;
    betAmount: number;
    commissionAmount: number;
    commissionWager: number;
    totalReferralAmount: number;
    referralAmount: number;
    referralWager: number;
    lastVipLevelAmount: number;
    currency: string;
    createdAt: Date;
    updatedAt: Date;
}

const ModelSchema = new mongoose.Schema<IAffiliateLog>(
    {
        invitorId: {
            type: Schema.Types.ObjectId,
            required: true
        },
        childId: {
            type: Schema.Types.ObjectId,
            required: true
        },
        referralCode: {
            type: String,
            required: true
        },
        currency: {
            type: String,
            required: true
        },
        betAmount: {
            type: Number,
            default: 0
        },
        commissionAmount: {
            type: Number,
            default: 0
        },
        commissionWager: {
            type: Number,
            default: 0
        },
        totalReferralAmount: {
            type: Number,
            default: 0
        },
        referralAmount: {
            type: Number,
            default: 0
        },
        referralWager: {
            type: Number,
            default: 0
        },
        lastVipLevelAmount: {
            type: Number,
            default: 0
        }
    },
    { timestamps: true }
);

// add plugin that converts mongoose to json
ModelSchema.plugin(toJSON);
ModelSchema.index({ invitorId: 1, childId: 1, referralCode: 1 });

const AffiliateLogModel = mongoose.model<IAffiliateLog>('affiliate-logs', ModelSchema);

export default AffiliateLogModel;
