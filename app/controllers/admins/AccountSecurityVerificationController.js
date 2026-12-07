const MyResponse = require('../../helpers/MyResponse');
const CommonHelper = require('../../helpers/CommonHelper');
const RedisHelper = require('../../helpers/RedisHelper');
const { Op } = require('sequelize');
let { validationResult } = require('express-validator');
const { AccountSecurityVerificationHistory, AccountSecurityVerificationPaidHistory, User } = require('../../models');
    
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

            if (verify_status > 0) {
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

            if (item.verify_status === 1) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '账户安全核查已完成', {});
            }

            await item.update({
                ... req.body
            });

            if (req.body.verify_status === 1) {
                await this.redisHelper.deleteKey(`account_security_verification_history_${item.user_id}`);
            }

            // Log
            await this.adminLogger(req, 'AccountSecurityVerificationHistory', 'update');

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', {});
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
            
            if (ids && ids.length > 0) {
                await AccountSecurityVerificationHistory.update(
                    { verify_status: 1 },
                    { where: { id: ids, verify_status: 0 } }
                );

                const userIds = await AccountSecurityVerificationHistory.findAll({
                    attributes: ['user_id'],
                    where: { id: ids, verify_status: 0 }
                });
                for (const userId of userIds) {
                    await this.redisHelper.deleteKey(`account_security_verification_history_${userId.user_id}`)
                }
            }

            if (is_approved_all) {
                await AccountSecurityVerificationHistory.update(
                    { verify_status: 1 },
                    { where: { verify_status: 0 } }
                );

                // Delete Redis cache for all users with pending verification
                const pendingUserIds = await AccountSecurityVerificationHistory.findAll({
                    attributes: ['user_id'],
                    where: { verify_status: 0 }
                });
                for (const userId of pendingUserIds) {
                    await this.redisHelper.deleteKey(`account_security_verification_history_${userId.user_id}`)
                }
            }

            // Log
            await this.adminLogger(req, 'AccountSecurityVerificationHistory', 'update');

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', {});
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }
}

module.exports = Controller;