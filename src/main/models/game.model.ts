import mongoose, { Document, Schema } from 'mongoose';

import { toJSON } from '@utils/model-plugins';

export interface IGame extends Document {
    _id: Schema.Types.ObjectId;
    game_code: string;
    game_name: string;
    game_type: string;
    image_url: string;
    product_id: number;
    product_code: number;
    support_currency: string;
    status: string;
    ownImg: string;
    order: number;
    recommend: boolean;
    state: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const ModelSchema = new mongoose.Schema<IGame>(
    {
        game_code: {
            type: String,
            required: true
        },
        game_name: {
            type: String,
            required: true
        },
        game_type: {
            type: String,
            required: true
        },
        image_url: {
            type: String,
            required: true
        },
        product_id: {
            type: Number,
            required: true
        },
        product_code: {
            type: Number,
            required: true
        },
        support_currency: {
            type: String,
            required: true
        },
        status: {
            type: String,
            required: true
        },
        recommend: {
            type: Boolean,
            default: false
        },
        order: {
            type: Number,
            default: 0
        },
        state: {
            type: Boolean,
            default: true
        },
        ownImg: {
            type: String,
            default: ''
        }
    },
    { timestamps: true }
);

// add plugin that converts mongoose to json
ModelSchema.plugin(toJSON);
ModelSchema.index({ game_code: 1, game_type: 1, product_id: 1, product_code: 1, status: 1 });

const GameModel = mongoose.model<IGame>('games', ModelSchema);

export default GameModel;
