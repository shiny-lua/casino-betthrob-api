import dotenv from 'dotenv';
import path from 'path';
import Joi from 'joi';

dotenv.config({ path: path.join(__dirname, '../../.env') });

const envVarsSchema = Joi.object()
    .keys({
        NODE_ENV: Joi.string().valid('production', 'development', 'test').required(),
        PORT: Joi.number().default(5000),
        DATABASE_URL: Joi.string().required().description('MongoDB Conection URL'),
        JWT_SECRET: Joi.string().required().description('JWT secret key'),
        JWT_ACCESS_EXPIRATION_MINUTES: Joi.number().default(60).description('minutes after which access tokens expire'),
        SENDGRID_API_KEY: Joi.string().required().description('SendGrid API key'),
        SUPPORT_EMAIL: Joi.string().required().description('Support Email'),
        ADMIN_CODE: Joi.string().required().description('Admin Code'),
        EXCHANGE_RATE_KEY: Joi.string().required().description('Exchange Rate API key'),
        GS_OPERATOR_CODE: Joi.string().required().description('GS operator key'),
        GS_SECRET_KEY: Joi.string().required().description('GS secret key'),
        GS_HOST: Joi.string().required().description('GS host'),
        AGSOFT_MERCHANT_CODE: Joi.string().required().description('AGSOFT merchant key'),
        AGSOFT_SECRET_KEY: Joi.string().required().description('AGSOFT key'),
        AGSOFT_HOST: Joi.string().required().description('AGSOFT host'),
        GSPAY_HOST: Joi.string().required().description('GSPAY host'),
        GSPAY_MERCHANT_NO: Joi.string().required().description('GSPAY merchant no'),
        GSPAY_OAUTH_KEY: Joi.string().required().description('GSPAY oauth key'),
        GSPAY_OSECRET_KEY: Joi.string().required().description('GSPAY secret key'),
        NOWPAY_HOST: Joi.string().required().description('Nowpayment host'),
        NOWPAY_API_KEY: Joi.string().required().description('Nowpayment API key'),
        NOWPAY_EMAIL: Joi.string().required().description('Nowpayment Email'),
        NOWPAY_PASSWORD: Joi.string().required().description('Nowpayment Password'),
        AGPAY_HOST: Joi.string().required().description('AGPAY host'),
        AGPAY_SN: Joi.string().required().description('AGPAY sn'),
        AGPAY_MERCHANT_NAME: Joi.string().required().description('AGPAY merchant name'),
        AGPAY_SECRET_KEY: Joi.string().required().description('AGPAY secret key')
    })
    .unknown();

const { value: envVars, error } = envVarsSchema.prefs({ errors: { label: 'key' } }).validate(process.env);

if (error) {
    throw new Error(`Config validation error: ${error.message}`);
}

export default {
    env: envVars.NODE_ENV,
    port: envVars.PORT,
    mongodbURL: envVars.DATABASE_URL,
    exchangeRateKey: envVars.EXCHANGE_RATE_KEY,
    sendGridApiKey: envVars.SENDGRID_API_KEY,
    fromEmail: envVars.SUPPORT_EMAIL,
    adminCode: envVars.ADMIN_CODE,
    nowpay: {
        apiKey: envVars.NOWPAY_API_KEY,
        host: envVars.NOWPAY_HOST,
        email: envVars.NOWPAY_EMAIL,
        password: envVars.NOWPAY_PASSWORD
    },
    jwt: {
        secret: envVars.JWT_SECRET,
        accessExpirationMinutes: envVars.JWT_ACCESS_EXPIRATION_MINUTES
    },
    casino: {
        operatorCode: envVars.GS_OPERATOR_CODE,
        secretKey: envVars.GS_SECRET_KEY,
        host: envVars.GS_HOST
    },
    agCasino: {
        merchantCode: envVars.AGSOFT_MERCHANT_CODE,
        secretKey: envVars.AGSOFT_SECRET_KEY,
        host: envVars.AGSOFT_HOST
    },
    gsPay: {
        host: envVars.GSPAY_HOST,
        apiKey: envVars.GSPAY_API_KEY,
        merchantNo: envVars.GSPAY_MERCHANT_NO,
        authKey: envVars.GSPAY_OAUTH_KEY,
        secretKey: envVars.GSPAY_OSECRET_KEY
    },
    agPay: {
        host: envVars.AGPAY_HOST,
        sn: envVars.AGPAY_SN,
        merchantName: envVars.AGPAY_MERCHANT_NAME,
        secretKey: envVars.AGPAY_SECRET_KEY
    }
};
