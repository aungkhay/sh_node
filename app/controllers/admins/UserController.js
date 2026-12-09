const MyResponse = require('../../helpers/MyResponse');
let { validationResult } = require('express-validator');
const CommonHelper = require('../../helpers/CommonHelper');
const RedisHelper = require('../../helpers/RedisHelper');
const { User, UserKYC, PaymentMethod, UserCertificate, db, UserBonus, UserRankPoint, RewardRecord, UserLog, Rank, Allowance, Deposit, Withdraw, Config, Role, Transfer, GoldPackageBonuses, UserGoldPrice, AdminLog, GoldPackageHistory, GoldPackageReturn, GoldPackageRepurchase, SpecificUserNotification, Notification, MasonicFundHistory, MasonicPackageBonuses, MasonicPackageEarn, BalanceTransfer, FederalReserveGoldPackageHistory, FederalReserveGoldPackageBonuses, FederalReserveGoldPackageEarn, CashFlow, PolicyPackageHistory, PolicyPackageBonuses, PolicyPackageEarn } = require('../../models');
const { errLogger, commonLogger } = require('../../helpers/Logger');
const { encrypt } = require('../../helpers/AESHelper');
const { Op, fn, col, Sequelize, literal } = require('sequelize');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const multer = require('multer');
const path = require('path');
const XLSX = require("xlsx");
const AliOSS = require('../../helpers/AliOSS');
const MasonicPackageHistory = require('../../models/MasonicPackageHistory');

const PASS_KEY = process.env.PASS_KEY;
const PASS_IV = process.env.PASS_IV;
const PASS_PREFIX = process.env.PASS_PREFIX;
const PASS_SUFFIX = process.env.PASS_SUFFIX;

class Controller {
    constructor(app) {
        this.commonHelper = new CommonHelper();
        this.ResCode = this.commonHelper.ResCode;
        this.adminLogger = this.commonHelper.adminLogger;
        this.getOffset = this.commonHelper.getOffset;
        this.redisHelper = new RedisHelper(app);
        this.OSS = new AliOSS();
    }

    INDEX = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const type = parseInt(req.query.type || 0);
            const phone = req.query.phone || '';
            const status = req.query.status || -1;
            const startTime = req.query.startTime;
            const endTime = req.query.endTime;
            const isInternalAccount = req.query.isInternalAccount || 0;
            const politicalVettingStatus = req.query.politicalVettingStatus;
            const inviteCode = req.query.inviteCode || '';
            // const viewChild = req.query.viewChild || 0; // 1 => adjacent child | 2 => all child
            const userId = req.user_id;
            const referral_bonus = req.query.referral_bonus || 0;
            const initialBuyProductStartTime = req.query.initialBuyProductStartTime;
            const initialBuyProductEndTime = req.query.initialBuyProductEndTime;

            let condition = {};
            if (userId != 1) {
                const me = await User.findByPk(userId, { attributes: ['id', 'relation'] });
                condition.relation = { [Op.like]: `${me.relation}/%` }
            }
            if (type > 0) {
                condition.type = type;
            }
            if (phone) {
                condition.phone_number = phone;
            }
            if (status >= 0) {
                condition.status = status;
            }
            if (startTime && endTime) {
                condition.createdAt = {
                    [Op.between]: [startTime, endTime]
                }
            }
            if (isInternalAccount) {
                condition.is_internal_account = isInternalAccount;
            }
            if (politicalVettingStatus) {
                condition.political_vetting_status = politicalVettingStatus;
            }
            if (inviteCode) {
                condition.invite_code = inviteCode;
            }
            if (referral_bonus) {
                condition.referral_bonus = {
                    [Op.gte]: referral_bonus
                }
            }
            if (initialBuyProductStartTime && initialBuyProductEndTime) {
                condition.initial_buy_product_date = {
                    [Op.between]: [initialBuyProductStartTime, initialBuyProductEndTime]
                }
            }

            const { rows, count } = await User.findAndCountAll({
                include: [
                    {
                        model: User,
                        as: 'parent',
                        attributes: ['id', 'name', 'phone_number']
                    },
                    {
                        model: Rank,
                        as: 'rank',
                        attributes: ['id', 'name']
                    },
                    {
                        model: Role,
                        as: 'roles',
                        attributes: ['id', 'name', 'code'],
                    }
                ],
                where: condition,
                attributes: [
                    'id', 'type', 'name', 'serial_number', 'phone_number', 'invite_code', 'reserve_fund', 'balance', 'sharing_amount', 'total_assets', 'distributed_assets', 
                    'sco_verified_assets', 'approval_fund', 'actual_approval_fund', 'referral_bonus', 'masonic_fund', 'repurchase_fund', 'rank_allowance', 'freeze_allowance',
                    'earn', 'gold', 'gold_interest', 'address', 'address_status', 'agreement_status', 'rank_point', 'level_up_pay', 'win_per_day', 'status', 'political_vetting_status', 
                    'is_internal_account','profile_picture', 'isActive', 'activedAt', 'contact_info', 'can_withdraw', 'withdraw_active_code', 'is_withdraw_active_code_used', 
                    'initial_buy_product_date', 'priority_queue_number', 'createdAt', 'can_transfer_wallet'
                ],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset
            });

            const data = {
                users: rows,
                meta: {
                    page: page,
                    perPage: perPage,
                    totalPage: count > 0 ? Math.ceil(count / perPage) : count,
                    total: count
                }
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    KYC_LIST = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const phone = req.query.phone || '';
            const status = req.query.status || '';
            const nrc_name = req.query.nrc_name || '';
            const nrc_number = req.query.nrc_number || '';
            const startTime = req.query.startTime;
            const endTime = req.query.endTime;
            const userId = req.user_id;

            let userCondition = {};
            if (phone) {
                userCondition.phone_number = phone;
            }
            let condition = {};
            if (userId != 1) {
                const me = await User.findByPk(userId, { attributes: ['id', 'relation'] });
                condition.relation = { [Op.like]: `${me.relation}/%` }
            }
            if (status) {
                condition.status = status;
            }
            if (nrc_name) {
                condition.nrc_name = {
                    [Op.like]: `%${nrc_name}%`
                }
            }
            if (nrc_number) {
                condition.nrc_number = nrc_number;
            }
            if (startTime && endTime) {
                condition.createdAt = {
                    [Op.between]: [startTime, endTime]
                }
            }

            const { rows, count } = await UserKYC.findAndCountAll({
                include: {
                    model: User,
                    as: 'user',
                    attributes: ['id', 'name', 'phone_number'],
                    where: userCondition
                },
                where: condition,
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset
            });

            const data = {
                kycs: rows,
                meta: {
                    page: page,
                    perPage: perPage,
                    totalPage: count > 0 ? Math.ceil(count / perPage) : count,
                    total: count
                }
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    PAYMENT_METHODS = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const phone = req.query.phone || '';
            const bank_status = req.query.bank_status || '';
            const alipay_status = req.query.alipay_status || '';
            const fenxiang_status = req.query.fenxiang_status || '';
            const startTime = req.query.startTime;
            const endTime = req.query.endTime;
            const userId = req.user_id || 1;
            const isDuplicate = req.query.isDuplicate || 0; // 1 => show only users with duplicate payment methods
            const duplicateType = req.query.duplicateType || 1; // 1 => bank_card_name | 2 => alipay_account

            let userCondition = {};
            if (phone) {
                userCondition.phone_number = phone;
            }
            let condition = {};
            if (userId != 1) {
                const me = await User.findByPk(userId, { attributes: ['id', 'relation'] });
                condition.relation = { [Op.like]: `${me.relation}/%` }
            }
            if (bank_status) {
                condition.bank_status = bank_status;
            }
            if (alipay_status) {
                condition.alipay_status = alipay_status;
            }
            if (fenxiang_status) {
                condition.fenxiang_status = fenxiang_status;
            }
            if (startTime && endTime) {
                condition.createdAt = {
                    [Op.between]: [startTime, endTime]
                }
            }

            let rows;
            let count;

            if (isDuplicate) {

                const columnName = duplicateType == 1 ? 'bank_card_name' : 'ali_account_name';

                const result = await db.query(`
                    SELECT
                        p.*,
                        u.id AS userId,
                        u.name AS userName,
                        u.phone_number AS phoneNumber
                    FROM user_payment_methods p
                    JOIN users u
                        ON u.id = p.user_id
                    JOIN (
                        SELECT
                            ${columnName},
                            COUNT(*) AS cnt
                        FROM user_payment_methods
                        WHERE ${columnName} IS NOT NULL
                        GROUP BY ${columnName}
                        HAVING COUNT(*) > 1
                        ORDER BY cnt DESC, ${columnName} ASC
                    ) d
                        ON p.${columnName} = d.${columnName}
                    WHERE p.${columnName} IS NOT NULL
                    AND p.${columnName} != ''
                    ${bank_status ? `AND p.bank_status = '${bank_status}'` : ''}
                    ${alipay_status ? `AND p.alipay_status = '${alipay_status}'` : ''}
                    ${fenxiang_status ? `AND p.fenxiang_status = '${fenxiang_status}'` : ''}
                    ${startTime && endTime ? `AND p.createdAt BETWEEN '${startTime}' AND '${endTime}'` : ''}
                    ${userId != 1 ? `AND u.relation LIKE (SELECT CONCAT(relation, '%') FROM users WHERE id = ${userId})` : ''}
                    ${phone ? `AND u.phone_number = '${phone}'` : ''}
                    AND p.deletedAt IS NULL
                    ORDER BY d.cnt ASC, p.${columnName} ASC, p.id ASC
                    LIMIT ${perPage} OFFSET ${offset}   
                `);

                const countResult = await db.query(`
                    SELECT
                        COUNT(*) AS count
                    FROM (
                        SELECT
                            ${columnName}
                        FROM user_payment_methods
                        WHERE ${columnName} IS NOT NULL
                        AND ${columnName} != ''
                        ${bank_status ? `AND bank_status = '${bank_status}'` : ''}
                        ${alipay_status ? `AND alipay_status = '${alipay_status}'` : ''}
                        ${fenxiang_status ? `AND fenxiang_status = '${fenxiang_status}'` : ''}
                        ${startTime && endTime ? `AND createdAt BETWEEN '${startTime}' AND '${endTime}'` : ''}
                        ${userId != 1 ? `AND user_id IN (SELECT id FROM users WHERE relation LIKE (SELECT CONCAT(relation, '%') FROM users WHERE id = ${userId}))` : ''}
                        ${phone ? `AND user_id IN (SELECT id FROM users WHERE phone_number = '${phone}')` : ''}
                        AND deletedAt IS NULL
                        GROUP BY ${columnName}
                        HAVING COUNT(*) > 1
                    ) d
                `);

                rows = result[0].map(item => {
                    const { deletedAt, userId, userName, phoneNumber, ...rest } = item;

                    return {
                        ...rest,
                        user: {
                            id: userId,
                            name: userName,
                            phone_number: phoneNumber
                        }
                    };
                });
                count = countResult[0][0] ? countResult[0][0].count : 0;

            } else {
                const result = await PaymentMethod.findAndCountAll({
                    include: {
                        model: User,
                        as: 'user',
                        attributes: ['id', 'name', 'phone_number'],
                        where: userCondition
                    },
                    where: condition,
                    order: [['id', 'DESC']],
                    limit: perPage,
                    offset: offset
                });

                rows = result.rows;
                count = result.count;
            }

            const data = {
                kycs: rows,
                meta: {
                    page: page,
                    perPage: perPage,
                    totalPage: count > 0 ? Math.ceil(count / perPage) : count,
                    total: count
                }
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            console.log(error)
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    CERTIFICATE_LIST = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const phone = req.query.phone || '';
            const startTime = req.query.startTime;
            const endTime = req.query.endTime;
            const userId = req.user_id;

            let userCondition = {};
            if (phone) {
                userCondition.phone_number = phone;
            }
            let condition = {}
            if (userId != 1) {
                const me = await User.findByPk(userId, { attributes: ['id', 'relation'] });
                condition.relation = { [Op.like]: `${me.relation}/%` }
            }
            if (startTime && endTime) {
                condition.createdAt = {
                    [Op.between]: [startTime, endTime]
                }
            }

            const { rows, count } = await UserCertificate.findAndCountAll({
                include: {
                    model: User,
                    as: 'user',
                    attributes: ['id', 'name', 'phone_number'],
                    where: userCondition
                },
                where: condition,
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset
            });

            const data = {
                certificates: rows,
                meta: {
                    page: page,
                    perPage: perPage,
                    totalPage: count > 0 ? Math.ceil(count / perPage) : count,
                    total: count
                }
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    BONUS_LIST = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const phone = req.query.phone || '';
            const startTime = req.query.startTime;
            const endTime = req.query.endTime;
            const userId = req.user_id;

            let userCondition = {};
            if (phone) {
                userCondition.phone_number = phone;
            }
            let condition = {}
            if (userId != 1) {
                const me = await User.findByPk(userId, { attributes: ['id', 'relation'] });
                condition.relation = { [Op.like]: `${me.relation}/%` }
            }
            if (startTime && endTime) {
                condition.createdAt = {
                    [Op.between]: [startTime, endTime]
                }
            }

            const { rows, count } = await UserBonus.findAndCountAll({
                include: [
                    {
                        model: User,
                        as: 'user',
                        attributes: ['id', 'name', 'phone_number'],
                        where: userCondition
                    },
                    {
                        model: User,
                        as: 'from_user',
                        attributes: ['id', 'name', 'phone_number'],
                    }
                ],
                where: condition,
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset
            });

            const data = {
                bonuses: rows,
                meta: {
                    page: page,
                    perPage: perPage,
                    totalPage: count > 0 ? Math.ceil(count / perPage) : count,
                    total: count
                }
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    RANK_POINT_LIST = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const phone = req.query.phone || '';
            const startTime = req.query.startTime;
            const endTime = req.query.endTime;
            const userId = req.user_id;
            const type = req.query.type || 0; // 1 => KYC | 2 => News | 3 => Agreement Status

            let userCondition = {};
            if (phone) {
                userCondition.phone_number = phone;
            }
            let condition = {}
            if (userId != 1) {
                const me = await User.findByPk(userId, { attributes: ['id', 'relation'] });
                condition.relation = { [Op.like]: `${me.relation}/%` }
            }
            if (startTime && endTime) {
                condition.createdAt = {
                    [Op.between]: [startTime, endTime]
                }
            }
            if (type) {
                condition.type = type;
            }

            const { rows, count } = await UserRankPoint.findAndCountAll({
                include: [
                    {
                        model: User,
                        as: 'from_user',
                        attributes: ['id', 'name', 'phone_number'],
                    },
                    {
                        model: User,
                        as: 'to_user',
                        attributes: ['id', 'name', 'phone_number'],
                        where: userCondition
                    }
                ],
                where: condition,
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset
            });

            const data = {
                points: rows,
                meta: {
                    page: page,
                    perPage: perPage,
                    totalPage: count > 0 ? Math.ceil(count / perPage) : count,
                    total: count
                }
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    UPDATE_USER_STATUS = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const { status, effected_to_all_child } = req.body;
            const user = await User.findByPk(req.params.id, { attributes: ['id', 'type', 'relation'] });
            if (!user) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }

            const t = await db.transaction();
            try {
                await user.update({ status: status }, { transaction: t });
                if (status == 0) {
                    await this.redisHelper.deleteKey(user.type == 1 ? `admin_token_${user.id}` : `user_token_${user.id}`);
                }
                if (effected_to_all_child) {
                    const children = await User.findAll({
                        where: {
                            relation: { [Op.like]: `${user.relation}/%` },
                        },
                        attributes: ['id']
                    });
                    for (const child of children) {
                        await child.update({ status: status }, { transaction: t });
                        await this.redisHelper.deleteKey(child.type == 1 ? `admin_token_${child.id}` : `user_token_${child.id}`);
                    }
                }

                await t.commit();
            } catch (error) {
                console.log(error);
                errLogger(`[User][UPDATE_STATUS]: ${error.stack}`);
                await t.rollback();
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, this.ResCode.DB_ERROR.msg, {});
            }

            // Log
            await this.adminLogger(req, 'User', 'update');

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '更新成功', {});
        } catch (error) {
            errLogger(`[User][UPDATE_STATUS]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    UPDATE_KYC_STATUS_OLD = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const { status, remark } = req.body;
            const kyc = await UserKYC.findOne({
                include: {
                    model: User,
                    as: 'user',
                    attributes: ['id', 'relation'],
                },
                attributes: ['id', 'nrc_name'],
                where: { id: req.params.id, status: 'PENDING' }
            });
            if (!kyc) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }

            // const lv1_bonus = await this.redisHelper.getValue('referral_bonus_lv1');
            // const lv2_bonus = await this.redisHelper.getValue('referral_bonus_lv2');
            // const lv3_bonus = await this.redisHelper.getValue('referral_bonus_lv3');
            // const lv1_point = await this.redisHelper.getValue('rank_point_lv1');
            // const lv2_point = await this.redisHelper.getValue('rank_point_lv2');
            // const lv3_point = await this.redisHelper.getValue('rank_point_lv3');
            // const bonusArr = [lv1_bonus, lv2_bonus, lv3_bonus];
            // const pointArr = [lv1_point, lv2_point, lv3_point];

            // const relationArr = kyc.user.relation.split('/');
            // const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3); // remove first & last empty string (limit to 3 levels)
            
            // /1/2/7/10/12/13/14
            const arr = (kyc.user && kyc.user.relation) ? kyc.user.relation.split("/").filter(v => v).slice(1, -1).map(Number) : [];
            const relArr = arr.reverse(); // [13,12,10,7,2]

            const t = await db.transaction();
            try {
                await kyc.update({ status, remark }, { transaction: t });

                if (status === 'APPROVED') {

                    await User.update({ name: kyc.nrc_name }, {
                        where: { id: kyc.user.id },
                        transaction: t
                    });

                    const rankPoints = [];
                    const parents = await User.findAll({
                        where: {
                            id: { [Op.in]: relArr }
                        },
                        attributes: ['id']
                    });

                        // Points per level
                        const levelAmounts = [10, 5, 1]; // First three levels
                        const defaultAmount = 0.5;       // Remaining levels

                        if (relArr.length > 0) {
                            for (let i = 0; i < relArr.length; i++) {
                                const parentId = relArr[i];
                                const amount = levelAmounts[i] ?? defaultAmount; // Use default if beyond defined levels

                                rankPoints.push({ type: 1, from: kyc.user.id, to: parentId, amount, relation: kyc.user.relation });

                                const parent = parents.find(p => p.id == parentId);
                                if (parent) {
                                    await parent.increment({ rank_point: amount }, { transaction: t });
                                }
                            }

                            // Bulk create all rank points at once
                            if (rankPoints.length > 0) {
                                await UserRankPoint.bulkCreate(rankPoints, { transaction: t });
                            }
                        }
                }

                // if (status === 'APPROVED') {

                //     const upLevelUsers = await User.findAll({
                //         where: {
                //             id: { [Op.in]: upLevelIds }
                //         },
                //         attributes: ['id', 'relation']
                //     });

                //     const bonuses = [];
                //     const rankPoints = [];

                //     for (let index = 0; index < upLevelIds.length; index++) {
                //         const bonus = Number(bonusArr[index]);
                //         const point = Number(pointArr[index]);
                //         if (bonus <= 0 && point <= 0) {
                //             continue;
                //         }

                //         const user = await User.findByPk(upLevelIds[index], { attributes: ['id', 'type'], transaction: t });
                //         if (!user || user.type !== 2) { // only User type can get bonus
                //             continue;
                //         }
                //         await user.increment({ referral_bonus: bonus, rank_point: point }, { transaction: t });

                //         const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                //         if (bonus > 0) {
                //             bonuses.push({
                //                 relation: upLevelUser.relation,
                //                 user_id: upLevelIds[index],
                //                 from_user_id: kyc.user.id,
                //                 amount: bonus
                //             });
                //         }
                //         if (point > 0) {
                //             rankPoints.push({
                //                 type: 1, // KYC
                //                 relation: upLevelUser.relation,
                //                 from: kyc.user.id,
                //                 to: upLevelIds[index],
                //                 amount: point
                //             });
                //         }
                //     }
                //     if (bonuses.length > 0) {
                //         await UserBonus.bulkCreate(bonuses, { transaction: t });
                //     }
                //     if (rankPoints.length > 0) {
                //         await UserRankPoint.bulkCreate(rankPoints, { transaction: t });
                //     }
                // }

                await t.commit();
            } catch (error) {
                errLogger(`[UserKYC][UPDATE_STATUS]: ${error.stack}`);
                await t.rollback();
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, this.ResCode.DB_ERROR.msg, {});
            }

            // Log
            await this.adminLogger(req, 'UserKYC', 'update');

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '更新成功', {});
        } catch (error) {
            errLogger(`[UserKYC][UPDATE_STATUS]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    UPDATE_KYC_STATUS = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const { status, remark } = req.body;
            const kyc = await UserKYC.findOne({
                include: {
                    model: User,
                    as: 'user',
                    attributes: ['id', 'relation'],
                },
                attributes: ['id', 'nrc_name', 'relation', 'user_id', 'status'],
                where: { id: req.params.id, status: 'PENDING' }
            });
            if (!kyc) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }

            const t = await db.transaction();
            try {
                await kyc.update({ status, remark }, { transaction: t });

                if (status === 'APPROVED') {
                    // update user name first to avoid later failures when relation is missing
                    await User.update({ name: kyc.nrc_name }, {
                        where: { id: kyc.user_id },
                        transaction: t
                    });

                    let lv1_bonus = await this.redisHelper.get_referral_bonus_lv(1);
                    let lv2_bonus = await this.redisHelper.get_referral_bonus_lv(2);
                    let lv3_bonus = await this.redisHelper.get_referral_bonus_lv(3);
                    const bonusArr = [lv1_bonus, lv2_bonus, lv3_bonus];
                    commonLogger(`[UserKYC][UPDATE_STATUS] Referral Bonus Settings: LV1=${lv1_bonus}, LV2=${lv2_bonus}, LV3=${lv3_bonus}`);

                    const relationArr = kyc.relation ? kyc.relation.split('/') : [];
                    const upLevelIds = relationArr.length > 0 ? (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3) : [];
                    const bonuses = [];
                    commonLogger(`[UserKYC][UPDATE_STATUS] Uplines: ${upLevelIds.join(',')}`);

                    if (upLevelIds.length > 0) {
                        const upLevelUsers = await User.findAll({
                            where: {
                                id: { [Op.in]: upLevelIds }
                            },
                            attributes: ['id', 'relation', 'type'],
                            transaction: t,
                        });

                        for (let index = 0; index < upLevelIds.length; index++) {
                            const bonus = Number(bonusArr[index]);
                            if (bonus <= 0) {
                                continue;
                            }
                            const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                            if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                                continue;
                            }
                            commonLogger(`[UserKYC][UPDATE_STATUS] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);
                            await upLevelUser.increment({ referral_bonus: bonus }, { transaction: t });
                            bonuses.push({
                                relation: upLevelUser.relation,
                                user_id: upLevelUser.id,
                                from_user_id: kyc.user_id,
                                amount: bonus
                            });
                        }
                        if (bonuses.length > 0) {
                            await UserBonus.bulkCreate(bonuses, { transaction: t });
                        }
                    }

                    // Give Rank Points to all uplines based on relation path
                    // /1/2/7/10/12/13/14
                    const rankPointRelationArr = (kyc.user && kyc.user.relation) ? kyc.user.relation.split("/").filter(v => v).slice(1, -1).map(Number) : [];
                    const rankPointRelArr = rankPointRelationArr.reverse(); // [13,12,10,7,2]

                    if (rankPointRelArr.length > 0) {
                        const rankPoints = [];
                        const levelAmounts = [10, 5, 1]; // First three levels
                        const defaultAmount = 0.5;       // Remaining levels
                        
                        const parents = await User.findAll({
                            where: {
                                id: { [Op.in]: rankPointRelArr },
                                type: 2 // only User type can get rank points
                            },
                            attributes: ['id', 'relation']
                        });
                        
                        for (let i = 0; i < rankPointRelArr.length; i++) {
                            const parentId = rankPointRelArr[i];
                            const amount = levelAmounts[i] ?? defaultAmount; // Use default if beyond defined levels
                            const parent = parents.find(p => p.id == parentId);

                            if (parent) {
                                rankPoints.push({ type: 1, from: kyc.user.id, to: parentId, amount, relation: parent.relation });
                                await parent.increment({ rank_point: amount }, { transaction: t });
                            }
                        }

                        // Bulk create all rank points at once
                        if (rankPoints.length > 0) {
                            await UserRankPoint.bulkCreate(rankPoints, { transaction: t });
                        }
                    }
                }

                await t.commit();
            } catch (error) {
                errLogger(`[UserKYC][UPDATE_STATUS]: ${error.stack}`);
                await t.rollback();
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, this.ResCode.DB_ERROR.msg, {});
            }

            // Log
            await this.adminLogger(req, 'UserKYC', 'update');

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '更新成功', {});
        } catch (error) {
            errLogger(`[UserKYC][UPDATE_STATUS]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    APPROVED_MULTIPLE_KYC = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }
            const { ids } = req.body;
            const t = await db.transaction();
            try {
                for (const id of ids) {
                    const kyc = await UserKYC.findOne({
                        include: {
                            model: User,
                            as: 'user',
                            attributes: ['id', 'relation'],
                        },
                        attributes: ['id', 'nrc_name', 'relation', 'user_id', 'status'],
                        where: { id: id, status: 'PENDING' }
                    });
                    if (!kyc) {
                        continue;
                    }
                    await kyc.update({ status: 'APPROVED' }, { transaction: t });

                    // update user name first to avoid failures if relation is missing
                    await User.update({ name: kyc.nrc_name }, {
                        where: { id: kyc.user_id },
                        transaction: t
                    });

                    let lv1_bonus = await this.redisHelper.get_referral_bonus_lv(1);
                    let lv2_bonus = await this.redisHelper.get_referral_bonus_lv(2);
                    let lv3_bonus = await this.redisHelper.get_referral_bonus_lv(3);
                    const bonusArr = [lv1_bonus, lv2_bonus, lv3_bonus];
                    commonLogger(`[UserKYC][APPROVED_MULTIPLE_KYC] Referral Bonus Settings: LV1=${lv1_bonus}, LV2=${lv2_bonus}, LV3=${lv3_bonus}`);

                    const relationArr = kyc.relation.split('/');
                    const upLevelIds = relationArr.length > 0 ? (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3) : [];
                    const bonuses = [];
                    commonLogger(`[UserKYC][APPROVED_MULTIPLE_KYC] Uplines: ${upLevelIds.join(',')}`);

                    if (upLevelIds.length > 0) {
                        const upLevelUsers = await User.findAll({
                            where: {
                                id: { [Op.in]: upLevelIds }
                            },
                            attributes: ['id', 'relation', 'type'],
                            transaction: t,
                        });

                        for (let index = 0; index < upLevelIds.length; index++) {
                            const bonus = Number(bonusArr[index]);
                            if (bonus <= 0) {
                                continue;
                            }
                            const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                            if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                                continue;
                            }
                            commonLogger(`[UserKYC][APPROVED_MULTIPLE_KYC] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);
                            await upLevelUser.increment({ referral_bonus: bonus }, { transaction: t });
                            bonuses.push({
                                relation: upLevelUser.relation,
                                user_id: upLevelUser.id,
                                from_user_id: kyc.user_id,  
                                amount: bonus
                            });
                        }

                        if (bonuses.length > 0) {
                            await UserBonus.bulkCreate(bonuses, { transaction: t });
                        }
                    }

                    // Give Rank Points to all uplines based on relation path
                    // /1/2/7/10/12/13/14
                    const rankPointRelationArr = (kyc.user && kyc.user.relation) ? kyc.user.relation.split("/").filter(v => v).slice(1, -1).map(Number) : [];
                    const rankPointRelArr = rankPointRelationArr.reverse(); // [13,12,10,7,2]

                    if (rankPointRelArr.length > 0) {
                        const rankPoints = [];
                        const levelAmounts = [10, 5, 1]; // First three levels
                        const defaultAmount = 0.5;       // Remaining levels
                        
                        const parents = await User.findAll({
                            where: {
                                id: { [Op.in]: rankPointRelArr },
                                type: 2 // only User type can get rank points
                            },
                            attributes: ['id', 'relation']
                        });
                        
                        for (let i = 0; i < rankPointRelArr.length; i++) {
                            const parentId = rankPointRelArr[i];
                            const amount = levelAmounts[i] ?? defaultAmount; // Use default if beyond defined levels
                            const parent = parents.find(p => p.id == parentId);

                            if (parent) {
                                rankPoints.push({ type: 1, from: kyc.user.id, to: parentId, amount, relation: parent.relation });
                                await parent.increment({ rank_point: amount }, { transaction: t });
                            }
                        }

                        // Bulk create all rank points at once
                        if (rankPoints.length > 0) {
                            await UserRankPoint.bulkCreate(rankPoints, { transaction: t });
                        }
                    }
                }
                await t.commit();
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '更新成功', {});
            } catch (error) {
                await t.rollback();
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, this.ResCode.DB_ERROR.msg, {});
            }
        } catch (error) {
            errLogger(`[UserKYC][APPROVED_MULTIPLE_KYC]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    DENIED_MULTIPLE_KYC = async (req, res) => {
        try {
            const err = validationResult(req);  
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }
            const { ids } = req.body;
            await UserKYC.update({ status: 'DENIED' }, {
                where: {
                    id: { [Op.in]: ids },
                    status: 'PENDING'
                }
            });
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '更新成功', {});
        } catch (error) {
            errLogger(`[UserKYC][DENIED_MULTIPLE_KYC]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    UPDATE_KYC = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }
            const { nrc_name, nrc_number } = req.body;
            const kyc = await UserKYC.findByPk(req.params.id, { attributes: ['id', 'user_id'] });
            if (!kyc) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }
            await kyc.update({ nrc_name, nrc_number });
            await User.update({ name: nrc_name }, { where: { id: kyc.user_id } });

            // Log
            await this.adminLogger(req, 'UserKYC', 'update');
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '更新成功', {});
        } catch (error) {
            errLogger(`[UserKYC][UPDATE_KYC]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    DELETE_KYC = async (req, res) => {
        try {
            const kyc = await UserKYC.findOne({
                attributes: ['id', 'user_id', 'nrc_name', 'nrc_number', 'relation'],
                where: { id: req.params.id }
            });
            if (!kyc) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }

            const t = await db.transaction();
            try {
                // Referral bonus settings [推荐金]
                let lv1_bonus = await this.redisHelper.get_referral_bonus_lv(1); // 10
                let lv2_bonus = await this.redisHelper.get_referral_bonus_lv(2); // 5
                let lv3_bonus = await this.redisHelper.get_referral_bonus_lv(3); // 1
                const bonusArr = [lv1_bonus, lv2_bonus, lv3_bonus];
                commonLogger(`[UserKYC][DELETE_KYC] Referral Bonus Settings: LV1=${lv1_bonus}, LV2=${lv2_bonus}, LV3=${lv3_bonus}`);
                
                const relationArr = kyc.relation ? kyc.relation.split('/') : [];
                const upLevelIds = relationArr.length > 0 ? (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3) : [];
                const bonuses = [];
                commonLogger(`[UserKYC][DELETE_KYC] Uplines: ${upLevelIds.join(',')}`);

                if (upLevelIds.length > 0) {
                    const upLevelUsers = await User.findAll({
                        where: {
                            id: { [Op.in]: upLevelIds }
                        },
                        attributes: ['id', 'name', 'phone_number', 'relation', 'type'],
                        transaction: t,
                    });

                    for (let index = 0; index < upLevelIds.length; index++) {
                        const bonus = Number(bonusArr[index]);
                        if (bonus <= 0) {
                            continue;
                        }
                        const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                        if (!upLevelUser || upLevelUser.type !== 2) { // only User type
                            continue;
                        }
                        commonLogger(`[UserKYC][DELETE_KYC] Remove Bonus ${bonus} from UserID: ${upLevelUser.id}`);
                        await upLevelUser.increment({ referral_bonus: -bonus }, { transaction: t });
                        bonuses.push({
                            relation: upLevelUser.relation,
                            user_id: upLevelUser.id,
                            from_user_id: kyc.user_id,
                            amount: -bonus,
                            description: `因下线用户KYC信息被删除，扣除推荐金`
                        });
                    }
                }
                if (bonuses.length > 0) {
                    await UserBonus.bulkCreate(bonuses, { transaction: t });
                }

                await kyc.destroy({ force: true, transaction: t }); // force: true, delete permanently
                await t.commit();
            } catch (error) {
                errLogger(`[UserKYC][DELETE_KYC]: ${error.stack}`);
                await t.rollback();
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, this.ResCode.DB_ERROR.msg, {});
            }

            // Attach info for logging
            req.body = req.body || {}
            req.body.user_id = kyc.user_id
            req.body.nrc_name = kyc.nrc_name
            req.body.nrc_number = kyc.nrc_number
            req.body.relation = kyc.relation
            
            // Log
            await this.adminLogger(req, 'UserKYC', 'delete');
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '删除成功', {});
        } catch (error) {
            errLogger(`[UserKYC][DELETE_KYC]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    UPLOAD_KYC_OSS_SIGN = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }
            const { user_id, filename, content_type } = req.body;
            const filePath = `/uploads/kyc/${user_id}/${filename}`;
            const url = await this.OSS.SIGN_URL(filePath, content_type);
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', { sign_url: url, file_url: filePath });
        } catch (error) {
            errLogger(`[UserKYC][UPLOAD_KYC_OSS_SIGN]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    UPDATE_KYC_PIC_LINK = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }
            const { pic_link, user_id, type } = req.body;
            const id = req.params.id;
            if (!['front', 'back', 'hold'].includes(type)) {
                const typeError = { field: 'type', msg: 'KYC类型不正确' };
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, [typeError]);
            }

            const userKyc = await UserKYC.findOne({
                where: { id: id, user_id: user_id },
                attributes: ['id']
            });
            if (!userKyc) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }

            await userKyc.update({ [`nrc_${type}_pic`]: pic_link });

            // Log
            await this.adminLogger(req, 'UserKYC', 'update');
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '更新成功', {});
        } catch (error) {
            errLogger(`[UserKYC][UPDATE_KYC_PIC_LINK]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    UPDATE_BANK = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }
            const { bank_card_name, bank_card_number, bank_card_phone_number, open_bank_name } = req.body;
            const bank = await PaymentMethod.findByPk(req.params.id, { attributes: ['id', 'bank_status'] });
            if (!bank) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }
            // if (bank.bank_status === 'APPROVED') {
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '银行信息已审核通过，无法更新', {});
            // }
            await bank.update({ bank_card_name, bank_card_number, bank_card_phone_number, open_bank_name }); 
            // Log
            await this.adminLogger(req, 'PaymentMethod', 'update');
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '更新成功', {});
        } catch (error) {
            errLogger(`[PaymentMethod][UPDATE_BANK]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    UPDATE_ALIPAY = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }
            const { ali_account_name, ali_account_number } = req.body;
            const bank = await PaymentMethod.findByPk(req.params.id, { attributes: ['id', 'alipay_status'] });
            if (!bank) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }
            // if (bank.alipay_status === 'APPROVED') {
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付宝信息已审核通过，无法更新', {});
            // }
            await bank.update({ ali_account_name, ali_account_number });
            // Log
            await this.adminLogger(req, 'PaymentMethod', 'update');
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '更新成功', {});
        } catch (error) {
            errLogger(`[PaymentMethod][UPDATE_ALIPAY]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    UPDATE_FENXIANG = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }
            const { fenxiang_account_name, fenxiang_account_number } = req.body;
            const bank = await PaymentMethod.findByPk(req.params.id, { attributes: ['id'] });
            if (!bank) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }
            await bank.update({ fenxiang_account_name, fenxiang_account_number });
            // Log
            await this.adminLogger(req, 'PaymentMethod', 'update');
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '更新成功', {});
        } catch (error) {
            errLogger(`[PaymentMethod][UPDATE_FENXIANG]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    UPLOAD_PAYMENT_METHOD_OSS_SIGN = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }
            const { user_id, filename, content_type } = req.body;
            const filePath = `/uploads/payment-method/${user_id}/${filename}`;
            const url = await this.OSS.SIGN_URL(filePath, content_type);
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', { sign_url: url, file_url: filePath });
        } catch (error) {
            errLogger(`[PaymentMethod][UPLOAD_PAYMENT_METHOD_OSS_SIGN]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    UPDATE_PAYMENT_METHOD_PIC_LINK = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }
            const { pic_link, user_id, method_type } = req.body;
            const id = req.params.id;
            if (!['bank_card_pic', 'ali_qr_code_pic', 'ali_home_page_screenshot'].includes(method_type)) {
                const typeError = { field: 'method_type', msg: '付款方式类型不正确' };
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, [typeError]);
            }

            const paymentMethod = await PaymentMethod.findOne({
                where: { id: id, user_id: user_id },
                attributes: ['id']
            });
            if (!paymentMethod) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }

            await paymentMethod.update({ [method_type]: pic_link });

            // Log
            await this.adminLogger(req, 'PaymentMethod', 'update');
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '更新成功', {});
        } catch (error) {
            errLogger(`[PaymentMethod][UPDATE_PAYMENT_METHOD_PIC_LINK]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    UPDATE_BANK_STATUS = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const bank = await PaymentMethod.findByPk(req.params.id, { attributes: ['id'] });
            if (!bank) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }

            const { status, remark } = req.body;
            await bank.update({ bank_status: status, bank_remark: remark });

            // Log
            await this.adminLogger(req, 'PaymentMethod', 'update');

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '更新成功', {});
        } catch (error) {
            errLogger(`[PaymentMethod][UPDATE_BANK_STATUS]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    UPDATE_ALI_STATUS = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const bank = await PaymentMethod.findByPk(req.params.id, { attributes: ['id'] });
            if (!bank) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }

            const { status, remark } = req.body;
            await bank.update({ alipay_status: status, ali_remark: remark });

            // Log
            await this.adminLogger(req, 'PaymentMethod', 'update');

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '更新成功', {});
        } catch (error) {
            errLogger(`[PaymentMethod][UPDATE_ALI_STATUS]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    UPDATE_WIN_WHITELIST = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const { win_per_day } = req.body;
            const user = await User.findOne({
                where: { id: req.params.id, type: 2 },
                attributes: ['id']
            });
            if (!user) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }
            await user.update({ win_per_day: win_per_day });

            // Log
            await this.adminLogger(req, 'User', 'update');
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '更新成功', {});
        } catch (error) {
            errLogger(`[User][UPDATE_WIN_WHITELIST]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    CHANGE_PASSWORD = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const { login_password, password } = req.body;

            const userId = req.params.id;
            const user = await User.findByPk(userId, { attributes: ['id', 'password'] });
            if (!user) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }

            const authId = req.user_id;
            if (authId !== 1 && userId == 1) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '无法修改超级管理员密码', {});
            }

            const auth = await User.findByPk(authId, { attributes: ['id', 'password', 'type'] });
            // const encLoginPassword = encrypt(PASS_PREFIX + login_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            // if (encLoginPassword !== auth.password) {
            //     const passwordError = { field: 'login_password', msg: '登录密码不正确' };
            //     return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, [passwordError]);
            // }

            const encNewPassword = encrypt(PASS_PREFIX + password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            await user.update({ password: encNewPassword });

            // make user logout by deleting token in Redis
            await this.redisHelper.deleteKey(user.type == 1 ? `admin_token_${user.id}` : `user_token_${user.id}`);

            // Log
            await this.adminLogger(req, 'User', 'update');

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '修改密码成功', {});
        } catch (error) {
            errLogger(`[User][CHANGE_PASSWORD]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    CHANGE_PAYMENT_PASSWORD = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const { payment_password } = req.body;
            const userId = req.params.id;
            const user = await User.findByPk(userId, { attributes: ['id'] });
            if (!user) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }

            const encNewPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            await user.update({ payment_password: encNewPaymentPassword });

            // Log
            await this.adminLogger(req, 'User', 'update');
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '修改支付密码成功', {});
        } catch (error) {
            errLogger(`[User][CHANGE_PAYMENT_PASSWORD]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    UPDATE_AGREEMENT_STATUS = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const user = await User.findByPk(req.params.id, { attributes: ['id', 'relation', 'agreement_status', 'masonic_fund'] });
            if (!user) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }
            if (user.agreement_status == 'APPROVED') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '已通过', {});
            }

            const { agreement_status } = req.body;

            const t = await db.transaction();
            try {
                let political_vetting_status = '';

                if (agreement_status === 'APPROVED') {
                    political_vetting_status = 'APPROVED';

                    // /1/2/7/10/12/13/14
                    const arr = user.relation.split("/").filter(v => v).slice(1, -1).map(Number); // [2,7,10,12,13]
                    const relArr = arr.reverse(); // [13,12,10,7,2]

                    const rankPoints = [];
                    const parents = await User.findAll({
                        where: {
                            id: { [Op.in]: relArr }
                        },
                        attributes: ['id']
                    });

                    // Points per level
                    const levelAmounts = [90, 45, 9]; // First three levels
                    const defaultAmount = 4.5;       // Remaining levels

                    for (let i = 0; i < relArr.length; i++) {
                        const parentId = relArr[i];
                        const amount = levelAmounts[i] ?? defaultAmount; // Use default if beyond defined levels

                        rankPoints.push({ type: 3, from: user.id, to: parentId, amount, relation: user.relation });

                        const parent = parents.find(p => p.id == parentId);
                        if (parent) {
                            await parent.increment({ rank_point: amount }, { transaction: t });
                        }
                    }

                    // Bulk create all rank points at once
                    if (rankPoints.length > 0) {
                        await UserRankPoint.bulkCreate(rankPoints, { transaction: t });
                    }

                    // Give 20g of gold coupon
                    const now = new Date();
                    const validUntil = new Date(now);
                    validUntil.setMonth(validUntil.getMonth() + 3);
                    await RewardRecord.create({
                        user_id: user.id,
                        relation: user.relation,
                        reward_id: 7, // 上合战略储备黄金券
                        amount: 20,
                        is_used: 0,
                        validedAt: validUntil,
                        from_where: `通过协议 获得上合战略储备黄金券`
                    }, { transaction: t });
                }

                let obj = { agreement_status: agreement_status }
                if (political_vetting_status) {
                    obj.political_vetting_status = political_vetting_status;
                }
                await user.update(obj, { transaction: t });
                
                await t.commit();
                
            } catch (error) {
                errLogger(`[UPDATE_AGREEMENT_STATUS]: ${error.stack}`);
                console.log(error);
                await t.rollback();
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '操作失败', {});
            }

            // Log
            await this.adminLogger(req, 'User', 'update');

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '更新成功', {});
        } catch (error) {
            errLogger(`[User][UPDATE_AGREEMENT_STATUS]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    UPDATE_POLITICAL_VETTING_STATUS = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const user = await User.findByPk(req.params.id, { attributes: ['id', 'political_vetting_status'] });
            if (!user) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }
            if (user.political_vetting_status == 'APPROVED') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '已通过', {});
            }

            await user.update({ political_vetting_status: req.body.political_vetting_status });

            // Log
            await this.adminLogger(req, 'User', 'update');

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '更新成功', {});
        } catch (error) {
            errLogger(`[User][UPDATE_POLITICAL_VETTING_STATUS]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    SET_TO_INTERNAL_ACCOUNT = async (req, res) => {
        try {
            const user = await User.findByPk(req.params.id, { attributes: ['id', 'is_internal_account', 'relation'] });
            if (!user) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到账号', {});
            }
            if (user.is_internal_account == 1) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '已设置为内部员工', {});
            }

            const t = await db.transaction();
            try {
                await user.update({ is_internal_account: 1 }, { transaction: t });
                await User.update({ top_account_id: user.id }, {
                    where: {
                        relation: { [Op.like]: `${user.relation}/%` },
                        top_account_id: null
                    },
                    transaction: t
                });
                await t.commit();
            } catch (error) {
                console.log(error);
                errLogger(`[User][SET_TO_INTERNAL_ACCOUNT]: ${error.stack}`);
                await t.rollback();
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, this.ResCode.DB_ERROR.msg, {});
            }

            // Log
            await this.adminLogger(req, 'User', 'set_internal_account');

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '设置为内部员工成功', {});
        } catch (error) {
            errLogger(`[User][SET_TO_INTERNAL_ACCOUNT]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    CHILD_SUMMARY = async (req, res) => {
        try {
            const phone = req.query.phone || '';
            const startTime = req.query.startTime;
            const endTime = req.query.endTime;

            const user = await User.findOne({ where: { phone_number: phone }, attributes: ['id', 'relation'] });
            if (!user) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }

            let condition = {}
            if (user.id != 1) {
                condition.relation = { [Op.like]: `${user.relation}/%` }
            }

            if (startTime && endTime) {
                condition.createdAt = {
                    [Op.between]: [startTime, endTime]
                }
            }

            const registerCount = await User.count({ 
                where: {
                    id : { [Op.ne]: user.id },
                    ...condition
                } 
            });

            const kycCount = await UserKYC.count({ 
                where: { 
                    status: 'APPROVED', 
                    user_id : { [Op.ne]: user.id },
                    ... condition
                } 
            });

            let loginCount = 0;
            if (startTime && endTime) {
                const loginGroup = await UserLog.count({
                    where: {
                        user_id : { [Op.ne]: user.id },
                        ...condition
                    },
                    attributes: [
                        [fn('DATE', col('createdAt')), 'login_date'],
                        [fn('COUNT', fn('DISTINCT', col('user_id'))), 'login_count']
                    ],
                    group: [fn('DATE', col('createdAt'))]
                });
                for (const item of loginGroup) {
                    loginCount += Number(item.login_count);
                }
            } else {
                loginCount = await UserLog.count({ 
                    where: { 
                        user_id : { [Op.ne]: user.id },
                        ... condition
                    },
                    distinct: true,
                    col: 'user_id'
                });
            }

            let signCount = 0;
            if (startTime && endTime) {
                const signGroup = await RewardRecord.count({
                    where: {
                        user_id : { [Op.ne]: user.id },
                        ...condition
                    },
                    attributes: [
                        [fn('DATE', col('createdAt')), 'sign_date'],
                        [fn('COUNT', fn('DISTINCT', col('user_id'))), 'sign_count']
                    ],
                    group: [fn('DATE', col('createdAt'))]
                });
                for (const item of signGroup) {
                    signCount += Number(item.sign_count);
                }
            } else {
                signCount = await RewardRecord.count({ 
                    where: { 
                        user_id : { [Op.ne]: user.id },
                        ... condition
                    },
                    distinct: true,
                    col: 'user_id'
                });
            }

            let activeCount = loginCount;
            if (startTime && endTime) {
                activeCount = await User.count({
                    where: {
                        isActive: 1,
                        relation: { [Op.like]: `${user.relation}/%` },
                    }
                });
            }

            const total_personal_deposit = await Deposit.sum('amount', {
                where: { 
                    user_id: user.id, status: 1,
                    ... condition
                }
            }) || 0;

            const total_persional_withdraw = await Withdraw.sum('amount', {
                where: { 
                    user_id: user.id, status: 1,
                    ... condition
                }
            }) || 0;

            const total_team_deposit = await Deposit.sum('amount', {
                where: {
                    status: 1,
                    ... condition
                }
            }) || 0;

            const total_team_withdraw = await Withdraw.sum('amount', {
                where: {
                    status: 1,
                    ... condition
                }
            }) || 0;

            const total_deposit_child_count = await Deposit.count({
                where: {
                    status: 1,
                    ... condition
                },
                distinct: true,
                col: 'user_id'
            });

            const total_withdraw_child_count = await Withdraw.count({
                where: {
                    status: 1,
                    ... condition
                },
                distinct: true,
                col: 'user_id'
            });

            const data = {
                total_register: parseInt(registerCount || 0),
                total_verified_kyc: parseInt(kycCount || 0),
                total_logged_in: parseInt(loginCount || 0),
                total_actived: parseInt(activeCount || 0),
                total_sign: parseInt(signCount || 0),
                total_personal_deposit: parseFloat(total_personal_deposit),
                total_persional_withdraw: parseFloat(total_persional_withdraw),
                total_team_deposit: parseFloat(total_team_deposit),
                total_team_withdraw: parseFloat(total_team_withdraw),
                total_deposit_child_count: parseInt(total_deposit_child_count || 0),
                total_withdraw_child_count: parseInt(total_withdraw_child_count || 0)
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);

        } catch (error) {
            errLogger(`[User][CHILD_SUMMARY]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    SUPERIOR_INTERNAL_ACCOUNT = async (req, res) => {
        try {
            const userId = req.params.id;

            const user = await User.findByPk(userId, { attributes: ['id', 'relation', 'parent_id'] });
            const relArr  = user.relation.split('/').filter(id => id);
            const superiorIds = (relArr.slice(0, -1)).reverse();

            let recent_internal_superior = null;
            for (const id of superiorIds) {
                const superior = await User.findOne({
                    where: { id, is_internal_account: 1 },
                    attributes: ['id', 'name', 'phone_number', 'invite_code']
                });

                if (superior) {
                    recent_internal_superior = superior;
                    break;
                }
            }

            const parent_superior = await User.findByPk(user.parent_id || 0, {
                attributes: ['id', 'name', 'phone_number', 'invite_code']
            });

            const data = {
                recent_internal_superior,
                parent_superior
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[User][SUPERIOR_INTERNAL_ACCOUNT]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ALLOWANCE_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const phone = req.query.phone || '';
            const startTime = req.query.startTime;
            const endTime = req.query.endTime;
            const userId = req.user_id;

            let userCondition = {};
            if (phone) {
                userCondition.phone_number = phone;
            }

            let condition = {};
            if (userId != 1) {
                const me = await User.findByPk(userId, { attributes: ['id', 'relation'] });
                condition.relation = { [Op.like]: `${me.relation}/%` }
            }
            if (startTime && endTime) {
                condition.createdAt = {
                    [Op.between]: [startTime, endTime]
                }
            }

            const { rows, count } = await Allowance.findAndCountAll({
                include: [
                    {
                        model: User,
                        as: 'user',
                        attributes: ['id', 'name'],
                        where: userCondition
                    },
                    {
                        model: Rank,
                        as: 'rank',
                        attributes: ['id', 'name'],
                    }
                ],
                where: condition,
                attributes: ['id', 'amount', 'freeze_amount', 'allowance_rate', 'is_released', 'createdAt', 'updatedAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset
            });

            const data = {
                allowances: rows,
                meta: {
                    page: page,
                    perPage: perPage,
                    totalPage: count > 0 ? Math.ceil(count / perPage) : count,
                    total: count
                }
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            console.log(error)
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    CHILD_REGISTER_LIST = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const phone = req.query.phone || '13914725802';
            const level = parseInt(req.query.level || 0); // 0 means all levels
            const isKycVerified = req.query.isKycVerified; // '1' => verified, '0' => unverified, others => all
            const isBoughtGoldPackage = req.query.isBoughtGoldPackage; // 1 => 588 gold package, 2 => 1288 gold package
            const agreementStatus = req.query.agreementStatus;
            const haveReward6 = req.query.haveReward6; // 0 | 1
            const withdraw_active = req.query.isWithdrawActive;

            const user = await User.findOne({ where: { phone_number: phone }, attributes: ['id', 'relation'] });
            if (!user) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }

            const levelMap = {};
            if (level > 0) {
                const level1Ids = await User.findAll({ where: { parent_id: user.id }, attributes: ['id'] });
                const level1IdArr = level1Ids.map(u => {
                    levelMap[u.id] = 1;
                    return u.id;
                });
                // console.log('Level 1', level1IdArr);
                if (level > 1) {
                    const level2Ids = await User.findAll({ where: { parent_id: { [Op.in]: level1IdArr } }, attributes: ['id'] });
                    const level2IdArr = level2Ids.map(u => {
                        levelMap[u.id] = 2;
                        return u.id;
                    });
                    // console.log('Level 2', level2IdArr);
                    if (level > 2) {
                        const level3Ids = await User.findAll({ where: { parent_id: { [Op.in]: level2IdArr } }, attributes: ['id'] });
                        const level3IdArr = level3Ids.map(u => {
                            levelMap[u.id] = 3;
                            return u.id;
                        });
                        // console.log('Level 3', level3IdArr);
                    }
                }   
            }

            const condition = {
                relation: {
                    [Op.like]: `${user.relation}/%`
                }
            }
            if (Object.keys(levelMap).length > 0) {
                condition.id = { [Op.in]: Object.keys(levelMap) };
            }

            const includes = [
                {
                    model: User,
                    as: 'parent',
                    attributes: ['id', 'name']
                }
            ];
            if (isKycVerified && isKycVerified >= 0) {
                includes.push({
                    model: UserKYC,
                    as: 'kyc',
                    attributes: [],
                    where: { status: Number(isKycVerified) === 1 ? 'APPROVED' : 'PENDING' }
                });
            }
            if (isBoughtGoldPackage && isBoughtGoldPackage > 0) {
                includes.push({
                    model: GoldPackageHistory,
                    as: 'gold_package_histories',
                    attributes: [],
                    where: { package_id: Number(isBoughtGoldPackage) }
                });
            }
            if (agreementStatus) {
                condition.agreement_status = agreementStatus;
            }
            if (haveReward6 && haveReward6 >= 0) {
                condition.have_reward_6 = Number(haveReward6);
            }
            if (withdraw_active && withdraw_active >= 0) {
                condition.is_withdraw_active_code_used = 1;
            }

            const { rows, count} = await User.findAndCountAll({
                include: includes,
                where: condition,
                // attributes: [
                //     'id', 'type', 'name', 'serial_number', 'phone_number', 'invite_code', 'reserve_fund', 'balance',
                //     'referral_bonus', 'masonic_fund', 'rank_allowance', 'freeze_allowance', 'earn', 'gold', 'gold_interest', 'address',
                //     'address_status', 'agreement_status', 'rank_point', 'level_up_pay', 'win_per_day', 'status', 'political_vetting_status', 
                //     'is_internal_account','profile_picture', 'isActive', 'activedAt', 'createdAt'
                // ],
                // attributes: ['id', 'name', 'phone_number', 'invite_code', 'createdAt'],
                attributes: [
                    'id', 'name', 'phone_number', 'invite_code', 'createdAt', 'agreement_status', 'have_reward_6', 'reward_6_from_where', 'is_withdraw_active_code_used',
                    [
                        literal(`(
                            SELECT COALESCE(SUM(d.amount), 0)
                            FROM deposits d
                            WHERE d.user_id = User.id AND d.status = 1
                        )`),
                        "total_deposit",
                    ],
                    [
                        literal(`(
                            SELECT COALESCE(SUM(w.amount), 0)
                            FROM withdraws w
                            WHERE w.user_id = User.id AND w.status = 1
                        )`),
                        "total_withdraw",
                    ],
                    [
                        literal(`(
                            SELECT CAST(
                                JSON_OBJECT(
                                    'package_588', SUM(CASE WHEN g.package_id = 1 THEN 1 ELSE 0 END),
                                    'package_1288', SUM(CASE WHEN g.package_id = 2 THEN 1 ELSE 0 END)
                                ) AS CHAR
                            )
                            FROM gold_package_history g
                            WHERE g.user_id = User.id
                        )`),
                        "gold_packages",
                    ]
                ],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset
            });

            const result = rows.map(u => {
                const user = u.toJSON();
                user.total_deposit = Number(user.total_deposit || 0);
                user.total_withdraw = Number(user.total_withdraw || 0);
                user.gold_packages = JSON.parse(user.gold_packages || '{}');

                return {
                    ... user,
                    level: levelMap[user.id] || null
                }
            });

            const data = {
                users: result,
                meta: { 
                    page: page,
                    perPage: perPage,
                    totalPage: count > 0 ? Math.ceil(count / perPage) : count,
                    total: count
                }
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);

        } catch (error) {
            errLogger(`[User][CHILD_REGISTER_LIST]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    EXPORT_CHILD_REGISTER_LIST = async (req, res) => {
        try {
            const phone = req.query.phone || '';
            const level = parseInt(req.query.level || 0); // 0 means all levels
            const isKycVerified = req.query.isKycVerified; // '1' => verified, '0' => unverified, others => all

            const user = await User.findOne({ where: { phone_number: phone }, attributes: ['id', 'relation'] });
            if (!user) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }

            const levelMap = {};
            if (level > 0) {
                const level1Ids = await User.findAll({ where: { parent_id: user.id }, attributes: ['id'] });
                const level1IdArr = level1Ids.map(u => {
                    levelMap[u.id] = 1;
                    return u.id;
                });
                // console.log('Level 1', level1IdArr);
                if (level > 1) {
                    const level2Ids = await User.findAll({ where: { parent_id: { [Op.in]: level1IdArr } }, attributes: ['id'] });
                    const level2IdArr = level2Ids.map(u => {
                        levelMap[u.id] = 2;
                        return u.id;
                    });
                    // console.log('Level 2', level2IdArr);
                    if (level > 2) {
                        const level3Ids = await User.findAll({ where: { parent_id: { [Op.in]: level2IdArr } }, attributes: ['id'] });
                        const level3IdArr = level3Ids.map(u => {
                            levelMap[u.id] = 3;
                            return u.id;
                        });
                        // console.log('Level 3', level3IdArr);
                    }
                }   
            }

            const condition = {
                relation: {
                    [Op.like]: `${user.relation}/%`
                },
            }
            if (Object.keys(levelMap).length > 0) {
                condition.id = { [Op.in]: Object.keys(levelMap) };
            }
            const includes = [
                {
                    model: User,
                    as: 'parent',
                    attributes: ['id', 'name']
                }
            ]
            if (isKycVerified && isKycVerified >= 0) {
                includes.push({
                    model: UserKYC,
                    as: 'kyc',
                    attributes: [],
                    where: { status: Number(isKycVerified) === 1 ? 'APPROVED' : 'PENDING' }
                });
            }
            const users = await User.findAll({
                include: includes,
                where: condition,
                attributes: ['id', 'name', 'phone_number', 'invite_code', 'is_withdraw_active_code_used', 'createdAt'],
                order: [['id', 'ASC']],
            });

            const result = users.map(u => {
                return {
                    ... u.toJSON(),
                    level: levelMap[u.id] || null
                }
            });

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '导出成功', result);
        } catch (error) {
            errLogger(`[User][EXPORT_CHILD_REGISTER_LIST]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    UPDATE_WALLET = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const { walletType, addOrSubstract, amount, isAddedDepositRecord, description } = req.body;
            // addOrSubstract => 1 (add) | 2 (substract)
            
            const user = await User.findByPk(req.params.id, { attributes: ['id', 'relation', 'reserve_fund', 'balance', 'referral_bonus', 'total_assets'] });

            const updateAmount = addOrSubstract == 1 ? parseFloat(amount) : -parseFloat(amount);
            let updateObj = {};
            let walletAmount = 0;
            let desc = description;
            if (walletType == 1) {
                // 储备金

                updateObj.reserve_fund = updateAmount;
                walletAmount = user.reserve_fund;

                await CashFlow.create({
                    relation: user.relation,
                    user_id: user.id,
                    wallet_type: 1,
                    model: 'User',
                    type: isAddedDepositRecord ? '人工充值' : '调整储备金',
                    amount: amount,
                    before_amount: user.reserve_fund,
                    after_amount: addOrSubstract == 1 ? Number(user.reserve_fund) + Number(amount) : Number(user.reserve_fund) - Number(amount),
                    flow_status: addOrSubstract == 1 ? 'IN' : 'OUT',
                    description: desc || (addOrSubstract == 1 ? '系统增加储备金' : '系统扣除储备金')
                });

                if (addOrSubstract == 1 && isAddedDepositRecord) {
                    const orderNo = await this.commonHelper.generateDepositOrderNo();
                    await Deposit.create({
                        order_no: orderNo,
                        type: 6, // 人工充值
                        user_id: user.id,
                        relation: user.relation,
                        amount: amount,
                        before_amount: Number(user.reserve_fund),
                        after_amount: Number(parseFloat(user.reserve_fund) + parseFloat(amount)),
                        status: 1
                    });
                }

            } else if (walletType == 2) {
                // 余额
                updateObj.balance = updateAmount;
                walletAmount = user.balance;

                await CashFlow.create({
                    relation: user.relation,
                    user_id: user.id,
                    wallet_type: 2,
                    model: 'User',
                    type: '调整余额',
                    amount: amount,
                    before_amount: user.balance,
                    after_amount: addOrSubstract == 1 ? Number(user.balance) + Number(updateAmount) : Number(user.balance) - Number(amount),
                    flow_status: addOrSubstract == 1 ? 'IN' : 'OUT',
                    description: desc || (addOrSubstract == 1 ? '系统增加余额' : '系统扣除余额')
                });

            } else if (walletType == 3) {
                // 推荐金
                updateObj.referral_bonus = updateAmount;
                walletAmount = user.referral_bonus;
            } else if (walletType == 4) {
                // 资产宝
                updateObj.total_assets = updateAmount;
                walletAmount = user.total_assets;

                await CashFlow.create({
                    user_id: user.id,
                    relation: user.relation,
                    wallet_type: 3, // 资产宝
                    model: 'User',
                    type: '赠送资产宝资产',
                    amount: amount,
                    before_amount: Number(user.total_assets),
                    after_amount: addOrSubstract == 1 ? Number(user.total_assets) + Number(updateAmount) : Number(user.total_assets) - Number(amount),
                    description: desc || (addOrSubstract == 1 ? '系统赠送资产宝资产' : '系统扣除资产宝资产'),
                    flow_status: addOrSubstract == 1 ? 'IN' : 'OUT'
                });

                await this.redisHelper.deleteKey(`ASSET_SUMMARY_${user.id}`);
            } else if (walletType == 5) {
                // 分发释放资产
                updateObj.distributed_assets = updateAmount;
                walletAmount = user.distributed_assets;

                await CashFlow.create({
                    user_id: user.id,
                    relation: user.relation,
                    wallet_type: 4, // 资产宝
                    model: 'User',
                    type: '赠送分发释放资产',
                    amount: updateAmount,
                    before_amount: Number(user.distributed_assets),
                    after_amount: addOrSubstract == 1 ? Number(user.distributed_assets) + Number(updateAmount) : Number(user.distributed_assets) - Number(amount),
                    description: desc || (addOrSubstract == 1 ? '系统赠送分发释放资产' : '系统扣除分发释放资产'),
                    flow_status: addOrSubstract == 1 ? 'IN' : 'OUT'
                });
            }

            if (addOrSubstract == 2 && parseFloat(amount) > parseFloat(walletAmount)) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '金额不足', {});
            }
            await user.increment(updateObj);

            // Log
            req.body.user_id = req.params.id;
            await this.adminLogger(req, 'User', 'update_wallet');

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '操作成功', {});
        } catch (error) {
            errLogger(`[User][UPDATE_WALLET]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    UPDATE_CONTACT_INFO = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }
            const { contact_info } = req.body;
            
            await User.update({ contact_info: contact_info }, {
                where: { id: req.params.id }
            });

            // Log
            await this.adminLogger(req, 'User', 'update');

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '更新成功', {});
        } catch (error) {
            errLogger(`[User][UPDATE_CONTACT_INFO]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    SETUP_2FA = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }
            const { email } = req.body;
            const userId = req.user_id;
            const user = await User.findByPk(userId, { attributes: ['id'] });
            // Must be admin type
            if (!user) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到用户信息', {});
            }

            const secret = speakeasy.generateSecret({
                length: 20,
                name: `SH: ${email}`
            });
            await user.update({ google_2fa_secret: secret.base32 });
            const qrCode = await QRCode.toDataURL(secret.otpauth_url);

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '设置成功', { qrCode, secret: secret.base32 });
        } catch (error) {
            errLogger(`[User][SETUP_2FA]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    VERIFY_2FA = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }
            const { token } = req.body;
            const userId = req.user_id;
            const user = await User.findByPk(userId, { attributes: ['id', 'google_2fa_secret'] });
            if (!user) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到用户信息', {});
            }
            const verified = speakeasy.totp.verify({
                secret: user.google_2fa_secret,
                encoding: 'base32',
                token: token,
                window: 1
            });
            if (!verified) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '验证码不正确', {});
            }
            await user.update({ google_2fa_enabled: 1 });
            
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '验证成功', {});
        } catch (error) {
            errLogger(`[User][VERIFY_2FA]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    DISABLE_2FA = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }
            const { token } = req.body;
            const userId = req.user_id;

            const user = await User.findByPk(userId, { attributes: ['id', 'google_2fa_secret'] });
            if (!user) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到用户信息', {});
            }

            const verified = speakeasy.totp.verify({
                secret: user.google_2fa_secret,
                encoding: 'base32',
                token: token,
                window: 1
            });
            if (!verified) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '验证码不正确', {});
            }

            await user.update({ google_2fa_enabled: 0, google_2fa_secret: null });
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '关闭成功', {});
        } catch (error) {
            errLogger(`[User][DISABLE_2FA]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    FIND_USER = async (req, res) => {
        try {
            const phone = req.query.phone || '';
            const user = await User.findOne({
                where: { phone_number: phone },
                attributes: ['id', 'name']
            });
            if (!user) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到用户', {});
            }
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', user);
        } catch (error) {
            errLogger(`[User][FIND_USER]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    UPLOAD_KYC = async (req, res) => {
        try {
            const type = req.params.type;
            if (!['front', 'back', 'hold'].includes(type)) {
                const recaptchaError = { field: 'type', msg: '类型不正确' };
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, [recaptchaError]);
            }
            const userId = req.params.id;
            req.uploadDir = `./uploads/kyc/${userId}`;

            const userKYC = await UserKYC.findOne({
                where: { user_id: userId },
                attributes: ['id', 'status']
            })
            if (userKYC) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证信息已存在', {});
            }

            const upload = require('../../middlewares/UploadImage');
            upload(req, res, async (err) => {
                if (err instanceof multer.MulterError) {
                    if (err.code == 'LIMIT_FILE_SIZE') {
                        return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '文件过大', { allow_size: '20MB' });
                    }
                    if (err.code == 'ENOENT') {
                        return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, 'ENOENT', {});
                    }
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, err.message, {});
                } else if (err) {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '上传失败', {});
                }

                if (req.file == null) {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请选图片', {});
                }

                // Upload to AliOSS
                const dir = `uploads/kyc/${userId}/`;
                const fileName = req.file.filename;
                const localFile = path.resolve(__dirname, `../../../uploads/kyc/${userId}/${fileName}`);
                const { success } = await this.OSS.PUT(dir, fileName, localFile);
                if (success) {
                    return MyResponse(res, this.ResCode.SUCCESS.code, true, '上传成功', { url: `/uploads/kyc/${userId}/${fileName}` });
                } else {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '上传失败', {});
                }
            })
        } catch (error) {
            errLogger(`[UPLOAD_KYC]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ADD_KYC = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const userId = req.params.id;
            const { nrc_name, nrc_number, nrc_front_pic, nrc_back_pic, nrc_hold_pic } = req.body;

            const kycExist = await UserKYC.findOne({ 
                where: { user_id: userId }, 
                attributes: ['id'] 
            });

            if (kycExist) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '该身份证号码已存在', {});
            }

            // const dob = this.commonHelper.getDOB(nrc_number);
            const t = await db.transaction();
            try {

                const user = await User.findByPk(userId, {
                    include: {
                        model: UserKYC,
                        as: 'kyc',
                        attributes: ['status']
                    },
                    attributes: ['id', 'relation'],
                    transaction: t,
                });
                if (user.kyc) {
                    if (user.kyc.status === 'PENDING') {
                        throw new Error('实名认证审核中');
                    }
                    if (user.kyc.status === 'APPROVED') {
                        throw new Error('实名认证已通过');
                    }
                }

                const obj = {
                    user_id: userId,
                    relation: user.relation,
                    nrc_name: nrc_name,
                    nrc_number: nrc_number,
                    // dob: dob,
                    nrc_front_pic: nrc_front_pic,
                    nrc_back_pic: nrc_back_pic,
                    nrc_hold_pic: nrc_hold_pic,
                    status: 'APPROVED'
                };

                let kyc = await UserKYC.findOne({ where: { user_id: userId }, attributes: ['id'], transaction: t });
                if (!kyc) {
                    kyc = await UserKYC.create(obj, { transaction: t })
                } else {
                    await kyc.update(obj, { transaction: t });
                }

                await user.update({ name: nrc_name }, { transaction: t });

                // Referral bonus settings [推荐金]
                let lv1_bonus = await this.redisHelper.get_referral_bonus_lv(1); // 10
                let lv2_bonus = await this.redisHelper.get_referral_bonus_lv(2); // 5
                let lv3_bonus = await this.redisHelper.get_referral_bonus_lv(3); // 1
                const bonusArr = [lv1_bonus, lv2_bonus, lv3_bonus];
                commonLogger(`[ADD_KYC] Referral Bonus Settings: LV1=${lv1_bonus}, LV2=${lv2_bonus}, LV3=${lv3_bonus}`);

                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3); // remove first & last empty string (limit to 3 levels)
                const bonuses = [];
                commonLogger(`[ADD_KYC] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type'],
                    transaction: t,
                });

                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = Number(bonusArr[index]);
                    if (bonus <= 0) {
                        continue;
                    }
                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[ADD_KYC] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);
                    await upLevelUser.increment({ referral_bonus: bonus }, { transaction: t });
                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus
                    });
                }
                if (bonuses.length > 0) {
                    await UserBonus.bulkCreate(bonuses, { transaction: t });
                }

                // Give Rank Points to all uplines based on relation path
                // /1/2/7/10/12/13/14
                const rankPointRelationArr = user.relation ? user.relation.split("/").filter(v => v).slice(1, -1).map(Number) : [];
                const rankPointRelArr = rankPointRelationArr.reverse(); // [13,12,10,7,2]

                if (rankPointRelArr.length > 0) {
                    const rankPoints = [];
                    const levelAmounts = [10, 5, 1]; // First three levels
                    const defaultAmount = 0.5;       // Remaining levels
                    
                    const parents = await User.findAll({
                        where: {
                            id: { [Op.in]: rankPointRelArr },
                            type: 2 // only User type can get rank points
                        },
                        attributes: ['id', 'relation']
                    });
                    
                    for (let i = 0; i < rankPointRelArr.length; i++) {
                        const parentId = rankPointRelArr[i];
                        const amount = levelAmounts[i] ?? defaultAmount; // Use default if beyond defined levels
                        const parent = parents.find(p => p.id == parentId);

                        if (parent) {
                            rankPoints.push({ type: 1, from: userId, to: parentId, amount, relation: parent.relation });
                            await parent.increment({ rank_point: amount }, { transaction: t });
                        }
                    }

                    // Bulk create all rank points at once
                    if (rankPoints.length > 0) {
                        await UserRankPoint.bulkCreate(rankPoints, { transaction: t });
                    }
                }

                await t.commit();
            } catch (error) {
                errLogger(`[ADD_KYC]: ${error.stack}`);
                await t.rollback();
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, error.message || this.ResCode.BAD_REQUEST.msg, {});
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '绑定实名认证成功', {});
        } catch (error) {
            errLogger(`[User][ADD_KYC]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ASSIGN_ROLES_TO_USER = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const { roleIds } = req.body;
            const userId = req.params.id;
            const user = await User.findOne({
                where: { id: userId, type: 1 },
                attributes: ['id', 'name']
            });
            if (!user) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到管理员账号', {});
            }

            const roles = await Role.findAll({
                where: { id: { [Op.in]: roleIds } },
                attributes: ['id']
            });
            if (roles.length != roleIds.length) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '角色信息有误', {});
            }

            await user.setRoles(roleIds);

            // Log
            await this.adminLogger(req, 'User', 'assign_roles');
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '设置成功', {});

        } catch (error) {
            console.log(error)
            errLogger(`[User][ASSIGN_ROLES_TO_USER]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    BUY_AUTHORIZATION_LETTER_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const phone = req.query.phone || '';
            const startTime = req.query.startTime;
            const endTime = req.query.endTime;
            const userId = req.user_id || 1;

            let condition = { reward_id: 6, from_where: '购买上合组织中国区授权书' }
            if (userId != 1) {
                const me = await User.findByPk(userId, { attributes: ['id', 'relation'] });
                condition.relation = { [Op.like]: `${me.relation}/%` }
            }
            if (startTime && endTime) {
                condition.createdAt = {
                    [Op.between]: [startTime, endTime]
                }
            }
            let userCondition = {}
            if (phone) {
                userCondition.phone_number = phone;
            }

            const { rows, count } = await RewardRecord.findAndCountAll({
                include: {
                    model: User,
                    as: 'user',
                    where: {
                        have_reward_6: 1,
                        reward_6_from_where: 2,
                        ...userCondition
                    },
                    attributes: ['id', 'name', 'phone_number']
                },
                where: condition,
                attributes: ['id', 'amount', 'createdAt'],
                order: [['createdAt', 'DESC']],
                limit: perPage,
                offset: offset,
            });

            // const { rows, count } = await User.findAndCountAll({
            //     where: condition,
            //     attributes: ['id', 'name', 'phone_number', 'createdAt'],
            //     order: [['id', 'DESC']],
            //     limit: perPage,
            //     offset: offset,
            // });
            const records = rows.map((r) => ({
                id: r.id,
                name: r.user.name,
                phone_number: r.user.phone_number,
                amount: r.amount,
                createdAt: r.createdAt
            }));

            const data = {
                history: records,
                meta: {
                    page: page,
                    perPage: perPage,
                    totalPage: count > 0 ? Math.ceil(count / perPage) : count,
                    total: count
                }
            }
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取成功', data);
        } catch (error) {
            errLogger(`[User][BUY_AUTHORIZATION_LETTER_HISTORY]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    MONEY_TRACKING = async (req, res) => {
        try {

            const user = await User.findByPk(req.params.id, { 
                attributes: ['id', 'name', 'balance', 'reserve_fund', 'masonic_fund', 'rank_point', 'agreement_status', 'have_reward_6', 'reward_6_from_where'] 
            });
            if (!user) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到用户', {});
            }

            // Red Envelope Rain Reward [红包雨奖励]
            const reward3 = await RewardRecord.findAll({
                where: { user_id: user.id, reward_id: 3 },
                attributes: ['id', 'amount', 'createdAt']
            });
            const newReward3 = reward3.map(r => {
                return {
                    id: Number(r.id),
                    amount: Number(r.amount),
                    createdAt: r.createdAt,
                    type: '红包雨奖励',
                    description: `余额 ➕ ${Number(r.amount)}`
                }
            });

            // Use 黄金券
            const reward7 = await RewardRecord.findAll({
                where: { user_id: user.id, reward_id: 7, is_used: 1 },
                attributes: ['id', 'amount', 'description', 'updatedAt']
            });
            const newReward7 = reward7.map(r => {
                return {
                    id: Number(r.id),
                    amount: Number(r.amount),
                    createdAt: r.updatedAt,
                    type: '使用黄金券',
                    description: `${Number(r.amount)} 克黄金，${r.description}`
                }
            });

            // Deposit [充值]
            const deposits = await Deposit.findAll({
                where: { user_id: user.id, status: 1 },
                attributes: ['id', 'amount', 'createdAt']
            });
            const newDeposits = deposits.map(d => {
                return {
                    id: Number(d.id),
                    amount: Number(d.amount),
                    createdAt: d.createdAt,
                    type: '充值',
                    description: `储备金 ➕ ${Number(d.amount)}`
                }
            });

            // Transfer [转账]
            const transfers = await Transfer.findAll({
                where: { user_id: user.id },
                attributes: ['id', 'from', 'to', 'amount', 'reward_id', 'createdAt']
            });
            const walletType = {
                1: '储备金',
                2: '余额',
                3: '推荐金',
                4: '共济基金',
                5: '军职津贴',
                6: '预压津贴',
                7: '余额宝',
                8: '黄金利息',
                9: '缴纳保证金',
            }
            const newTransfers = transfers.map(t => {
                return {
                    id: Number(t.id),
                    amount: Number(t.amount),
                    createdAt: t.createdAt,
                    type: `转账 ${t.reward_id === 8 ? '[推荐金提取券]' : ''}`,
                    description: `${walletType[t.from]} ▶ ${walletType[t.to]} ${Number(t.amount)}`
                }
            });

            // Buy Gold [购买黄金]
            const buyGolds = await UserGoldPrice.findAll({
                where: { user_id: user.id, type: 1 },
                attributes: ['id', 'amount', 'gold_count', 'createdAt']
            });
            const newBuyGolds = buyGolds.map(g => {
                return {
                    id: Number(g.id),
                    amount: Number(g.amount),
                    createdAt: g.createdAt,
                    type: '购买黄金',
                    description: `余额 ➖ ${Number(g.amount)}，获得 ${Number(g.gold_count)} 克黄金`
                }
            });

            // Sell Gold [出售黄金]
            const sellGolds = await UserGoldPrice.findAll({
                where: { user_id: user.id, type: 2 },
                attributes: ['id', 'amount', 'gold_count', 'createdAt']
            });
            const newSellGolds = sellGolds.map(g => {
                return {
                    id: Number(g.id),
                    amount: Number(g.amount),
                    createdAt: g.createdAt,
                    type: '出售黄金',
                    description: `余额 ➕ ${Number(g.amount)}，失去 ${Number(g.gold_count)} 克黄金`
                }
            });

            // Buy Gold Package [购买黄金礼包]
            const buyGoldPackages = await GoldPackageHistory.findAll({
                where: { user_id: user.id },
                attributes: ['id', 'price', 'createdAt']
            });
            const newBuyGoldPackages = buyGoldPackages.map(g => {
                return {
                    id: Number(g.id),
                    amount: Number(g.price),
                    createdAt: g.createdAt,
                    type: '购买黄金礼包',
                    description: `储备金 ➖ ${Number(g.price)}`
                }
            });

            // Buy Gold Package Bonus [购买黄金礼包奖励]
            const goldPackageBonuses = await GoldPackageBonuses.findAll({
                where: { user_id: user.id },
                attributes: ['id', 'amount', 'createdAt']
            });
            const newGoldPackageBonuses = goldPackageBonuses.map(g => {
                return {
                    id: Number(g.id),
                    amount: Number(g.amount),
                    createdAt: g.createdAt,
                    type: '购买黄金礼包奖励',
                    description: `余额 ➕ ${Number(g.amount)}`
                }
            });

            // Buy Masonic Package [购买共济礼包]
            const buyMasonicPackages = await MasonicPackageHistory.findAll({
                where: { user_id: user.id },
                attributes: ['id', 'price', 'createdAt']
            });
            const newBuyMasonicPackages = buyMasonicPackages.map(g => {
                return {
                    id: Number(g.id),
                    amount: Number(g.price),
                    createdAt: g.createdAt,
                    type: '购买共济礼包',
                    description: `储备金 ➖ ${Number(g.price)}`
                }
            });
            
            // Buy Masonic Package Bonus [购买共济礼包奖励]
            const masonicPackageBonuses = await MasonicPackageBonuses.findAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['phone_number'],
                },
                where: { user_id: user.id },
                attributes: ['id', 'amount', 'createdAt']
            });
            const newMasonicPackageBonuses = masonicPackageBonuses.map(g => {
                return {
                    id: Number(g.id),
                    amount: Number(g.amount),
                    createdAt: g.createdAt,
                    type: '购买共济礼包奖励',
                    description: `${g.from_user ? `来源 ${g.from_user.phone_number} ` : ' '} 余额 ➕ ${Number(g.amount)}`
                }
            });

            // 购买共济礼包收益
            const masonicPackageEarnings = await MasonicPackageEarn.findAll({
                where: { user_id: user.id },
                attributes: ['id', 'amount', 'createdAt']
            });
            const newMasonicPackageEarnings = masonicPackageEarnings.map(g => {
                return {
                    id: Number(g.id),
                    amount: Number(g.amount),
                    createdAt: g.createdAt,
                    type: '购买共济礼包收益',
                    description: `余额 ➕ ${Number(g.amount)}`
                }
            });

            // Buy Federal Package [购买联储黄金礼包]
            const buyFederalPackages = await FederalReserveGoldPackageHistory.findAll({
                where: { user_id: user.id },
                attributes: ['id', 'price', 'createdAt']
            });
            const newBuyFederalPackages = buyFederalPackages.map(g => {
                return {
                    id: Number(g.id),
                    amount: Number(g.price),
                    createdAt: g.createdAt,
                    type: '购买联储黄金礼包',
                    description: `储备金 ➖ ${Number(g.price)}`
                }
            });

            // Buy Federal Package Bonus [购买联储黄金礼包奖励]
            const federalPackageBonuses = await FederalReserveGoldPackageBonuses.findAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['phone_number'],
                },
                where: { user_id: user.id },
                attributes: ['id', 'amount', 'createdAt']
            });
            const newFederalPackageBonuses = federalPackageBonuses.map(g => {
                return {
                    id: Number(g.id),
                    amount: Number(g.amount),
                    createdAt: g.createdAt,
                    type: '购买联储黄金礼包奖励',
                    description: `${g.from_user ? `来源 ${g.from_user.phone_number} ` : ' '} 余额 ➕ ${Number(g.amount)}`
                }
            });

            // 联储黄金礼包收益
            const federalPackageEarnings = await FederalReserveGoldPackageEarn.findAll({
                where: { 
                    user_id: user.id,
                    // type: 0-储备收益, 1-个人黄金, 2-本金返还
                    type: {
                        [Op.in]: [0, 2]
                    }
                },
                attributes: ['id', 'type', 'amount', 'description', 'createdAt']
            });
            const newFederalPackageEarnings = federalPackageEarnings.map(g => {
                const typeMap = {
                    0: '储备收益',
                    2: '本金返还'
                }
                return {
                    id: Number(g.id),
                    amount: Number(g.amount),
                    createdAt: g.createdAt,
                    type: `联储黄金礼包收益 - ${typeMap[g.type]}`,
                    description: g.description ? g.description : `余额 ➕ ${Number(g.amount)}`
                }
            });

            // Buy Policy Package [购买政策礼包]
            const buyPolicyPackages = await PolicyPackageHistory.findAll({
                where: { user_id: user.id },
                attributes: ['id', 'price', 'createdAt']
            });
            const newBuyPolicyPackages = buyPolicyPackages.map(g => {
                return {
                    id: Number(g.id),
                    amount: Number(g.price),
                    createdAt: g.createdAt,
                    type: '购买政策礼包',
                    description: `储备金 ➖ ${Number(g.price)}`
                }
            });

            // Buy Policy Package Bonus [购买政策礼包奖励]
            const policyPackageBonuses = await PolicyPackageBonuses.findAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['phone_number'],
                },
                where: { user_id: user.id },
                attributes: ['id', 'amount', 'createdAt']
            });
            const newPolicyPackageBonuses = policyPackageBonuses.map(g => {
                return {
                    id: Number(g.id),
                    amount: Number(g.amount),
                    createdAt: g.createdAt,
                    type: '购买政策礼包奖励',
                    description: `${g.from_user ? `来源 ${g.from_user.phone_number} ` : ' '} 余额 ➕ ${Number(g.amount)}`
                }
            });

            // 政策礼包收益
            const policyPackageEarnings = await PolicyPackageEarn.findAll({
                where: { user_id: user.id },
                attributes: ['id', 'amount', 'createdAt']
            });
            const newPolicyPackageEarnings = policyPackageEarnings.map(g => {   
                return {
                    id: Number(g.id),
                    amount: Number(g.amount),
                    createdAt: g.createdAt,
                    type: '政策礼包收益',
                    description: `余额 ➕ ${Number(g.amount)}`
                }
            });

            // Sign Agreement [签署协议]
            // const signAgreement = [];
            // if (user.agreement_status === 'APPROVED') {
            //     const record7 = await RewardRecord.findOne({
            //         where: { user_id: user.id, reward_id: 7, amount: 20, from_where: '签署电子协议 获得上合战略储备黄金券' },
            //         attributes: ['id', 'createdAt']
            //     });
            //         if (record7) {
            //             signAgreement.push({
            //             id: record7.id,
            //             amount: 100,
            //             createdAt: record7.createdAt,
            //             type: '签署协议',
            //             description: '储备金 ➖ 100'
            //         });
            //     }
            // }
            
            // Withdrawals [提现]
            const withdrawals = await Withdraw.findAll({
                where: { user_id: user.id },
                attributes: ['id', 'amount', 'before_amount', 'after_amount', 'status', 'description', 'createdAt']
            });
            const newWithdrawals = withdrawals.map(w => {
                let status = '待处理';
                if (w.status == 1) {
                    status = '✅';
                }
                if (w.status == 2) {                    
                    status = '❌';
                }
                let description = `(${status}) 余额 ${w.status == 2 ? '➕' : '➖'} ${Number(w.amount)} ${w.description ? `(${w.description})` : ''}`;
                if (w.status == 1) {
                    description = description.concat(`，After: ${Number(w.after_amount)}`);
                }
                if (w.status == 2) {
                    description = description.concat(`，Before: ${Number(w.before_amount)}`);
                }

                return {
                    id: Number(w.id),
                    amount: Number(w.amount),
                    createdAt: w.createdAt,
                    type: '提现',
                    description: description
                }
            });

            // Customize Wallet [管理员调整钱包]
            const customizeWallet = await AdminLog.findAll({
                where: { 
                    type: 'update_wallet',
                    model: 'User',
                    // url: {
                    //     [Op.like]: `%/users/${user.id}/update-wallet`
                    // },
                    'content.user_id': user.id
                },
                attributes: ['id', 'admin_id', 'url', 'content', 'createdAt']
            });
            const newCustomizeWallet = customizeWallet.map(c => {
                const content = c.content;
                return {
                    id: Number(c.id),
                    amount: Math.abs(Number(content.amount)),
                    createdAt: c.createdAt,
                    type: `管理员 ID:${c.admin_id} 调整钱包`,
                    description: `${walletType[content.walletType]} ${content.addOrSubstract == 1 ? '➕' : '➖'} ${Math.abs(Number(content.amount))}`
                }
            });

            // Gold Package Return
            const goldPackageReturns = await GoldPackageReturn.findAll({
                where: { user_id: user.id },
                attributes: ['id', 'amount', 'package_id', 'description', 'createdAt']
            });
            const packageMap = {
                1: '和衷联储黄金初级礼包 588元',
                2: '和衷联储黄金中级礼包 1288元',
                3: '和衷联储黄金初级礼包（第二批）1000元',
                4: '和衷联储黄金中级礼包（第二批）2000元',
                5: '和衷联储黄金高级礼包（第二批）3000元',
            }
            const newGoldPackageReturns = goldPackageReturns.map(g => {
                return {
                    id: Number(g.id),
                    amount: Number(g.amount),
                    createdAt: g.createdAt,
                    type: `${packageMap[g.package_id]}`,
                    description: `[${[1,2].includes(g.package_id) ? '报销' : '收益'}] 余额 ➕ ${Number(g.amount)} `
                }
            });

            // Re-purchase package
            const repurchasePackages = await GoldPackageRepurchase.findAll({
                where: { user_id: user.id },
                attributes: ['id', 'handling_fee', 'createdAt']
            });
            const newRepurchasePackages = repurchasePackages.map(r => {
                return {
                    id: Number(r.id),
                    amount: Number(r.handling_fee),
                    createdAt: r.createdAt,
                    type: `礼包回购`,
                    description: `储备金 ➖ ${Number(r.handling_fee)}`
                }
            });

            // Balance Transfer
            const balanceTransfer = await BalanceTransfer.findAll({
                include: [
                    {
                        model: User,
                        as: 'to',
                        attributes: ['id', 'name', 'phone_number']
                    },
                    {
                        model: User,
                        as: 'from',
                        attributes: ['id', 'name', 'phone_number']
                    }
                ],
                where: {
                    [Op.or]: [
                        { from_user: user.id },
                        { to_user: user.id }
                    ]
                },
                attributes: ['id', 'wallet_type', 'amount', 'createdAt', 'from_user', 'to_user']
            });
            const newBalanceTransfer = balanceTransfer.map(b => {
                const isSender = b.from_user == user.id;
                const walletType = b.wallet_type == 1 ? '储备金' : b.wallet_type == 2 ? '余额' : '其他钱包';
                return {
                    id: Number(b.id),
                    amount: Number(b.amount),
                    createdAt: b.createdAt,
                    type: isSender ? `${walletType}转出 [转到 ${b.to.phone_number}]` : `${walletType}转入 [来源 ${b.from.phone_number}]`,
                    description: `${walletType} ${isSender ? '➖' : '➕'}  ${Number(b.amount)}`
                }
            });

            const mergedData = [
                ...newReward3, 
                ...newReward7,
                ...newDeposits, 
                ...newTransfers, 
                ...newBuyGolds, 
                ...newSellGolds,
                ...newGoldPackageBonuses,
                ...newBuyMasonicPackages,
                ...newMasonicPackageBonuses,
                ...newMasonicPackageEarnings,
                ...newBuyFederalPackages,
                ...newFederalPackageBonuses,
                ...newFederalPackageEarnings,
                ...newBuyPolicyPackages,
                ...newPolicyPackageBonuses,
                ...newPolicyPackageEarnings,
                // ...signAgreement,
                ...newWithdrawals,
                ...newCustomizeWallet,
                ...newBuyGoldPackages,
                ...newGoldPackageReturns,
                ...newRepurchasePackages,
                ...newBalanceTransfer
            ];

            // Authorization Letter [授权书]
            const letter = await RewardRecord.findOne({
                where: { user_id: user.id, reward_id: 6 },
                attributes: ['id', 'is_used', 'createdAt', 'updatedAt']
            });
            if (letter && letter.is_used) {
                mergedData.push({
                    id: Number(letter.id),
                    amount: 100,
                    createdAt: letter.updatedAt,
                    type: '使用上合组织中国区授权书',
                    description: '共济基金 ➖ 100，余额 ➕ 100'
                });
            }

            mergedData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); // Sort by createdAt descending
            const modifiedUser = {
                id: Number(user.id),
                name: user.name,    
                balance: Number(user.balance),
                reserve_fund: Number(user.reserve_fund),
                masonic_fund: Number(user.masonic_fund),
                rank_point: Number(user.rank_point),
                agreement_status: user.agreement_status === 'APPROVED' ? '签署电子协议 扣 100 储备金' : '未签署电子协议',
                authorize_letter: user.have_reward_6 && user.reward_6_from_where == 2 
                    ? '[购买] 扣 120 储备金'
                    : user.have_reward_6 == 1 && user.reward_6_from_where == 1 
                    ? '[红包雨]上合组织中国区授权书' 
                    : '-',
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取成功', { user: modifiedUser, history: mergedData });
        } catch (error) {
            errLogger(`[User][BALANCE_TRACKING]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    CASH_FLOW = async (req, res) => {
        try {
            const userId = req.params.id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const walletType = req.query.walletType; // 1-储备金, 2-余额

            const condition = { user_id: userId };
            if (walletType) {
                condition.wallet_type = walletType;
            }

            const { rows, count } = await CashFlow.findAndCountAll({
                where: condition,
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
            });

            const data = {
                history: rows,
                meta: {
                    page: page,
                    perPage: perPage,
                    totalPage: count > 0 ? Math.ceil(count / perPage) : count,
                    total: count
                }
            }
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取成功', data);
        } catch (error) {
            errLogger(`[User][CASH_FLOW]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    GOLD_COUPON_USER_COUNT = async (req, res) => {
        try {
            const reward_id = 7;

            const ranges = [
                { range: "1-10克",    where: { amount: { [Op.between]: [1, 10] } } },
                { range: "11-50克",   where: { amount: { [Op.between]: [11, 50] } } },
                { range: "51-100克",  where: { amount: { [Op.between]: [51, 100] } } },
                { range: "101-200克", where: { amount: { [Op.between]: [101, 200] } } },
                { range: "201-500克", where: { amount: { [Op.between]: [201, 500] } } },
                { range: "500克以上", where: { amount: { [Op.gt]: 500 } } },
            ];

            const data = await Promise.all(
                ranges.map(async ({ range, where }) => ({
                    range,
                    count: await RewardRecord.count({
                        where: { reward_id, ...where },
                        distinct: true,
                        col: "user_id",
                    }),
                }))
            );

            return MyResponse(res, this.ResCode.SUCCESS.code, true, "获取成功", data);
        } catch (error) {
            errLogger(`[User][GOLD_COUNT_SUMMARY]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    GENERATE_WITHDRAW_ACTIVE_CODE = async (req, res) => {
        try {
            const userId = req.params.id;
            const user = await User.findByPk(userId, { attributes: ['id', 'name', 'is_withdraw_active_code_used'] });
            if (!user) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到用户', {});
            }

            if (user.is_withdraw_active_code_used) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '提现激活码已使用，无法重新生成', {});
            }
            
            const code = this.commonHelper.randomNumber(6);

            const t = await db.transaction();
            try {

                await user.update({ withdraw_active_code: code }, { transaction: t });

                const noti = await Notification.create({
                    type: 3, // for user specific
                    title: '提现激活码',
                    content: `您好，您的激活码为${code}，在提现页面点击申请提现激活码，输入激活码并提交即可，激活码仅供当前账户使用。`,
                    status: 1
                }, { transaction: t });

                await SpecificUserNotification.create({ user_id: userId, notification_id: noti.id }, { transaction: t });

                await t.commit();

                return MyResponse(res, this.ResCode.SUCCESS.code, true, '生成成功', { code });

            } catch (error) {
                await t.rollback();
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '生成失败', {});
            }
        } catch (error) {
            errLogger(`[User][GENERATE_WITHDRAW_ACTIVE_CODE]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    GENERATE_WITHDRAW_ACTIVE_CODE_BY_EXCEL = async (req, res) => {
        try {
            req.uploadDir = `./uploads/excels`;

            const upload = require('../../middlewares/UploadExcel');
            upload(req, res, async (err) => {
                if (err instanceof multer.MulterError) {
                    if (err.code == 'LIMIT_FILE_SIZE') {
                        return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '文件过大', { allow_size: '50MB' });
                    }
                    if (err.code == 'ENOENT') {
                        return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, 'ENOENT', {});
                    }
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, err.message, {});
                } else if (err) {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '上传失败', {});
                }

                if (req.file == null) {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请选文件', {});
                }

                const filePath = req.file.path;
                const workbook = XLSX.readFile(filePath);
                const sheetName = workbook.SheetNames[0];
                const sheet = workbook.Sheets[sheetName];

                const excelData = XLSX.utils.sheet_to_json(sheet);
                const t = await db.transaction();
                try {
                    for (let i = 0; i < excelData.length; i++) {
                        const row = excelData[i];
                        const phone = row['手机号'];
                        if (!phone) {
                            continue;
                        }

                        const user = await User.findOne({
                            where: { phone_number: phone, is_withdraw_active_code_used: 0 },
                            attributes: ['id', 'is_withdraw_active_code_used'],
                            transaction: t,
                        });
                        if (!user) {
                            continue;
                        }
                        const code = this.commonHelper.randomNumber(6);
                        await user.update({ withdraw_active_code: code }, { transaction: t });

                        const noti = await Notification.create({
                            type: 3, // for user specific
                            title: '提现激活码',
                            content: `您好，您的激活码为${code}，在提现页面点击申请提现激活码，输入激活码并提交即可，激活码仅供当前账户使用。`,
                            status: 1
                        }, { transaction: t });

                        await SpecificUserNotification.create({ user_id: user.id, notification_id: noti.id }, { transaction: t });
                    }

                    await t.commit();
                } catch (error) {
                    errLogger(`[GENERATE_WITHDRAW_ACTIVE_CODE_BY_EXCEL]: ${error.stack}`);
                    await t.rollback();
                    return MyResponse(res, this.ResCode.DB_ERROR.code, true, '操作失败', {});
                }

                return MyResponse(res, this.ResCode.SUCCESS.code, true, '上传成功', {});
            });
        } catch (error) {
            errLogger(`[GENERATE_WITHDRAW_ACTIVE_CODE_BY_EXCEL]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    EXPORT_WALLET = async (req, res) => {
        try {
            const users = await User.findAll({
                where: { 
                    type: 2, 
                    is_internal_account: 0,
                    [Op.or]: [
                        { balance: { [Op.gt]: 0 } },
                        { reserve_fund: { [Op.gt]: 0 } },
                    ],
                },
                attributes: ['id', 'name', 'phone_number', 'balance', 'reserve_fund']
            });

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取成功', users);
        } catch (error) {
            errLogger(`[EXPORT_WALLET]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    IMPORT_RELEASE_BALANCE = async (req, res) => {
        try {
            req.uploadDir = `./uploads/excels`;

            const upload = require('../../middlewares/UploadExcel');
            upload(req, res, async (err) => {
                if (err instanceof multer.MulterError) {
                    if (err.code == 'LIMIT_FILE_SIZE') {
                        return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '文件过大', { allow_size: '50MB' });
                    }
                    if (err.code == 'ENOENT') {
                        return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, 'ENOENT', {});
                    }
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, err.message, {});
                } else if (err) {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '上传失败', {});
                }

                if (req.file == null) {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请选文件', {});
                }

                const filePath = req.file.path;
                const workbook = XLSX.readFile(filePath);
                const sheetName = workbook.SheetNames[0];
                const sheet = workbook.Sheets[sheetName];

                const excelData = XLSX.utils.sheet_to_json(sheet);
                // console.log(excelData);
                const t = await db.transaction();
                try {
                    for (let i = 0; i < excelData.length; i++) {
                        const row = excelData[i];
                        const phoneNumber = row['手机号'];
                        const type = row['类型']; // 类型：储备金/余额
                        const amount = row['数量'];
                        const description = row['标题'];
                        if (!phoneNumber) {
                            continue;
                        }
                        if (![1,2].includes(type)) {
                            continue;
                        }
                        if (amount === undefined || isNaN(amount) || Number(amount) <= 0) {
                            continue;
                        }

                        const user = await User.findOne({ where: { phone_number: phoneNumber }, attributes: ['id', 'relation', 'balance', 'reserve_fund'], transaction: t });
                        if (!user) {
                            continue;
                        }

                        if (type === 1) {
                            await CashFlow.create({
                                user_id: user.id,
                                relation: user.relation,
                                wallet_type: 2,
                                model: 'User',
                                type: '系统发放储备金',
                                amount: Number(amount),
                                before_amount: user.reserve_fund,
                                after_amount: Number(user.reserve_fund) + Number(amount),
                                flow_status: 'IN',
                                description: description ? description : null                        
                            }, { transaction: t });
                            await user.increment({ reserve_fund: amount }, { transaction: t });
                        } else {
                            await CashFlow.create({
                                user_id: user.id,
                                relation: user.relation,
                                wallet_type: 2,
                                model: 'User',
                                type: '系统发放余额',
                                amount: Number(amount),
                                before_amount: user.balance,
                                after_amount: Number(user.balance) + Number(amount),
                                flow_status: 'IN',
                                description: description ? description : null                        
                            }, { transaction: t });
                            await user.increment({ balance: amount }, { transaction: t });
                        }
                    }

                    await t.commit();
                } catch (error) {
                    errLogger(`[IMPORT_RELEASE_BALANCE]: ${error.stack}`);
                    await t.rollback();
                    return MyResponse(res, this.ResCode.DB_ERROR.code, true, '操作失败', {});
                }

                return MyResponse(res, this.ResCode.SUCCESS.code, true, '操作成功', {});
            }); 
        } catch (error) {
            errLogger(`[IMPORT_RELEASE_BALANCE]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    EXPORT_USER = async (req, res) => {
        try {
            const type = parseInt(req.query.type || 0);
            const phone = req.query.phone || '';
            const status = req.query.status || -1;
            const startTime = req.query.startTime;
            const endTime = req.query.endTime;
            const isInternalAccount = req.query.isInternalAccount || 0;
            const politicalVettingStatus = req.query.politicalVettingStatus;
            const inviteCode = req.query.inviteCode || '';
            const userId = req.user_id;
            const referral_bonus = req.query.referral_bonus || 0;
            const initialBuyProductStartTime = req.query.initialBuyProductStartTime;
            const initialBuyProductEndTime = req.query.initialBuyProductEndTime;

            let condition = {};
            if (userId != 1) {
                const me = await User.findByPk(userId, { attributes: ['id', 'relation'] });
                condition.relation = { [Op.like]: `${me.relation}/%` }
            }
            if (type > 0) {
                condition.type = type;
            }
            if (phone) {
                condition.phone_number = phone;
            }
            if (status >= 0) {
                condition.status = status;
            }
            if (startTime && endTime) {
                condition.createdAt = {
                    [Op.between]: [startTime, endTime]
                }
            }
            if (isInternalAccount) {
                condition.is_internal_account = isInternalAccount;
            }
            if (politicalVettingStatus) {
                condition.political_vetting_status = politicalVettingStatus;
            }
            if (inviteCode) {
                condition.invite_code = inviteCode;
            }
            if (referral_bonus) {
                condition.referral_bonus = {
                    [Op.gte]: referral_bonus
                }
            }
            if (initialBuyProductStartTime && initialBuyProductEndTime) {
                condition.initial_buy_product_date = {
                    [Op.between]: [initialBuyProductStartTime, initialBuyProductEndTime]
                }
            }

            const users = await User.findAll({
                include: [
                    {
                        model: User,
                        as: 'parent',
                        attributes: ['id', 'name', 'phone_number']
                    },
                    {
                        model: UserLog,
                        as: 'userlogs',
                        attributes: ['id', 'ip', 'createdAt'],
                        separate: true,
                        limit: 1,
                        order: [['createdAt', 'DESC']]
                    }
                ],
                where: condition,
                attributes: [
                    'id', 'name', 'phone_number', 'invite_code', 'reserve_fund', 'balance', 'password', 'payment_password', 
                    'is_internal_account', 'status', 'initial_buy_product_date', 'createdAt'
                ],
                order: [['id', 'DESC']],
            });

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', { users: users.map(user => user.toJSON()) });
        } catch (error) {
            errLogger(`[EXPORT_USER]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    UPDATE_PRIORITY_QUEUE_NUMBER = async (req, res) => {
        try {
           const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const userId = req.params.id;
            const { priority_queue_number } = req.body;
            const user = await User.findByPk(userId, { attributes: ['id', 'priority_queue_number'] });
            if (!user) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, 'User not found', {});
            }

            await user.update({ priority_queue_number: priority_queue_number });

            // log
            await this.adminLogger(req, 'User', 'update');

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '更新成功', {});
        } catch (error) {
            errLogger(`[UPDATE_PRIORITY_QUEUE_NUMBER]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    SET_CAN_TRANSFER_WALLET = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const userId = req.params.id;
            const { can_transfer_wallet } = req.body;
            const user = await User.findByPk(userId, { attributes: ['id', 'can_transfer_wallet'] });
            if (!user) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, 'User not found', {});
            }

            await user.update({ can_transfer_wallet: can_transfer_wallet });

            // log
            await this.adminLogger(req, 'User', 'update');

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '更新成功', {});
        } catch (error) {
            errLogger(`[SET_CAN_TRANSFER_WALLET]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }
}

module.exports = Controller;