const MyResponse = require('../../helpers/MyResponse');
const CommonHelper = require('../../helpers/CommonHelper');
const RedisHelper = require('../../helpers/RedisHelper');
const { Op } = require('sequelize');
let { validationResult } = require('express-validator');
const { AccountSecurityVerificationHistory, AccountSecurityVerificationPaidHistory, User, db, CashFlow, AccountSecurityVerificationCouponHistory } = require('../../models');
    
class Controller {
    constructor(app) {
        this.commonHelper = new CommonHelper();
        this.ResCode = this.commonHelper.ResCode;
        this.getOffset = this.commonHelper.getOffset;
        this.adminLogger = this.commonHelper.adminLogger;
        this.redisHelper = new RedisHelper(app);
    }

    INDEX = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const verify_status = req.query.verify_status;
            const userId = req.user_id;
            const phone = req.query.phone;
            const startTime = req.query.startTime;
            const endTime = req.query.endTime;

            let condition = {}
            if (userId != 1) {
                const me = await User.findByPk(userId, { attributes: ['id', 'relation'] });
                condition.relation = { [Op.like]: `${me.relation}/%` }
            }

            let userCondition = {}
            if (phone) {
                userCondition.phone_number = phone;
            }

            if (verify_status >= 0) {
                condition.verify_status = verify_status;
            }

            if (startTime && endTime) {
                condition.createdAt = { [Op.between]: [startTime, endTime] };
            }

            const { rows, count } = await AccountSecurityVerificationHistory.findAndCountAll({
                include: [
                    {
                        model: User,
                        as: 'user',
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
                history: rows,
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

    PAID_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;
            const phone = req.query.phone;
            const startTime = req.query.startTime;
            const endTime = req.query.endTime;

            let condition = {}
            if (userId != 1) {
                const me = await User.findByPk(userId, { attributes: ['id', 'relation'] });
                condition.relation = { [Op.like]: `${me.relation}/%` }
            }

            let userCondition = {}
            if (phone) {
                userCondition.phone_number = phone;
            }

            if (startTime && endTime) {
                condition.createdAt = { [Op.between]: [startTime, endTime] };
            }

            const { rows, count } = await AccountSecurityVerificationPaidHistory.findAndCountAll({
                include: [
                    {
                        model: User,
                        as: 'user',
                        attributes: ['id', 'name', 'phone_number'],
                        where: userCondition
                    }
                ],
                where: condition,
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset
            });
            const totalInternalPaidAmount = await AccountSecurityVerificationPaidHistory.sum('amount', { 
                include: [
                    {
                        model: User,
                        as: 'user',
                        attributes: ['id', 'name', 'phone_number'],
                        where: {
                            ...userCondition,
                            is_internal_account: true
                        }
                    }
                ],
                where: condition 
            });
            const totalExternalPaidAmount = await AccountSecurityVerificationPaidHistory.sum('amount', { 
                include: [
                    {
                        model: User,
                        as: 'user',
                        attributes: ['id', 'name', 'phone_number'],
                        where: {
                            ...userCondition,
                            is_internal_account: false
                        }
                    }
                ],
                where: condition 
            });

            const data = {
                history: rows,
                total_internal_paid_amount: totalInternalPaidAmount,
                total_external_paid_amount: totalExternalPaidAmount,
                total_paid_amount: totalInternalPaidAmount + totalExternalPaidAmount,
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

    EDIT = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }
            
            const id = req.params.id;
            const item = await AccountSecurityVerificationHistory.findByPk(id);
            if (!item) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '记录不存在', {});
            }

            // if (item.verify_status === 1) {
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '账户安全核查已完成', {});
            // }

            const t = await db.transaction();
            try {

                const user = await User.findByPk(item.user_id, { attributes: ['id', 'relation', 'balance', 'total_assets'] });

                const params = Object.assign({}, req.body);
                if (params.verify_status === 1 && item.verify_status === 1) {
                    delete params.verify_status;
                }

                if (req.body.verify_status === 1 && item.verify_status === 0) {
                    await this.redisHelper.deleteKey(`account_security_verification_history_${item.user_id}`);

                    const paidHistory = await AccountSecurityVerificationPaidHistory.findOne({
                        where: { user_id: item.user_id },
                        attributes: ['id', 'amount', 'is_returned_amount'],
                        transaction: t
                    });

                    if (!paidHistory) {
                        throw new Error('未找到缴纳记录');
                    }
                    if (paidHistory.is_returned_amount === 1) {
                        throw new Error('该缴纳记录已返还');
                    }

                    await paidHistory.update({ is_returned_amount: 1 }, { transaction: t });

                    const amount = Number(paidHistory.amount);
                    await CashFlow.create({
                        user_id: item.user_id,
                        relation: user.relation,
                        wallet_type: 3, // 总资产
                        model: 'AccountSecurityVerificationPaidHistory',
                        type: '账户安全核查',
                        amount: amount,
                        before_amount: user.total_assets,
                        after_amount: Number(user.total_assets) + amount,
                        flow_status: 'IN',
                        description: '返还核查费用'
                    }, { transaction: t });

                    await user.increment({ total_assets: amount }, { transaction: t });
                }

                await item.update({
                    ... params
                }, { transaction: t });

                // Log
                await this.adminLogger(req, 'AccountSecurityVerificationHistory', 'update');
                
                await t.commit();
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', {});
            } catch (error) {
                await t.rollback();
                console.log(error);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, error.message || '更新失败', {});
            }
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    APPROVED_MULTIPLE = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const { ids, is_approved_all } = req.body;
            if (!ids && !is_approved_all) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请选择要批准的记录或选择全部批准', {});
            }

            const isProcessingIds = await this.redisHelper.getValue(`account_security_verification_approved_ids`);
            const processingAll = await this.redisHelper.getValue(`account_security_verification_approved_all`);
            if (isProcessingIds || processingAll) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '正在处理，请稍后再试', {});
            }
            
            if (ids && ids.length > 0) {
                const userIds = await AccountSecurityVerificationHistory.findAll({
                    attributes: ['user_id'],
                    where: { id: ids, verify_status: 0 }
                });

                const keys = userIds.map(
                    ({ user_id }) => `account_security_verification_history_${user_id}`
                );
                // for (const userId of userIds) {
                //     await this.redisHelper.deleteKey(`account_security_verification_history_${userId.user_id}`);
                // }
                await this.redisHelper.deleteKeys(keys);

                await this.redisHelper.setValue(`account_security_verification_approved_ids`, JSON.stringify(ids));
            } else if (is_approved_all) {
                const pendingUserIds = await AccountSecurityVerificationHistory.findAll({
                    attributes: ['user_id'],
                    where: { verify_status: 0 }
                });
                const keys = pendingUserIds.map(
                    ({ user_id }) => `account_security_verification_history_${user_id}`
                );
                // for (const userId of pendingUserIds) {
                //     await this.redisHelper.deleteKey(`account_security_verification_history_${userId.user_id}`)
                // }
                await this.redisHelper.deleteKeys(keys);
                await this.redisHelper.setValue(`account_security_verification_approved_all`, '1');
            }

            // Log
            await this.adminLogger(req, 'AccountSecurityVerificationHistory', 'update');

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', {});
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    COUPON_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;
            const phone = req.query.phone;
            const startTime = req.query.startTime;
            const endTime = req.query.endTime;

            let condition = {}
            if (userId != 1) {
                const me = await User.findByPk(userId, { attributes: ['id', 'relation'] });
                condition.relation = { [Op.like]: `${me.relation}/%` }
            }

            let userCondition = {}
            if (phone) {
                userCondition.phone_number = phone;
            }

            if (startTime && endTime) {
                condition.createdAt = { [Op.between]: [startTime, endTime] };
            }

            const { rows, count } = await AccountSecurityVerificationCouponHistory.findAndCountAll({
                include: [
                    {
                        model: User,
                        as: 'user',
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
                history: rows,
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
}

module.exports = Controller;