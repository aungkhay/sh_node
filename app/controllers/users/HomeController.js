const MyResponse = require('../../helpers/MyResponse');
const CommonHelper = require('../../helpers/CommonHelper');
const RedisHelper = require('../../helpers/RedisHelper');
const { AuthorizeLetter, AuthorizeLetterHistory, Notification, News, UserCertificate, Certificate, Information, ReadNotification, SpecificUserNotification, Config, User, RewardType, RewardRecord, db, Rank, Allowance, Ticket, TicketRecord, InheritOwner, Interest, Transfer, MasonicFundHistory, MasonicFund, UserKYC, GoldPrice, UserGoldPrice, Banner, NewsLikes, GoldInterest, RedemptCode, UserRankPoint, GoldPackageHistory, GoldPackageBonuses, GoldPackageRepurchase, GoldPackageReturn, ReservePackageHistory, MasonicPackageHistory, FederalReserveGoldPackage, FederalReserveGoldPackageHistory, FederalReserveGoldPackageBonuses, FederalReserveGoldPackageEarn, Withdraw, AdminLog, BalanceTransfer, PolicyPackage, PolicyPackageHistory, PolicyPackageBonuses, PolicyPackageEarn, CashFlow, Meeting, AttendedMeeting, ShanghaiCooperation, ShanghaiCooperationHistory, ShanghaiCooperationBonuses, ShanghaiCooperationEarn, GoldAppreciationPackage, GoldAppreciationPackageHistory, GoldAppreciationPackageBonuses, GoldAppreciationPackageEarn, GoldAppreciationPackageFragment, PersonalReservePackage, PersonalReservePackageHistory, PersonalReservePackageBonuses, PersonalReservePackageEarn, AssetEarnHistory, AssetDistributionPackage, AssetDistributionPackageBonuses, AssetDistributionPackageHistory, AssetDistributionPackageEarn, AssetEarnPackage, AssetEarnPackageHistory, AssetEarnPackageEarn, AssetEarnPackageBonuses, AssetDailyReleasePackage, AssetDailyReleasePackageHistory, AssetDailyReleasePackageBonuses, AssetDailyReleasePackageEarn, AssetDistributionGroupHistory, SCOInterbankPackage, SCOInterbankPackageHistory, SCOInterbankPackageBonuses, SCOInterbankPackageEarn, ApprovalFundPackage, ApprovalFundPackageHistory, ApprovalFundPackageBonuses, AllocationAuthPackage, AllocationAuthPackageHistory, AllocationAuthPackageBonuses, AllocationAuthBankInfo, PriorityQueueingPackage, PriorityQueueingPackageHistory, PriorityQueueingPackageBonuses, SharingPlanPackage, SharingPlanPackageHistory, SharingPlanPackageBonuses, SharingPlanPackageEarn, NewChapterPackage, NewChapterPackageHistory, NewChapterPackageBonuses, NewChapterPackageEarn, SharedHomePackage, SharedHomePackageHistory, SharedHomePackageBonuses, SharedHomePackageEarn, ConnectivityThemePackage, ConnectivityThemePackageHistory, ConnectivityThemePackageBonuses, ConnectivityThemePackageEarn, StrategyContributionPackage, StrategyContributionPackageHistory, StrategyContributionPackageBonuses, StrategyContributionPackageEarn, EconomicTradePackage, EconomicTradePackageHistory, EconomicTradePackageEarn, EconomicTradePackageBonuses, PovertyReductionPackage, PovertyReductionPackageHistory, PovertyReductionPackageBonuses, PovertyReductionPackageEarn, AccountSecurityVerificationHistory, AccountSecurityVerificationPaidHistory, ExecutionDisburmentPackage, ExecutionDisburmentPackageHistory, ExecutionConfirmationHistory, AccountSecurityVerificationCouponHistory, ExecutionDisburmentCouponHistory, BonusSharedPackage, BonusSharedPackageHistory, BonusSharedPackageBonuses } = require('../../models');
const { Op, literal, Sequelize, QueryTypes, where, col, fn } = require('sequelize');
const { errLogger, commonLogger } = require('../../helpers/Logger');
let { validationResult } = require('express-validator');
const Impeachment = require('../../models/Impeachment');
const multer = require('multer');
const path = require('path');
const Decimal = require('decimal.js');
const AliOSS = require('../../helpers/AliOSS');
const NewsReports = require('../../models/NewsReports');
const RankHistory = require('../../models/RankHistory');
const moment = require('moment');
const MasonicPackageBonuses = require('../../models/MasonicPackageBonuses');
const MasonicPackageEarn = require('../../models/MasonicPackageEarn');
const MasonicPackage = require('../../models/MasonicPackage');
const { encrypt } = require('../../helpers/AESHelper');
const { randomUUID } = require('crypto');
const AssetDailyReleaseExtraPackageTemp = require('../../models/AssetDailyReleaseExtraPackageTemp');

const PASS_KEY = process.env.PASS_KEY;
const PASS_IV = process.env.PASS_IV;
const PASS_PREFIX = process.env.PASS_PREFIX;
const PASS_SUFFIX = process.env.PASS_SUFFIX;

class Controller {
    constructor(app) {
        this.commonHelper = new CommonHelper();
        this.ResCode = this.commonHelper.ResCode;
        this.getOffset = this.commonHelper.getOffset;
        this.redisHelper = new RedisHelper(app);
        this.OSS = new AliOSS();
        this.getRandomInt = (min, max) => {
            return Math.floor(Math.random() * (Number(max) - Number(min) + 1)) + Number(min);
        }
        this.is_asset_treasure_active = async () => {
            try {
                let isActive = await this.redisHelper.getValue('is_asset_treasure_active');
                if (!isActive) {
                    const config = await Config.findOne({
                        where: { type: 'is_asset_treasure_active' },
                        attributes: ['val']
                    });
                    if (config) {
                        await this.redisHelper.setValue('is_asset_treasure_active', config.val);
                    }
                    isActive = config ? config.val : 0;
                }
                return Number(isActive) === 1;
            } catch (error) {
                errLogger('Error checking if asset treasure is active:' + error.stack);
                return false;
            }
        }
    }

    GET_SERVER_TIME = async (req, res) => {
        const lockKey = `lock:get_server_time:${req.ip}`;
        let redisLocked = false;
        try {
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 1);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }
            
            let serverTime = Math.floor(Date.now());
            const group = (req.user_id || 3) % 3;

            if (group === 1) {
                serverTime -= 20 * 1000;      // -20 seconds
            } else if (group === 2) {
                serverTime -= 40 * 1000;     // -40 seconds
            }
            
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', { serverTime: serverTime });
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GET_FILE_PATH = async (req, res) => {
        const lockKey = `lock:get_file_path:${req.ip}`;
        let redisLocked = false;
        
        try {
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 1);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            let oss = await this.redisHelper.getValue('ali_oss');
            if (!oss) {
                const config = await Config.findOne({ where: { type: 'ali_oss' }, attributes: ['val'] });
                await this.redisHelper.setValue('ali_oss', config.val);
                oss = config.val;
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', { path: oss });
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GET_POPUP_ANNOUNCEMENT = async (req, res) => {
        try {
            let popup_announcement = await this.redisHelper.getValue('popup_announcement');
            let is_show_popup = Number(await this.redisHelper.getValue('is_show_popup') || 0);
            if (!popup_announcement) {
                const config = await Config.findOne({ where: { type: 'popup_announcement' }, attributes: ['val', 'description'] });
                await this.redisHelper.setValue('popup_announcement', config.val);
                popup_announcement = config.val;
                is_show_popup = Number(config.description);
            }
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', { popup_announcement: popup_announcement, is_show_popup: is_show_popup });
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GET_CUSTOMER_SERVICE = async (req, res) => {
        try {
            const type = req.params.type;
            let customer_service = await this.redisHelper.getValue(`customer_service_${type}`);
            if (!customer_service) {
                const config = await Config.findOne({ where: { type: `customer_service_${type}` }, attributes: ['val'] });
                if (config) {
                    await this.redisHelper.setValue(`customer_service_${type}`, config.val);
                    customer_service = config.val;
                }
            }
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', { customer_service: customer_service });
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    NOTIFICATIONS_OLD = async (req, res) => {
        const lockKey = `lock:get_notification_list:${req.user_id}`;
        let redisLocked = false;

        try {
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 1);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }
            
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;
            const isRead = req.query.isRead || 0;

            const notifications = await this.redisHelper.getValue(`notifications_${userId}_${page}_${perPage}_${offset}_${isRead}`);
            if (notifications) {
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', JSON.parse(notifications));
            }

            if (isRead) {
                const { rows, count } = await Notification.findAndCountAll({
                    where: {
                        [Op.or]: [
                            { type: { [Op.in]: [1, 2] } },   // global notifications
                            { type: 3 }                       // specific notifications, filtered in include
                        ]
                    },
                    include: [
                        {
                            model: ReadNotification,
                            as: 'read_notifications',
                            required: true,               // ✅ only include notifications that are read
                            where: { user_id: userId },   // filter by user
                            attributes: []
                        },
                        {
                            model: SpecificUserNotification,
                            as: 'specific_notifications',
                            required: false,              // optional for specific notifications
                            where: { user_id: userId },
                            attributes: []
                        }
                    ],
                    distinct: true,   // ✅ important for pagination
                    attributes: ['id', 'title', 'subtitle', 'createdAt'],
                    order: [['id', 'DESC']],
                    limit: perPage,
                    offset,
                });

                const data = {
                    notifications: rows,
                    meta: {
                        page: page,
                        perPage: perPage,
                        totalPage: count > 0 ? Math.ceil(count / perPage) : count,
                        total: count
                    }
                }

                await this.redisHelper.setValue(`notifications_${userId}_${page}_${perPage}_${offset}_${isRead}`, JSON.stringify(data), 60); // cache for 60 seconds

                return MyResponse(res, this.ResCode.SUCCESS.code, true, this.ResCode.SUCCESS.msg, data);
            } else {
                const { rows, count } = await Notification.findAndCountAll({
                    where: {
                        [Op.or]: [
                            { type: { [Op.in]: [1, 2] } },
                            literal(`EXISTS (
                                SELECT 1 FROM specific_user_notifications sn
                                WHERE sn.notification_id = Notification.id
                                AND sn.user_id = ${userId}
                            )`)
                        ],
                        id: {
                            [Op.notIn]: literal(`(SELECT notification_id FROM read_notifications WHERE user_id = ${userId})`)
                        }
                    },
                    attributes: ['id', 'title', 'subtitle', 'createdAt'],
                    order: [['id', 'DESC']],
                    limit: perPage,
                    offset
                });

                const data = {
                    notifications: rows,
                    meta: {
                        page: page,
                        perPage: perPage,
                        totalPage: count > 0 ? Math.ceil(count / perPage) : count,
                        total: count
                    }
                }

                await this.redisHelper.setValue(`notifications_${userId}_${page}_${perPage}_${offset}_${isRead}`, JSON.stringify(data), 60); // cache for 60 seconds

                return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
            }
        } catch (error) {
            console.log(error);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    NOTIFICATIONS_OLD_ONE = async (req, res) => {
        const userId = req.user_id;
        const lockKey = `lock:notifications:${userId}`;

        try {
            /* ===============================
            * REDIS LOCK (ANTI FAST CLICK)
            * =============================== */
            // const locked = await this.redisHelper.setLock(lockKey, 1, 1);
            // if (locked !== 'OK') {
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            // }

            /* ===============================
            * PARAMS
            * =============================== */
            const page = Math.max(parseInt(req.query.page || 1), 1);
            const perPage = Math.min(parseInt(req.query.perPage || 10), 50);
            const offset = (page - 1) * perPage;
            const isRead = Number(req.query.isRead || 0);

            /* ===============================
            * REDIS CACHE
            * =============================== */
            // const cacheKey = `notifications:${userId}:${isRead}:${page}:${perPage}`;
            // const cached = await this.redisHelper.getValue(cacheKey);
            // if (cached) {
            //     return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', JSON.parse(cached));
            // }

            /* ===============================
            * READ NOTIFICATIONS
            * =============================== */
            if (isRead === 1) {
                const rows = await Notification.findAll({
                    attributes: ['id', 'type', 'title', 'subtitle', 'createdAt'],
                    where: {
                        [Op.or]: [
                            { type: { [Op.in]: [1, 2] } }, // global
                            literal(`EXISTS (
                                SELECT 1
                                FROM specific_user_notifications sn
                                WHERE sn.notification_id = Notification.id
                                AND sn.user_id = ${userId}
                            )`)
                        ],
                        [Op.and]: literal(`EXISTS (
                            SELECT 1
                            FROM read_notifications rn
                            WHERE rn.notification_id = Notification.id
                            AND rn.user_id = ${userId}
                        )`)
                    },
                    order: [['id', 'DESC']],
                    limit: perPage,
                    offset,
                });

                const total = await Notification.count({
                    where: {
                        [Op.or]: [
                            { type: { [Op.in]: [1, 2] } }, // global
                            literal(`EXISTS (
                                SELECT 1
                                FROM specific_user_notifications sn
                                WHERE sn.notification_id = Notification.id
                                AND sn.user_id = ${userId}
                            )`)
                        ],
                        [Op.and]: literal(`EXISTS (
                            SELECT 1
                            FROM read_notifications rn
                            WHERE rn.notification_id = Notification.id
                            AND rn.user_id = ${userId}
                        )`)
                    },
                });

                const data = {
                    notifications: rows,
                    meta: {
                        page,
                        perPage,
                        total,
                        totalPage: Math.ceil(total / perPage)
                    }
                };

                // await this.redisHelper.setValue(cacheKey, JSON.stringify(data), 120);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
            }

            /* ===============================
            * UNREAD NOTIFICATIONS
            * =============================== */
            const rows = await Notification.findAll({
                attributes: ['id', 'type', 'title', 'subtitle', 'createdAt'],
                where: {
                    [Op.or]: [
                        { type: { [Op.in]: [1, 2] } }, // global
                        literal(`EXISTS (
                            SELECT 1
                            FROM specific_user_notifications sn
                            WHERE sn.notification_id = Notification.id
                            AND sn.user_id = ${userId}
                        )`)
                    ],
                    [Op.and]: literal(`NOT EXISTS (
                        SELECT 1
                        FROM read_notifications rn
                        WHERE rn.notification_id = Notification.id
                        AND rn.user_id = ${userId}
                    )`)
                },
                order: [['id', 'DESC']],
                limit: perPage,
                offset,
            });

            const total = await Notification.count({
                where: {
                    [Op.or]: [
                        { type: { [Op.in]: [1, 2] } }, // global
                        literal(`EXISTS (
                            SELECT 1
                            FROM specific_user_notifications sn
                            WHERE sn.notification_id = Notification.id
                            AND sn.user_id = ${userId}
                        )`)
                    ],
                    [Op.and]: literal(`NOT EXISTS (
                        SELECT 1
                        FROM read_notifications rn
                        WHERE rn.notification_id = Notification.id
                        AND rn.user_id = ${userId}
                    )`)
                },
            });

            const data = {
                notifications: rows,
                meta: {
                    page,
                    perPage,
                    total,
                    totalPage: Math.ceil(total / perPage)
                }
            };

            // await this.redisHelper.setValue(cacheKey, JSON.stringify(data), 120);
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);

        } catch (error) {
            console.error('[NOTIFICATIONS]', error);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    NOTIFICATIONS___ = async (req, res) => {
        const userId = Number(req.user_id);
        const page = Math.max(parseInt(req.query.page || 1, 10), 1);
        const perPage = Math.min(Math.max(parseInt(req.query.perPage || 10, 10), 1), 50);
        const offset = (page - 1) * perPage;
        const isRead = Number(req.query.isRead || 0);

        try {
            const readCondition = isRead === 1
                ? literal(`EXISTS (
                    SELECT 1
                    FROM read_notifications rn
                    WHERE rn.notification_id = Notification.id
                    AND rn.user_id = ${userId}
                )`)
                : literal(`NOT EXISTS (
                    SELECT 1
                    FROM read_notifications rn
                    WHERE rn.notification_id = Notification.id
                    AND rn.user_id = ${userId}
                )`);

            const baseWhere = {
                [Op.or]: [
                    { type: { [Op.in]: [1, 2] } },
                    literal(`EXISTS (
                        SELECT 1
                        FROM specific_user_notifications sn
                        WHERE sn.notification_id = Notification.id
                        AND sn.user_id = ${userId}
                    )`)
                ],
                [Op.and]: [readCondition]
            };

            const [rows, total] = await Promise.all([
                Notification.findAll({
                    attributes: ['id', 'type', 'title', 'subtitle', 'createdAt'],
                    where: baseWhere,
                    order: [['id', 'DESC']],
                    limit: perPage,
                    offset,
                }),
                Notification.count({ where: baseWhere })
            ]);

            const data = {
                notifications: rows,
                meta: {
                    page,
                    perPage,
                    total,
                    totalPage: Math.ceil(total / perPage)
                }
            };

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            console.error('[NOTIFICATIONS]', error);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    NOTIFICATIONS = async (req, res) => {
        try {
            const userId = Number(req.user_id);

            const page = Math.max(Number(req.query.page) || 1, 1);
            const perPage = Math.min(Math.max(Number(req.query.perPage) || 10, 1), 50);
            const offset = (page - 1) * perPage;
            const isRead = Number(req.query.isRead || 0);

            const cacheKey = `notifications:${userId}:${page}:${perPage}:${isRead}`;

            /**
             * Cache first
             */
            const cached = await this.redisHelper.getValue(cacheKey);
            if (cached) {
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', JSON.parse(cached));
            }

            const readCondition =
                isRead === 1
                    ? literal(`
                        EXISTS (
                            SELECT 1
                            FROM read_notifications rn
                            WHERE rn.notification_id = Notification.id
                            AND rn.user_id = ${userId}
                        )
                    `)
                    : literal(`
                        NOT EXISTS (
                            SELECT 1
                            FROM read_notifications rn
                            WHERE rn.notification_id = Notification.id
                            AND rn.user_id = ${userId}
                        )
                    `);

            const where = {
                [Op.or]: [
                    {
                        type: {
                            [Op.in]: [1, 2]
                        }
                    },
                    literal(`
                        EXISTS (
                            SELECT 1
                            FROM specific_user_notifications sn
                            WHERE sn.notification_id = Notification.id
                            AND sn.user_id = ${userId}
                        )
                    `)
                ],
                [Op.and]: [readCondition]
            };

            const [notifications, total] =
                await Promise.all([
                    Notification.findAll({
                        attributes: [
                            'id',
                            'type',
                            'title',
                            'subtitle',
                            'createdAt'
                        ],
                        where,
                        order: [['id', 'DESC']],
                        limit: perPage,
                        offset,
                        raw: true
                    }),
                    Notification.count({
                        where
                    })
                ]);

            const result = {
                notifications,
                meta: {
                    page,
                    perPage,
                    total,
                    totalPage: Math.ceil(
                        total / perPage
                    )
                }
            };

            /**
             * Cache 600 sec
             */
            await this.redisHelper.setValue(cacheKey, JSON.stringify(result), 600);

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', result);
        } catch (error) {
            console.error('[NOTIFICATIONS]', error);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    NOTIFICATION_DETAIL = async (req, res) => {
        try {
            const noti = await Notification.findByPk(req.params.id, {
                where: { status: 1 },
                attributes: ['id', 'title', 'subtitle', 'content', 'createdAt']
            });
            if (!noti) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', noti);
        } catch (error) {
            console.log(error);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    MARK_NOTIFICATION_READ = async (req, res) => {
        try {
            const userId = req.user_id;
            const notification_id = req.params.id;

            const obj = {
                user_id: userId,
                notification_id: notification_id
            }
            const notification = await ReadNotification.findOne({ where: obj });
            if (notification) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '消息已读', {});
            }
            await ReadNotification.create(obj);

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', {});
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GET_NEWS_OLD = async (req, res) => {
        const lockKey = `lock:get_news:${req.user_id}`;
        let redisLocked = false;

        try {
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 1);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 100);
            const offset = this.getOffset(page, perPage);
            const type = req.query.type || 0;

            if (type >= 0) {
                const news = await this.redisHelper.getValue(`news_${page}_${perPage}_${offset}_${type}`);
                if (news) {
                    return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', JSON.parse(news));
                }
            }

            let conditions = {
                status: 'APPROVED',
                contain_sensitive_word: 0,
                type: type ? type : { [Op.in]: [2, 3] }
            };

            const attributes = [
                'id',
                'title',
                'subtitle',
                'file_url',
                'liked_count',
                'createdAt',
                [
                    Sequelize.literal(`
                        EXISTS (
                            SELECT 1
                            FROM news_likes nl
                            WHERE nl.news_id = News.id
                            AND nl.user_id = :userId
                        )
                    `),
                    'is_liked'
                ]
            ]

            const { rows, count } = await News.findAndCountAll({
                where: conditions,
                attributes,
                replacements: {
                    userId: req.user_id
                },
                order: [['id', 'DESC']],
                limit: perPage,
                offset,
            })

            const data = {
                news: rows,
                meta: {
                    page: page,
                    perPage: perPage,
                    totalPage: count > 0 ? Math.ceil(count / perPage) : count,
                    total: count
                }
            }

            if (type >= 0) {
                const expiry = type == 1 ? 60 : 600; // type 1 cache for 60 seconds, type 2 & 3 cache for 600 seconds
                await this.redisHelper.setValue(`news_${page}_${perPage}_${offset}_${type}`, JSON.stringify(data), expiry); // cache for 600 seconds
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            console.log(error);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GET_NEWS_OLD_ONE = async (req, res) => {
        try {
            /* ===============================
            * PARAMS
            * =============================== */
            const page = req.query.page || 1
            const perPage = req.query.perPage || 30;
            const offset = this.getOffset(page, perPage);
            const type = Number(req.query.type || 0);

            /* ===============================
            * CACHE
            * =============================== */
            const cacheKey = `news:${page}:${perPage}:${offset}:${type}`;
            const cached = await this.redisHelper.getValue(cacheKey);
            if (cached) {
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', JSON.parse(cached));
            }

            /* ===============================
            * WHERE CONDITIONS
            * =============================== */
            const where = {
                status: 'APPROVED',
                contain_sensitive_word: 0,
                type: type ? type : { [Op.in]: [2, 3] }
            };

            /* ===============================
            * LIST QUERY
            * =============================== */
            const rows = await News.findAll({
                where,
                attributes: [
                    'id',
                    'title',
                    'subtitle',
                    'file_url',
                    'liked_count',
                    'createdAt',
                    [
                        Sequelize.literal(`EXISTS (
                            SELECT 1
                            FROM news_likes nl
                            WHERE nl.news_id = News.id
                            AND nl.user_id = :userId
                        )`),
                        'is_liked'
                    ]
                ],
                replacements: {
                    userId: req.user_id
                },
                order: [['id', 'DESC']],
                limit: perPage,
                offset,
            });

            /* ===============================
            * COUNT QUERY (NO SUBQUERY)
            * =============================== */
            const total = await News.count({ where });

            const data = {
                news: rows,
                meta: {
                    page,
                    perPage,
                    total,
                    totalPage: Math.ceil(total / perPage)
                }
            };

            /* ===============================
            * CACHE TTL
            * =============================== */
            const ttl = type === 1 ? 60 : 300; // hot news shorter cache
            await this.redisHelper.setValue(cacheKey, JSON.stringify(data), ttl);

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);

        } catch (error) {
            console.error('[GET_NEWS]', error);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GET_NEWS_ = async (req, res) => {
        try {
            const page = Math.max(Number(req.query.page) || 1, 1);
            const perPage = Math.min(Math.max(Number(req.query.perPage) || 30, 1), 50);
            const offset = this.getOffset(page, perPage);
            const type = Number(req.query.type || 0);

            const where = {
                status: 'APPROVED',
                contain_sensitive_word: 0,
                type: type ? type : { [Op.in]: [2, 3] }
            };

            // cache only public data, not user-specific liked state
            const cacheKey = `news:${page}:${perPage}:${type}`;

            let data = null;
            const cached = await this.redisHelper.getValue(cacheKey);

            if (cached) {
                data = JSON.parse(cached);
            } else {
                const [rows, total] = await Promise.all([
                    News.findAll({
                        where,
                        attributes: [
                            'id',
                            'title',
                            'subtitle',
                            'file_url',
                            'liked_count',
                            'createdAt'
                        ],
                        order: [['id', 'DESC']],
                        limit: perPage,
                        offset
                    }),
                    News.count({ where })
                ]);

                data = {
                    news: rows,
                    meta: {
                        page,
                        perPage,
                        total,
                        totalPage: Math.ceil(total / perPage)
                    }
                };

                const ttl = type === 1 ? 60 : 300;
                await this.redisHelper.setValue(cacheKey, JSON.stringify(data), ttl);
            }

            // fetch likes in one query for current user
            const newsIds = data.news.map(item => item.id);
            let likedNewsIds = new Set();

            if (req.user_id && newsIds.length > 0) {
                const likes = await NewsLikes.findAll({
                    where: {
                        user_id: req.user_id,
                        news_id: { [Op.in]: newsIds }
                    },
                    attributes: ['news_id'],
                    raw: true,
                });

                likedNewsIds = new Set(likes.map(item => item.news_id));
            }

            const news = data.news.map(item => ({
                ...item.toJSON ? item.toJSON() : item,
                is_liked: likedNewsIds.has(item.id)
            }));

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', {
                news,
                meta: data.meta
            });

        } catch (error) {
            console.error('[GET_NEWS]', error);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GET_NEWS__ = async (req, res) => {
        try {
            const page = Math.max(Number(req.query.page) || 1, 1);
            const perPage = Math.min(Math.max(Number(req.query.perPage) || 30, 1), 50);
            const offset = this.getOffset(page, perPage);
            const type = Number(req.query.type || 0);

            const where = {
                status: 'APPROVED',
                contain_sensitive_word: 0,
                type: type ? type : { [Op.in]: [2, 3] }
            };

            const baseKey = `news:${page}:${perPage}:${type}`;
            const freshKey = `${baseKey}:fresh`;
            const staleKey = `${baseKey}:stale`;
            const lockKey = `${baseKey}:lock`;

            const freshTtl = type === 1 ? 60 : 300;
            const staleTtl = freshTtl + 600; // stale survives longer
            const ttlWithJitter = freshTtl + Math.floor(Math.random() * 30);

            let data = null;

            // 1) fresh cache
            const freshCached = await this.redisHelper.getValue(freshKey);
            if (freshCached) {
                data = JSON.parse(freshCached);
            } else {
                // 2) stale cache
                const staleCached = await this.redisHelper.getValue(staleKey);

                // 3) try distributed lock
                const lockAcquired = await this.redisHelper.setLock(lockKey, '1', 5);

                if (lockAcquired) {
                    try {
                        const [rows, total] = await Promise.all([
                            News.findAll({
                                where,
                                attributes: [
                                    'id',
                                    'title',
                                    'subtitle',
                                    'file_url',
                                    'liked_count',
                                    'createdAt'
                                ],
                                order: [['id', 'DESC']],
                                limit: perPage,
                                offset,
                                raw: true
                            }),
                            News.count({ where })
                        ]);

                        data = {
                            news: rows,
                            meta: {
                                page,
                                perPage,
                                total,
                                totalPage: Math.ceil(total / perPage)
                            }
                        };

                        await Promise.all([
                            this.redisHelper.setValue(freshKey, JSON.stringify(data), ttlWithJitter),
                            this.redisHelper.setValue(staleKey, JSON.stringify(data), staleTtl)
                        ]);
                    } finally {
                        await this.redisHelper.deleteKey(lockKey);
                    }
                } else {
                    // 4) another worker is rebuilding
                    if (staleCached) {
                        data = JSON.parse(staleCached);

                        // optional: async refresh trigger can happen elsewhere
                    } else {
                        // brief wait and retry fresh cache
                        await new Promise(resolve => setTimeout(resolve, 100));

                        const retryCached = await this.redisHelper.getValue(freshKey);
                        if (retryCached) {
                            data = JSON.parse(retryCached);
                        } else {
                            // last resort: query DB
                            const [rows, total] = await Promise.all([
                                News.findAll({
                                    where,
                                    attributes: [
                                        'id',
                                        'title',
                                        'subtitle',
                                        'file_url',
                                        'liked_count',
                                        'createdAt'
                                    ],
                                    order: [['id', 'DESC']],
                                    limit: perPage,
                                    offset,
                                    raw: true
                                }),
                                News.count({ where })
                            ]);

                            data = {
                                news: rows,
                                meta: {
                                    page,
                                    perPage,
                                    total,
                                    totalPage: Math.ceil(total / perPage)
                                }
                            };
                        }
                    }
                }
            }

            const newsIds = data.news.map(item => item.id);
            let likedNewsIds = new Set();

            if (req.user_id && newsIds.length > 0) {
                const likes = await NewsLikes.findAll({
                    where: {
                        user_id: req.user_id,
                        news_id: { [Op.in]: newsIds }
                    },
                    attributes: ['news_id'],
                    raw: true
                });

                likedNewsIds = new Set(likes.map(item => item.news_id));
            }

            const news = data.news.map(item => ({
                ...item,
                is_liked: likedNewsIds.has(item.id)
            }));

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', {
                news,
                meta: data.meta
            });
        } catch (error) {
            console.error('[GET_NEWS]', error);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GET_NEWS = async (req, res) => {
        try {
            const page = Math.max(Number(req.query.page) || 1, 1);
            const perPage = Math.min(
                Math.max(Number(req.query.perPage) || 30, 1),
                50
            );

            const offset = this.getOffset(page, perPage);
            const type = Number(req.query.type || 0);

            const where = {
                status: 'APPROVED',
                contain_sensitive_word: 0,
                type: type ? type : { [Op.in]: [2, 3] },
                createdAt: {
                    [Op.gt]: '2026-11-23'
                }
            };
            const userMaster = req.user_id % 3 === 0; // 33% go to master DB, 67% go to read replica

            /**
             * Cache versioning
             */
            const version = (await this.redisHelper.getValue('news:version')) || '1';

            const baseKey = `news:v${version}:${page}:${perPage}:${type}`;

            const freshKey = `${baseKey}:fresh`;
            const staleKey = `${baseKey}:stale`;
            const lockKey = `${baseKey}:lock`;
            const countKey = `news:v${version}:count:${type}`;

            const freshTtl = type === 1 ? 60 : 300;
            const staleTtl = freshTtl + 600;
            const ttlWithJitter = freshTtl + Math.floor(Math.random() * 30);

            let data = null;

            /**
             * 1. Fresh cache
             */
            const freshCached = await this.redisHelper.getValue(freshKey);

            if (freshCached) {
                data = JSON.parse(freshCached);
            } else {
                /**
                 * 2. Stale cache
                 */
                const staleCached = await this.redisHelper.getValue(staleKey);

                /**
                 * 3. Distributed lock
                 */
                const lockValue = randomUUID();

                const lockAcquired = await this.redisHelper.setLock(lockKey, lockValue, 5);

                if (lockAcquired) {
                    try {
                        /**
                         * Count cache
                         */
                        let total = await this.redisHelper.getValue(countKey);

                        if (!total) {
                            total = await News.count({ where, useMaster: userMaster });

                            await this.redisHelper.setValue(countKey, total, 60);
                        }

                        total = Number(total);

                        const rows = await News.findAll({
                            where,
                            attributes: [
                                'id',
                                'title',
                                'subtitle',
                                'file_url',
                                'liked_count',
                                'createdAt'
                            ],
                            order: [['id', 'DESC']],
                            limit: perPage,
                            offset,
                            raw: true,
                            useMaster: userMaster
                        });

                        data = {
                            news: rows,
                            meta: {
                                page,
                                perPage,
                                total,
                                totalPage: Math.ceil(
                                    total / perPage
                                )
                            }
                        };

                        await Promise.all([
                            this.redisHelper.setValue(freshKey, JSON.stringify(data), ttlWithJitter),
                            this.redisHelper.setValue(staleKey, JSON.stringify(data), staleTtl)
                        ]);
                    } finally {
                        await this.redisHelper.releaseLock(lockKey, lockValue);
                    }
                } else {
                    /**
                     * Another worker rebuilding cache
                     */
                    if (staleCached) {
                        data = JSON.parse(staleCached);
                    } else {
                        /**
                         * Retry fresh cache
                         */
                        for (let i = 0; i < 10; i++) {
                            const retryCached = await this.redisHelper.getValue(freshKey);

                            if (retryCached) {
                                data = JSON.parse(retryCached);
                                break;
                            }

                            await new Promise(resolve =>
                                setTimeout(resolve, 100)
                            );
                        }

                        /**
                         * Absolute fallback
                         */
                        if (!data) {
                            let total = await this.redisHelper.getValue(countKey);

                            if (!total) {
                                total = await News.count({ where, useMaster: userMaster });

                                await this.redisHelper.setValue(countKey, total, 60);
                            }

                            total = Number(total);

                            const rows = await News.findAll({
                                where,
                                attributes: [
                                    'id',
                                    'title',
                                    'subtitle',
                                    'file_url',
                                    'liked_count',
                                    'createdAt'
                                ],
                                order: [['id', 'DESC']],
                                limit: perPage,
                                offset,
                                raw: true,
                                useMaster: userMaster
                            });

                            data = {
                                news: rows,
                                meta: {
                                    page,
                                    perPage,
                                    total,
                                    totalPage: Math.ceil(
                                        total / perPage
                                    )
                                }
                            };
                        }
                    }
                }
            }

            /**
             * Empty result
             */
            if (!data.news.length) {
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', { news: [], meta: data.meta });
            }

            /**
             * User likes
             */
            // const newsIds = data.news.map(item => item.id);

            // let likedNewsIds = new Set();

            // if (req.user_id) {
            //     const likes = await NewsLikes.findAll({
            //         where: {
            //             user_id: req.user_id,
            //             news_id: {
            //                 [Op.in]: newsIds
            //             }
            //         },
            //         attributes: ['news_id'],
            //         raw: true,
            //     });

            //     likedNewsIds = new Set(
            //         likes.map(item => item.news_id)
            //     );
            // }

            const news = data.news.map(item => ({
                ...item,
                is_liked: 0
            }));

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', { news, meta: data.meta });
        } catch (error) {
            console.error('[GET_NEWS]', error);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GET_NEWS_SIGN_URL = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const { filename, content_type } = req.body;
            const filePath = `/uploads/news/${filename}`;
            const url = await this.OSS.SIGN_URL(filePath, content_type);
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', { sign_url: url, file_url: filePath });
        } catch (error) {
            errLogger(`[NEWS][GET_NEWS_SIGN_URL]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    UPLOAD_NEWS_PIC = async (req, res) => {
        try {
            req.uploadDir = `./uploads/news`;

            const upload = require('../../middlewares/UploadImageOrVideo');
            upload(req, res, async (err) => {
                if (err instanceof multer.MulterError) {
                    if (err.code == 'LIMIT_FILE_SIZE') {
                        return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '文件过大', { allow_size: '500MB' });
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
                const dir = `uploads/news/`;
                const fileName = req.file.filename;
                const localFile = path.resolve(__dirname, `../../../uploads/news/${fileName}`);
                const { success } = await this.OSS.PUT(dir, fileName, localFile);
                if (success) {
                    return MyResponse(res, this.ResCode.SUCCESS.code, true, '上传成功', { url: `/uploads/news/${fileName}` });
                } else {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '上传失败', {});
                }
            })
        } catch (error) {
            errLogger(`[UPLOAD_NEWS_PIC]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    POST_NEWS = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const userId = req.user_id;
            const threeDaysAgo = new Date();
            threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

            const lastDenied = await News.findOne({
                where: {
                    user_id: userId,
                    deniedAt: {
                        [Op.gt]: threeDaysAgo // denied within last 3 days
                    }
                },
                order: [['deniedAt', 'DESC']]
            });

            // If found → still blocked
            if (lastDenied) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您有被拒绝的内容，请在3天后再尝试发布', {});
            }

            // Check today post count
            const startOfToday = new Date();
            startOfToday.setHours(0, 0, 0, 0);
            const endOfToday = new Date();
            endOfToday.setHours(23, 59, 59, 999);
            const todayPostCount = await News.count({
                where: {
                    user_id: userId,
                    createdAt: {
                        [Op.between]: [startOfToday, endOfToday]
                    }
                }
            });
            if (todayPostCount >= 1) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您今天已发布过内容，请明天再试', {});
            }

            // const totalPending = await News.count({
            //     where: { user_id: userId, status: 'PENDING' }
            // }) || 0;
            // if (totalPending >= 2) {
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您只能进行最多二次审核', {});
            // }

            const { type, title, content, file_url } = req.body;

            const sensitive_word = await this.redisHelper.getValue('sensitive_word');
            let arr = [];
            if (sensitive_word) {
                try {
                    arr = JSON.parse(sensitive_word);
                } catch (e) {
                    const conf = await Config.findOne({ where: { type: 'sensitive_word' }, attributes: ['val'] });
                    if (conf) {
                        arr = JSON.parse(conf.val);
                    }
                }
            }
            let contain_sensitive_word = 0;
            for (let word of arr) {
                if (content.includes(word)) {
                    contain_sensitive_word = 1;
                    break;
                }
            }

            const t = await db.transaction();
            try {
                const user = await User.findByPk(userId, { attributes: ['id', 'relation', 'today_news_award_count', 'masonic_fund', 'balance'], transaction: t });
                await News.create({ 
                    type, 
                    title: content, 
                    content: '-', 
                    file_url, 
                    user_id: userId, 
                    relation: user.relation, 
                    contain_sensitive_word,
                    status: 'APPROVED' // Auto approve for now
                }, { transaction: t });

                // Maximum reward per day: 2 (能量论坛)
                if (type == 1 && user.today_news_award_count < 2) { 
                    let rewardTypes = await this.redisHelper.getValue('reward_types');
                    if (rewardTypes) {
                        rewardTypes = JSON.parse(rewardTypes);
                    } else {
                        rewardTypes = await RewardType.findAll({});
                        await this.redisHelper.setValue('reward_types', JSON.stringify(rewardTypes));
                    }
                    rewardTypes = rewardTypes.filter(r => r.is_energy_forum == 1 && r.status == 1);
                    const typeIds = rewardTypes.map(r => r.id);
                    const randArr = [...typeIds, 9];
                    let randNum;
                    do {
                        randNum = this.getRandomInt(1, 10);
                    } while (!randArr.includes(randNum));

                    if (randNum == 9) {
                        // 经验值
                        let conf = await this.redisHelper.getValue('news_random_rankpoint');
                        if (!conf) {
                            const config = await Config.findOne({ where: { type: 'news_random_rankpoint' }, attributes: ['val'], transaction: t });
                            await this.redisHelper.setValue('news_random_rankpoint', config.val);
                            conf = config.val;
                        }
                        const split = JSON.parse(conf);
                        if (split.length >= 2) {
                            const rankPoint = this.getRandomInt(split[0], split[1]);
                            if (rankPoint > 0) {
                                await user.increment({ rank_point: rankPoint, today_news_award_count: 1 }, { transaction: t });
                                await UserRankPoint.create({ from: 1, to: user.id, amount: rankPoint, type: 2, relation: user.relation }, { transaction: t });
                            }
                        }

                    } else if (randNum == 1) {
                        // 共济基金
                        const reward = rewardTypes.find(r => r.id == 1);
                        if (reward.remain_count > 0) {
                            const amount = this.getRandomInt(reward.amount_min, reward.amount_max);
                            const obj = {
                                user_id: user.id,
                                relation: user.relation,
                                reward_id: reward.id,
                                amount: amount,
                                is_used: 1,
                                before_amount: user.masonic_fund,
                                after_amount: Number(user.masonic_fund) + Number(amount),
                                from_where: `发布能量论坛 获得共济基金`
                            }
                            await RewardRecord.create(obj, { transaction: t });
                            await RewardType.update({ remain_count: reward.remain_count - 1 }, {
                                where: { id: 1 },
                                transaction: t
                            });
                            await user.increment({ masonic_fund: amount, today_news_award_count: 1 }, { transaction: t });
                        }

                    } else if(randNum == 2) {
                        // 上合战略黄金持有克数
                        const reward = rewardTypes.find(r => r.id == 2);
                        if (reward.remain_count > 0) {
                            const now = new Date();
                            const validUntil = new Date(now);
                            validUntil.setMonth(validUntil.getMonth() + 3);
                            const obj = {
                                user_id: user.id,
                                relation: user.relation,
                                reward_id: reward.id,
                                amount: this.getRandomInt(reward.amount_min, reward.amount_max),
                                validedAt: validUntil,
                                from_where: `发布能量论坛 获得上合战略黄金持有克数`,
                            }
                            await RewardRecord.create(obj, { transaction: t });
                            await RewardType.update({ remain_count: reward.remain_count - 1 }, {
                                where: { id: 2 },
                                transaction: t
                            });
                            await user.increment({ today_news_award_count: 1 }, { transaction: t });
                        }
                    } else if (randNum == 3) {
                        // 账户余额
                        const reward = rewardTypes.find(r => r.id == 3);
                        if (reward.remain_count > 0) {
                            const amount = this.getRandomInt(reward.amount_min, reward.amount_max);
                            const obj = {
                                user_id: user.id,
                                relation: user.relation,
                                reward_id: reward.id,
                                amount: amount,
                                is_used: 1,
                                before_amount: user.balance,
                                after_amount: Number(user.balance) + Number(amount),
                                from_where: `发布能量论坛 获得账户余额`,
                            }
                            await RewardRecord.create(obj, { transaction: t });
                            await RewardType.update({ remain_count: reward.remain_count - 1 }, {
                                where: { id: 3 },
                                transaction: t
                            });

                            await CashFlow.create({
                                user_id: user.id,
                                relation: user.relation,
                                wallet_type: 2,
                                model: 'RewardRecord',
                                type: '发布能量论坛奖励',
                                amount: amount,
                                before_amount: user.balance,
                                after_amount: Number(user.balance) + Number(amount),
                                flow_status: 'IN'
                            }, { transaction: t });

                            await user.increment({ balance: amount, masonic_fund: -amount, today_news_award_count: 1 }, { transaction: t });
                        }
                    } else if(randNum == 4) {
                        // 上合组织各国授权书
                        const reward = rewardTypes.find(r => r.id == 4);
                        if (reward.remain_count > 0) {
                            const obj = {
                                user_id: user.id,
                                relation: user.relation,
                                reward_id: reward.id,   
                                amount: 100,
                                from_where: `发布能量论坛 获得上合组织各国授权书`,
                            }
                            await RewardRecord.create(obj, { transaction: t });
                            await RewardType.update({ remain_count: reward.remain_count - 1 }, {
                                where: { id: 4 },
                                transaction: t
                            });
                            await user.increment({ today_news_award_count: 1 }, { transaction: t });
                        }
                    } else if (randNum == 6) {
                        // 上合组织中国区授权书
                        const reward = rewardTypes.find(r => r.id == 6);
                        if (reward.remain_count > 0) {
                            const obj = {
                                user_id: user.id,
                                relation: user.relation,
                                reward_id: reward.id,
                                amount: 100,
                                from_where: `发布能量论坛 获得上合组织中国区授权书`,
                            }
                            await RewardRecord.create(obj, { transaction: t });
                            await RewardType.update({ remain_count: reward.remain_count - 1 }, {
                                where: { id: 6 },
                                transaction: t
                            });
                            await user.increment({ today_news_award_count: 1 }, { transaction: t });
                        }
                    } else if (randNum == 7) {
                        // 上合战略储备黄金券
                        const reward = rewardTypes.find(r => r.id == 7);
                        if (reward.remain_count > 0) {
                            const amount = this.getRandomInt(reward.amount_min, reward.amount_max);

                            const now = new Date();
                            const validUntil = new Date(now);      // clone original date
                            validUntil.setMonth(validUntil.getMonth() + 3);
                            
                            const obj = {
                                user_id: user.id,
                                relation: user.relation,
                                reward_id: reward.id,
                                amount: amount,
                                validedAt: validUntil,
                                from_where: `发布能量论坛 获得上合战略储备黄金券`,
                            }
                            await RewardRecord.create(obj, { transaction: t });
                            await RewardType.update({ remain_count: reward.remain_count - 1 }, {
                                where: { id: 7 },
                                transaction: t
                            });
                            await user.increment({ today_news_award_count: 1 }, { transaction: t });
                        }
                        
                    } else if (randNum == 8) {
                        // 推荐金提取券
                        const reward = rewardTypes.find(r => r.id == 8);
                        if (reward.remain_count > 0) {
                            const settings = reward.settings ? JSON.parse(reward.settings) : [];
                            if (settings.length > 0) {
                                // Pick a random setting
                                const amountArr = settings.map(s => s.amount).filter(a => a.total_count > 0);
                                if (amountArr.length > 0) {
                                    let randIndex;
                                    do {
                                        randIndex = this.getRandomInt(amountArr[0], amountArr[amountArr.length - 1]);
                                    } while (!amountArr.includes(randIndex));

                                    const setting = settings.find(s => s.amount == randIndex);
                                    if (setting && setting.total_count > 0) {
                                        const amount = setting.amount;
                                        const obj = {
                                            user_id: user.id,
                                            relation: user.relation,
                                            reward_id: reward.id,
                                            amount: amount,
                                            from_where: `发布能量论坛 获得推荐金提取券`
                                        }
                                        await RewardRecord.create(obj, { transaction: t });

                                        setting.total_count -= 1;
                                        await RewardType.update({ settings: JSON.stringify(settings) }, {
                                            where: { id: 8 },
                                            transaction: t
                                        });
                                        await user.increment({ today_news_award_count: 1 }, { transaction: t });
                                    }
                                }
                            }
                        }
                    }
                }

                await t.commit();

                await this.redisHelper.incrementValue('news:version');
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '发布成功', {});
            } catch (error) {
                await t.rollback();
                errLogger(`[POST_NEWS]: ${error.stack}`);
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '发布失败', {});
            }
            
        } catch (error) {
            errLogger(`[UPLOAD_NEWS_PIC]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    NEWS_DETAILS = async (req, res) => {
        try {
            const news = await News.findByPk(req.params.id, {
                where: { status: 1 },
                attributes: ['id', 'title', 'subtitle', 'content', 'file_url', 'createdAt']
            });

            if (!news) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', news);
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    LIKE_NEWS = async (req, res) => {
        try {
            const userId = req.user_id;
            const user = await User.findByPk(userId, { attributes: ['id', 'relation'] });

            const news = await News.findByPk(req.params.id, { attributes: ['id', 'liked_count'] });
            if (!news) {
                return MyResponse(req, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }

            const t = await db.transaction();
            try {
                const likes = await NewsLikes.findOne({
                    where: { user_id: userId, news_id: news.id },
                    attributes: ['id'],
                    transaction: t
                });

                let change = 0;
                if (!likes) {
                    await NewsLikes.create({ user_id: userId, news_id: news.id, relation: user.relation }, { transaction: t });
                    change = 1;
                } else {
                    await likes.destroy({ transaction: t });
                    change = -1;
                }

                await news.increment({ liked_count: change }, { transaction: t });

                await t.commit();
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '点赞成功', {});
            } catch (error) {
                errLogger(`[LIKE_NEWS]: ${error.stack}`);
                await t.rollback();
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '操作失败', {});
            }
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    REPORT_NEWS = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const userId = req.user_id;
            const user = await User.findByPk(userId, { attributes: ['id', 'relation'] });

            const { description } = req.body;
            const news = await News.findByPk(req.params.id, { attributes: ['id', 'reported_count'] });
            if (!news) {
                return MyResponse(req, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }

            const t = await db.transaction();
            try {
                // Try to create like; if already exists, do nothing
                const [like, created] = await NewsReports.findOrCreate({
                    where: { user_id: userId, news_id: news.id },
                    defaults: { user_id: userId, news_id: news.id, description, relation: user.relation },
                    transaction: t
                });

                if (!created) {
                    // Already liked
                    await t.rollback();
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已举报过', {});
                }

                // Increment liked count
                await news.increment({ reported_count: 1 }, { transaction: t });

                await t.commit();
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '举报成功', {});
            } catch (error) {
                errLogger(`[LIKE_NEWS]: ${error.stack}`);
                await t.rollback();
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '操作失败', {});
            }

        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    CERTIFICATES = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            const { rows, count } = await Certificate.findAndCountAll({
                where: {
                    status: 1
                },
                include: [{
                    model: UserCertificate,
                    as: 'user_certificates',
                    required: false,          // LEFT JOIN
                    where: {
                        user_id: req.user_id
                    },
                    attributes: []
                }],
                // 🔴 THIS IS THE KEY FIX
                having: Sequelize.literal('COUNT(user_certificates.id) = 0'),
                group: ['Certificate.id'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset,
                subQuery: false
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

    MY_CERTIFICATES = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const historyTab = parseInt(req.query.historyTab || 1); // 1 => Not use yet | 2 => Already Used
            const userId = req.user_id;

            let conditions = {
                user_id: userId,
                get_time: { [Op.ne]: null },
                use_time: { [Op.eq]: null },
            };
            if (historyTab == 2) {
                conditions.use_time = { [Op.ne]: null }
            }

            const { rows, count } = await UserCertificate.findAndCountAll({
                include: {
                    model: Certificate,
                    as: 'certificate',
                    attributes: ['title', 'pic', 'description']
                },
                where: conditions,
                attributes: ['id', 'certificate_id', 'get_time', 'use_time'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset
            });

            const certificates = rows.map((cert) => {
                return {
                    id: cert.id,
                    certificate_id: cert.certificate_id,
                    title: cert.certificate.title,
                    pic: cert.certificate.pic,
                    get_time: cert.get_time,
                    use_time: cert.use_time,
                    description: cert.certificate.description
                }
            });

            const data = {
                certificates: certificates,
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

    PICK_CERTIFICATE = async (req, res) => {
        try {
            const userId = req.user_id;
            const certificateId = req.params.id;

            const user = await User.findByPk(userId, { attributes: ['id', 'relation'] });

            const user_certificate = await UserCertificate.findOne({
                where: { user_id: userId, certificate_id: certificateId },
                attributes: ['id']
            });

            if (user_certificate) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '证书已领取', {});
            }

            await UserCertificate.create({
                relation: user.relation,
                user_id: userId,
                certificate_id: certificateId,
                get_time: new Date()
            });

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '领取证书成功', {});
        } catch (error) {
            errLogger(`[PICK_CERTIFICATE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    USE_CERTIFICATE = async (req, res) => {
        try {
            const userId = req.user_id;
            const id = req.params.id;

            const user_certificate = await UserCertificate.findOne({
                where: {
                    id: id,
                    user_id: userId,
                },
                attributes: ['id', 'use_time']
            });
            if (!user_certificate) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未领取该证书', {});
            }
            if (user_certificate.use_time) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '证书已使用', {});
            }

            await user_certificate.update({ use_time: new Date() });

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '使用证书成功', {});
        } catch (error) {
            errLogger(`[USE_CERTIFICATE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    INFORMATION_LIST = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            const { rows, count } = await Information.findAndCountAll({
                where: { status: 1 },
                attributes: ['id', 'title', 'subtitle', 'content', 'pic', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset
            });

            const data = {
                informations: rows,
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

    GET_DIGITAL_AGREEMENT = async (req, res) => {
        try {
            let agreement = await this.redisHelper.getValue('digital_agreement');
            if (!agreement) {
                const config = await Config.findOne({ where: { type: 'digital_agreement' }, attributes: ['val'] });
                await this.redisHelper.setValue('digital_agreement', config.val);
                agreement = config.val;
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', { agreement: agreement });
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    SIGN_AGREEMENT = async (req, res) => {
        try {
            const user = await User.findByPk(req.user_id, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['dob', 'nrc_number', 'status']
                },
                attributes: ['id', 'agreement_status', 'reserve_fund', 'relation', 'masonic_fund']
            });
            if (user.agreement_status === 'PENDING') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `申请中`, {});
            } else if (user.agreement_status === 'APPROVED') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `已通过`, {});
            } else if (user.agreement_status === 'DENIED') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `已拒绝`, {});
            }

            if (!user.kyc) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `请验证实名`, {});
            }
            if (user.kyc.status === 'PENDING') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `实名申请中，请稍后再试`, {});
            }
            if (user.kyc.status !== 'APPROVED') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `实名未通过`, {});
            }

            if (parseFloat(user.reserve_fund) < 100) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足！您需要缴纳100元，请稍后再试', {});
            }

            // Serial number generation
            // Current date
            const now = new Date();
            const year = String(now.getFullYear()).slice(-2); // get last 2 digits
            const month = String(now.getMonth() + 1).padStart(2, '0');

            // DOB
            const dobDate = new Date(user.kyc.dob);
            const dobYear = String(dobDate.getFullYear()).slice(-2);
            const dobMonth = String(dobDate.getMonth() + 1).padStart(2, '0');

            // NRC last 4 digits
            const nrcLast4 = user.kyc.nrc_number.slice(-4);

            // Combine all parts
            const serial_number = `SH${year}${month}${dobYear}${dobMonth}${nrcLast4}`;

            const t = await db.transaction();
            try {
                const level_up_pay = 100;

                await CashFlow.create({
                    user_id: user.id,
                    relation: user.relation,
                    wallet_type: 1, // reserve_fund
                    model: 'User',
                    type: '签署电子协议',
                    amount: level_up_pay,
                    before_amount: user.reserve_fund,
                    after_amount: Number(user.reserve_fund) - level_up_pay,
                    flow_status: 'OUT'
                }, { transaction: t });

                await user.update({
                    serial_number: serial_number,
                    agreement_status: 'APPROVED',
                    reserve_fund: parseFloat(user.reserve_fund) - level_up_pay,
                    level_up_pay: level_up_pay,
                    political_vetting_status: 'APPROVED',
                    rank_id: 2, // 预备役
                    masonic_fund: Number(user.masonic_fund) + 6000000 // 800万 共济基金
                }, { transaction: t });

                await RankHistory.create({ rank_id: 2, user_id: user.id }, { transaction: t });

                await Transfer.create({
                    relation: user.relation,
                    user_id: user.id,
                    wallet_type: 9, // 缴纳保证金
                    amount: level_up_pay,
                    from: 1, // reserve_fund
                    to: 9, // level_up_pay
                    before_from_amount: Number(user.reserve_fund),
                    after_from_amount: Number(parseFloat(user.reserve_fund) - level_up_pay),
                    before_to_amount: Number(user.level_up_pay),
                    after_to_amount: Number(parseFloat(user.level_up_pay) + level_up_pay),
                    status: 'APPROVED'
                }, { transaction: t });

                // /1/2/7/10/12/13/14
                const arr = user.relation.split("/").filter(v => v).slice(1, -1).map(Number); // [2,7,10,12,13]
                const relArr = arr.reverse(); // [13,12,10,7,2]

                const rankPoints = [];
                const parents = await User.findAll({
                    where: {
                        id: { [Op.in]: relArr }
                    },
                    attributes: ['id']
                }, { transaction: t });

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
                    from_where: `签署电子协议 获得上合战略储备黄金券`
                }, { transaction: t });

                await t.commit();

            } catch (error) {
                console.log(error);
                errLogger(`[SIGN_AGREEMENT]: ${error.stack}`);
                await t.rollback();
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '审核失败', {});
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '签署电子协议成功', {});
        } catch (error) {
            console.log(error);
            errLogger(`[SIGN_AGREEMENT][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GET_WELCOME_MESSAGE = async (req, res) => {
        const lockKey = `WELCOME_MESSAGE_LOCK_${req.user_id}`;

        try {

            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            const redisLocked = await this.redisHelper.setLock(lockKey, 1);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            let popup_announcement = await this.redisHelper.getValue('popup_announcement');
            let is_show_popup = Number(await this.redisHelper.getValue('is_show_popup') || 0);
            if (!popup_announcement) {
                const config = await Config.findOne({ where: { type: 'popup_announcement' }, attributes: ['val', 'description'], useMaster: true });
                await this.redisHelper.setValue('popup_announcement', config.val);
                popup_announcement = config.val;
                is_show_popup = Number(config.description);
            }

            let popup_announcement_1 = await this.redisHelper.getValue('popup_announcement_1');
            let is_show_popup_1 = Number(await this.redisHelper.getValue('is_show_popup_1') || 0);
            if (!popup_announcement_1) {
                const config = await Config.findOne({ where: { type: 'popup_announcement_1' }, attributes: ['val', 'description'], useMaster: true });
                await this.redisHelper.setValue('popup_announcement_1', config.val);
                popup_announcement_1 = config.val;
                is_show_popup_1 = Number(config.description);
            }

            let cachedMessage = await this.redisHelper.getValue(`WELCOME_MESSAGE_${req.user_id}`);
            if (cachedMessage) {
                cachedMessage = JSON.parse(cachedMessage);
            } else {
                const user = await User.findByPk(req.user_id, { attributes: ['name', 'rank_id'], useMaster: true });
                const now = new Date();
                const hour = now.getHours();
                let timeOfDay = '';
                if (hour >= 5 && hour < 12) {
                    timeOfDay = '早上好';
                } else if (hour >= 12 && hour < 17) {
                    timeOfDay = '下午好';
                } else if (hour >= 17 && hour < 21) {
                    timeOfDay = '晚上好';
                } else {
                    timeOfDay = '晚安';
                }

                let ranks = await this.redisHelper.getValue('WELCOME_MESSAGE_ranks');
                if (!ranks) {
                    ranks = await Rank.findAll({
                        attributes: ['id', 'name', 'point', 'pic', 'welcome_message'],
                        order: [['id', 'ASC']],
                        useMaster: true
                    });
                    await this.redisHelper.setValue('WELCOME_MESSAGE_ranks', JSON.stringify(ranks));
                } else {
                    ranks = JSON.parse(ranks);
                }

                const currentRankIndex = ranks.findIndex(r => r.id === user.rank_id);
                const currentRank = ranks[currentRankIndex];
                const nextRank = ranks.find(r => r.point > ranks[currentRankIndex].point);

                const obj = {
                    name: user.name,
                    time: timeOfDay,
                    rank_level: currentRank.name,
                    rank_pic: currentRank.pic,
                    message: currentRank.welcome_message,
                    next_rank_level: nextRank ? nextRank.name : '已达到最高军衔'
                }
                await this.redisHelper.setValue(`WELCOME_MESSAGE_${req.user_id}`, JSON.stringify(obj), 1800); // cache for 30 minutes
                cachedMessage = obj;
            }

            let masonicFund = await this.redisHelper.getValue(`masonic_fund_summary`);
            if (masonicFund) {
                masonicFund = JSON.parse(masonicFund);
            } else {
                const totalRegister = await User.count({ where: { type: 2 }, useMaster: true });
                const participantCount = (await this.redisHelper.getValue('MASONIC_FUND_PARTICIPANT_COUNT') || 0);
                const ReteriverCount = (await this.redisHelper.getValue('MASONIC_FUND_RETRIEVER_COUNT') || 0);
                masonicFund = {
                    total_participant: Number(totalRegister * 111) + Number(participantCount) + 10300000 + 8000000,
                    total_retreiver: Number(totalRegister * 27) + Number(ReteriverCount) + 5050000 + 5000000,
                }
                await this.redisHelper.setValue(`masonic_fund_summary`, JSON.stringify(masonicFund), 1800); // cache for 30 minutes
            }

            // get_free_product_type
            let freeProductType = await this.redisHelper.getValue('get_free_product_type');
            if (!freeProductType) {
                const config = await Config.findOne({ where: { type: 'get_free_product_type' }, attributes: ['val'], useMaster: true });
                await this.redisHelper.setValue('get_free_product_type', config.val);
                freeProductType = config.val;
            }

            let data = {
                welcome_message: cachedMessage,
                popup_announcement: popup_announcement,
                is_show_popup: is_show_popup,
                popup_announcement_1: popup_announcement_1,
                is_show_popup_1: is_show_popup_1,
                masonic_fund: masonicFund,
                free_product_type: freeProductType
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            console.log(error)
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    RESERVE_RED_ENVELOP = async (req, res) => {
        try {
            const userId = req.user_id || 45;

            await this.redisHelper.sAddValue(`RESERVED_RED_ENVELOP_USERS`, userId);

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', {});
        } catch (error) {
            console.log(error)
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GENERATE_RED_ENVELOP = async (req, res) => {
        const userId = req.user_id;
        const lockKey = `lock:generate-red-envelope:${userId}`;

        try {
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            const locked = await this.redisHelper.setLock(lockKey, 1, 1);
            if (locked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }
            
            /* ===============================
            * TIME WINDOW CHECK
            * =============================== */
            const now = new Date();
            const minutes = now.getMinutes();
            // const allowed = (minutes >= 0 && minutes < 5) || (minutes >= 58 && minutes <= 59);
            const allowed = minutes >= 49 && minutes <= 59;
            if (!allowed) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '时间已超时', {});
            }

            const lockGen = await this.redisHelper.setLock(`LOCK_GENERATE_RED_ENVELOP_${userId}`, 1, 600); // 10 minutes lock
            if (!lockGen) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已预约成功本轮红包雨，无需重复预约', {});
            }

            /* ===============================
            * QUICK RETURN IF REWARD EXISTS
            * =============================== */
            const rewardExist = await this.redisHelper.getValue(`UID_${userId}_reward`);
            if (rewardExist) {
                await this.redisHelper.setValue(`UID_${userId}_reward`, rewardExist, 10 * 60); // refresh expiry to 10 minutes
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', JSON.parse(rewardExist));
            }

            /* ===============================
            * CHECK IF USER IS IN CANNOT_GET_RED_ENVELOP_USERS (REDIS SET)
            * =============================== */
            const exists = await this.redisHelper.sMembers('CANNOT_GET_RED_ENVELOP_USERS', userId);
            if (!exists) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '未中奖', {});
            }

            /* ===============================
            * LOAD USER + KYC (READ SLAVE OK)
            * =============================== */
            const user = await User.findOne({
                where: { id: userId },
                attributes: ['id', 'win_per_day', 'can_get_red_envelop', 'have_reward_6'],
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['status'],
                    required: false
                },
            });

            // check kyc status is approved
            if (!user?.kyc || user.kyc.status !== 'APPROVED') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名未通过', {});
            }

            if (user.can_get_red_envelop == 0) {
                // 已达上限
                await this.redisHelper.sAddValue('CANNOT_GET_RED_ENVELOP_USERS', userId);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '未中奖', {});
            }

            /* ===============================
            * DAILY WIN LIMIT (REDIS)
            * =============================== */
            const todayKey = `WIN_COUNT_${userId}_${moment().format('YYYYMMDD')}`;
            let winCount = parseInt(await this.redisHelper.getValue(todayKey) || 0);

            let winLimit = user.win_per_day;
            if (!winLimit) {
                const win_per_day = await this.redisHelper.getValue('win_per_day');
                if (win_per_day) {
                    winLimit = Number(win_per_day);
                } else {
                    const config = await Config.findOne({ where: { type: 'win_per_day' }, attributes: ['val'] });
                    winLimit = Number(config.val);
                    await this.redisHelper.setValue('win_per_day', winLimit);
                }
            }
            if (winCount >= winLimit) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '未中奖', {});
            }

            /* ===============================
            * LOAD REWARD TYPES (CACHE)
            * =============================== */
            let rewardTypes = await this.redisHelper.getValue('reward_types');
            if (rewardTypes) {
                rewardTypes = JSON.parse(rewardTypes);
            } else {
                rewardTypes = await RewardType.findAll({});
                await this.redisHelper.setValue('reward_types', JSON.stringify(rewardTypes));
            }
            rewardTypes = rewardTypes.filter(r => r.status == 1);
            // remove 8 or 10 from pool first
            rewardTypes = rewardTypes.filter(r => r.id != 8 && r.id != 10);

            /* ===============================
            * REWARD 6 RULE (DOWNLINE)
            * =============================== */
            // 每种授权书每个人只能获得一次
            if (user.have_reward_6) {
                // Already won id 6 before, remove from pool
                // 上合组织中国区授权书
                rewardTypes = rewardTypes.filter(r => r.id != 6);
            } else {
                // 需要伞下用户三代或者以上才能有机会抽中
                // downline => /userId/xx/xx/xx
                const downlineDepth = await this.redisHelper.getValue(`DOWNLINE_LENGTH_${userId}`);
                if (!downlineDepth || Number(downlineDepth) < 3) {
                    rewardTypes = rewardTypes.filter(r => r.id !== 6);
                }
            }

            /* ===============================
            * DRAW REWARD
            * =============================== */
            if (winCount <= 2) {
                // First 3 wins must be a win
                rewardTypes = rewardTypes.filter(r => r.id != 5);
            }
            let randomNum = this.getRandomInt(1, 100);
            let reward = rewardTypes.find(r => randomNum >= r.range_min && randomNum <= r.range_max);

            if (!reward) {
                if (winCount <= 2) {
                    let attempts = 0;
                    const MAX_ATTEMPTS = 1000;
                    while (attempts < MAX_ATTEMPTS) {
                        randomNum = this.getRandomInt(1, 100);
                        reward = rewardTypes.find(r => randomNum >= r.range_min && randomNum <= r.range_max);
                        attempts++;
                        if (reward) {
                            break;
                        }
                    }
                } else {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '未中奖', {});
                }
            }

            // UPDATE remain count in Redis
            const remainKey = `REWARD_REMAIN_${reward.id}`;
            const remainCount = await this.redisHelper.decrementValue(remainKey);
            if (parseInt(remainCount || '0') < 0) {
                // Out of stock, revert back
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '红包已领完，请等待下一个红包雨到来', {});
            }

            let masonic_fund = 0;
            let balance_fund = 0;
            let referral_fund = 0;
            let gold_fund = 0;
            let gold_gram = 0;
            let authorize_letter_amount = 0;
            if (reward.id == 1) {
                // 共济基金
                masonic_fund = this.getRandomInt(reward.amount_min, reward.amount_max);
            } else if(reward.id == 2) {
                // 上合战略黄金持有克数
                gold_gram = this.getRandomInt(reward.amount_min, reward.amount_max);
            } else if (reward.id == 3) {
                // 余额
                balance_fund = this.getRandomInt(reward.amount_min, reward.amount_max);
            } else if(reward.id == 6) {
                // 上合组织中国区授权书
                authorize_letter_amount = 100; // Fixed amount
            } else if (reward.id == 7) {
                // 上合战略储备黄金券
                gold_fund = this.getRandomInt(reward.amount_min, reward.amount_max);
            } else if (reward.id == 8) {
                // 推荐金提取券
                referral_fund = this.getRandomInt(reward.amount_min, reward.amount_max);
            }

            const data = {
                user_id: userId,
                reward_id: reward.id,
                reward_remain_count: reward.remain_count,
                title: reward.title,
                total_reward: winCount + 1,
                limit: winLimit,
                masonic_fund: masonic_fund,
                balance_fund: balance_fund,
                referral_fund: referral_fund,
                gold_fund: gold_fund,
                gold_gram: gold_gram,
                authorize_letter_amount: authorize_letter_amount
            }
            await this.redisHelper.setValue(`UID_${userId}_reward`, JSON.stringify(data), 5 * 60); // 5 minutes

            const QUEUE_KEY = 'QUEUE:RED_ENVELOP_POST_PROCESS';
            await this.redisHelper.rPushValue(QUEUE_KEY, JSON.stringify(data));

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[GENERATE_RED_ENVELOP][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GET_RED_ENVELOP = async (req, res) => {
        return MyResponse(res, this.ResCode.SUCCESS.code, true, '领取成功！5分钟后可以在道具里面查看', {});

        const userId = req.user_id;
        const lockKey = `lock:get-red-envelope:${userId}`;

        try {

            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            const redLocked = await this.redisHelper.setLock(lockKey, 1, 1);
            if (redLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            /* ===============================
            * TIME WINDOW CHECK
            * =============================== */
            const now = new Date();
            const minutes = now.getMinutes();
            if (minutes > 15) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '时间已超时', {});
            }

            const locked = await this.redisHelper.setLock(`LOCK_GET_RED_ENVELOP_${userId}`, 1, 300); // 5 minutes lock
            if (!locked) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已领取过该红包', {});
            }

            /* ===============================
            * LOAD GENERATED REWARD
            * =============================== */
            let rewardCache  = await this.redisHelper.getValue(`UID_${userId}_reward`);
            if (!rewardCache) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '红包已过期', {});
            }
            const reward = JSON.parse(rewardCache);
            if (reward.id == 5) {
                return MyResponse(res, this.ResCode.SUCCESS.code, false, '未中奖，请下次再试', {});
            }

            const masonic_fund = reward.masonic_fund;
            const balance_fund = reward.balance_fund;
            const referral_fund = reward.referral_fund;
            const gold_fund = reward.gold_fund;
            const gold_gram = reward.gold_gram;
            const authorize_letter_amount = reward.authorize_letter_amount;
            const user = await User.findByPk(userId, { 
                attributes: ['id', 'masonic_fund', 'balance', 'relation'], 
            });

            const obj = {
                user_id: userId,
                relation: user.relation,
                reward_id: reward.reward_id,
                amount: 0
            }
            if (reward.reward_id == 1) {
                obj.amount = masonic_fund;
                obj.before_amount = user.masonic_fund;
                obj.is_used = 1;
                obj.after_amount = parseFloat(user.masonic_fund) + parseFloat(masonic_fund);
                obj.from_where = `红包雨 共济基金 获得${masonic_fund}元`;
            } else if (reward.reward_id == 2) {
                obj.amount = gold_gram;
                const now = new Date();
                const validUntil = new Date(now);
                validUntil.setMonth(validUntil.getMonth() + 3);
                obj.validedAt = validUntil;
                obj.from_where = `红包雨 上合战略储备黄金券 获得${gold_gram}克`;
            } else if (reward.reward_id == 3) {
                obj.amount = balance_fund;
                obj.before_amount = user.balance;
                obj.is_used = 1;
                obj.after_amount = parseFloat(user.balance) + parseFloat(balance_fund);
                obj.from_where = `红包雨 余额 获得${balance_fund}元`;
            } else if (reward.reward_id == 6) {
                obj.amount = authorize_letter_amount;
                obj.from_where = `红包雨 上合组织中国区授权书 获得${authorize_letter_amount}`;
            } else if (reward.reward_id == 8) {
                obj.amount = referral_fund;
                obj.from_where = `红包雨 推荐金提取券 获得${referral_fund}元`;
            } else if (reward.reward_id == 7) {
                obj.amount = gold_fund;
                obj.from_where = `红包雨 上合战略储备黄金券 获得${gold_fund}克`;
                const now = new Date();
                const validUntil = new Date(now);
                validUntil.setMonth(validUntil.getMonth() + 3);
                obj.validedAt = validUntil;
            }

            let t;
            try {
                t = await db.transaction();
                
                await RewardRecord.create(obj, { transaction: t });

                if (masonic_fund > 0) {
                    await user.increment({ masonic_fund: masonic_fund }, { transaction: t });
                } else if (balance_fund > 0) {
                    await CashFlow.create({
                        user_id: user.id,
                        relation: user.relation,
                        wallet_type: 2,
                        model: 'RewardRecord',
                        type: '红包雨奖励',
                        amount: balance_fund,
                        before_amount: user.balance,
                        after_amount: Number(user.balance) + Number(balance_fund),
                        flow_status: 'IN'
                    }, { transaction: t });

                    await user.increment({ balance: balance_fund, masonic_fund: -balance_fund }, { transaction: t });
                }
                if (reward.total_reward == reward.limit) {
                    await user.update({ can_get_red_envelop: 0 }, { transaction: t });
                }

                // Set flag for reward 6 to prevent duplicate wins
                if (reward.reward_id == 6) {
                    await user.update({ have_reward_6: 1 }, { transaction: t });
                }
                
                reward.remain_count = reward.reward_remain_count - 1;
                let rewardTypes = await this.redisHelper.getValue('reward_types');
                if (rewardTypes) {
                    rewardTypes = JSON.parse(rewardTypes);
                } else {
                    rewardTypes = await RewardType.findAll({});
                }
                const currentRewardIndex = rewardTypes.findIndex(r => r.id == reward.reward_id);
                rewardTypes[currentRewardIndex].remain_count = reward.remain_count;
                await this.redisHelper.setValue('reward_types', JSON.stringify(rewardTypes));

                const todayKey = `WIN_COUNT_${userId}_${moment().format('YYYYMMDD')}`;
                // Expiry at midnight
                const now = new Date();
                const expireAt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
                const ttlInSeconds = Math.floor((expireAt - now) / 1000);
                await this.redisHelper.setValue(todayKey, String(reward.total_reward), ttlInSeconds);
                
                await t.commit();
            } catch (error) {
                errLogger(`[GET_RED_ENVELOP][DB Transaction Error]
                    name: ${error.name}
                    message: ${error.message}
                    sql: ${error.sql || 'N/A'}
                    stack: ${error.stack}
                `);
                // Only rollback if transaction exists and hasn't been committed
                if (t && !t.finished) {
                    try {
                        await t.rollback();
                    } catch (rollbackError) {
                        errLogger(`[GET_RED_ENVELOP][Rollback Error][${userId}]: ${rollbackError.stack}`);
                    }
                }
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '当前红包已领取完，请关注下一轮活动', {});
            }

            // Clean up Redis key after successful commit (outside transaction block)
            try {
                await this.redisHelper.deleteKey(`UID_${userId}_reward`);
            } catch (redisError) {
                // Log but don't fail the response since DB transaction is already committed
                errLogger(`[GET_RED_ENVELOP][Redis cleanup error][${userId}]: ${redisError.stack}`);
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '收红包成功', {});
        } catch (error) {
            errLogger(`[GET_RED_ENVELOP][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    RANKS = async (req, res) => {
        try {
            const ranks = await Rank.findAll({
                attributes: ['id', 'pic', 'name', 'point', 'number_of_impeach', 'allowance']
            });

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', ranks);
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    REQUEST_NEXT_RANK = async (req, res) => {
        try {
            const user = await User.findByPk(req.user_id, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'serial_number', 'rank_id', 'political_vetting_status', 'rank_point']
            });
            if (user.political_vetting_status !== 'APPROVED') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '未通过', {});
            }
            if (!user.kyc || user.kyc.status !== 'APPROVED') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }

            const ranks = await Rank.findAll({
                attributes: ['id', 'name', 'point'],
                order: [['id', 'ASC']]
            });

            const currentRankIndex = ranks.findIndex(r => r.id === user.rank_id);
            const nextRank = ranks.find(r => r.point > ranks[currentRankIndex].point);
            if (!nextRank) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '已达到最高军衔', {});
            }
            if (user.rank_point < nextRank.point) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '需要更多邀请函', {});
            }
            if (nextRank.point == 0 && nextRank.id != 2) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '暂时不能升级', {});
            }

            const obj = { rank_id: nextRank.id }
            if (nextRank.id == 3) {
                // Start employ
                obj.startEmployed = new Date();
            }

            const t = await db.transaction();
            try {
                await user.update(obj, { transaction: t });
                await RankHistory.create({ rank_id: nextRank.id, user_id: user.id }, { transaction: t });
                await t.commit();
            } catch (error) {
                console.log(error);
                errLogger(`[REQUEST_NEXT_RANK]: ${error.stack}`);
                await t.rollback();
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '操作失败', {});
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '升级成功', { new_rank: { id: nextRank.id, name: nextRank.name } });
        } catch (error) {
            errLogger(`[REQUEST_NEXT_RANK][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    DOWNLINE_CHILD_3_LEVEL = async (req, res) => {
        try {
            const userId = req.user_id;

            const me = await User.findByPk(userId, { attributes: ['id', 'relation'] });
            const users = await User.findAll({
                where: {
                    relation: { [Op.like]: `${me.relation}/%` }
                },
                attributes: ['id', 'name', 'relation']
            });
            const childrenIds = [];
            for (const u of users) {
                const relSplited = u.relation.split('/').filter(v => v);
                // Get index of userId
                const userIdIndex = relSplited.indexOf(String(userId));
                // Remove all before and including userId
                const downlineAfterUser = relSplited.slice(userIdIndex + 1);
                // Get first 3 level only
                const first3Level = downlineAfterUser.slice(0, 3);
                childrenIds.push(...first3Level);
            }
            const uniqueChildrenIds = [...new Set(childrenIds)];
            const children = [];
            for (let i = 0; i < uniqueChildrenIds.length; i++) {
                const findIndex = users.findIndex(u => u.id == uniqueChildrenIds[i]);
                if (findIndex != -1) {
                    children.push({
                        id: users[findIndex].id,
                        name: users[findIndex].name
                    });
                }
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', children);
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    IMPEACH_CHILD = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }
            const { child_id, impeach_type, reason } = req.body;
            const userId = req.user_id;

            const parent = await User.findByPk(userId, { attributes: ['id', 'relation'] });

            const child = await User.findOne({
                include: {
                    model: User,
                    as: 'parent',
                    attributes: ['id', 'rank_id'],
                },
                where: { id: child_id, parent_id: parent.id },
                attributes: ['id']
            });
            if (!child) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '直属下级无效', {});
            }
            const rank = await Rank.findByPk(child.parent.rank_id, { attributes: ['number_of_impeach'] });
            if (rank.number_of_impeach == 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '暂时不能弹劾', {});
            }

            const checkImpeach = await Impeachment.findOne({
                where: {
                    parent_id: parent.id,
                    child_id: child_id,
                    status: 'PENDING'
                },
                attributes: ['id']
            });
            if (checkImpeach) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '已弹劾', {});
            }

            // Check Total Impeach this month
            const now = new Date();
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
            const totalImpeach = await Impeachment.count({
                where: {
                    parent_id: parent.id,
                    child_id: child_id,
                    createdAt: {
                        [Op.between]: [startOfMonth, endOfMonth]
                    }
                },
            });
            if (totalImpeach > rank.number_of_impeach) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '本月已达到最高弹劾数', {});
            }

            await Impeachment.create({
                relation: parent.relation,
                parent_id: parent.id,
                child_id: child_id,
                type: impeach_type,
                status: 'PENDING',
                remark: reason
            });

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '弹劾成功', {});
        } catch (error) {
            errLogger(`[IMPEACH_CHILD][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    IMPEACH_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            let conditions = {
                parent_id: userId,
            };

            const { rows, count } = await Impeachment.findAndCountAll({
                include: {
                    model: User,
                    as: 'child',
                    attributes: ['name']
                },
                where: conditions,
                attributes: ['id', 'type', ['remark', 'reason'], 'status', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset
            });

            const data = {
                impeachs: rows,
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

    ALLOWANCE_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await Allowance.findAndCountAll({
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    TICKET_LIST = async (req, res) => {
        try {
            const tickets = await Ticket.findAll({ attributes: ['id', 'name', 'price'] });

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', tickets);
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    EXCHANGE_ALLOWANCE = async (req, res) => {
        const lockKey = `lock:exchange_allowance:${req.user_id}`;
        let redisLocked = false;

        try {
             /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            const userId = req.user_id;
            const ticketId = req.params.id;

            const ticket = await Ticket.findByPk(ticketId ?? 0, { attributes: ['id', 'price'] });
            if (!ticket) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到信息', {});
            }

            const t = await db.transaction();
            try {
                const user = await User.findByPk(userId, { 
                    attributes: ['id', 'relation', 'freeze_allowance'],
                    transaction: t
                });
                if (ticket.price > user.freeze_allowance) {
                    throw new Error('预压津贴不足');
                }
                
                await user.increment({ freeze_allowance: -ticket.price }, { transaction: t });
                await TicketRecord.create({
                    relation: user.relation,
                    user_id: userId,
                    ticket_id: ticket.id,
                    price: ticket.price,
                }, { transaction: t });
                await t.commit();

                return MyResponse(res, this.ResCode.SUCCESS.code, true, '兑换成功', {});

            } catch (error) {
                errLogger(`[EXCHANGE_ALLOWANCE][${req.user_id}]: ${error.stack}`);
                await t.rollback();
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, error.message || this.ResCode.DB_ERROR.msg, {});
            }
        } catch (error) {
            errLogger(`[EXCHANGE_ALLOWANCE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    EXCHANGE_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await TicketRecord.findAndCountAll({
                include: {
                    model: Ticket,
                    as: 'ticket',
                    attributes: ['name']
                },
                where: { user_id: userId },
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset
            });

            const data = {
                records: rows,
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

    INHERIT_OWNER = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const { inherit_account, description, prove_url } = req.body;
            const userId = req.user_id;
            const user = await User.findByPk(userId, { attributes: ['id', 'relation'] });

            const inheritance = await User.findOne({ where: { phone_number: inherit_account } }, { attributes: ['id'] });
            if (!inheritance) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '未找到账号', {});
            }

            let owner = await InheritOwner.findOne({
                where: { user_id: user.id, inherit_account: inherit_account },
                attributes: ['id']
            });
            if (owner) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已转让', {});
            }

            const t = await db.transaction();
            try {
                owner = await InheritOwner.create({
                    relation: user.relation,
                    user_id: user.id,
                    inherit_account: inherit_account,
                    description: description,
                    prove: prove_url,
                    status: 'PENDING'
                }), { transaction: t };
                await user.update({ status: 0 }, { transaction: t });
                await this.redisHelper.deleteKey(`user_token_${userId}`);
                await t.commit();
            } catch (error) {
                await t.rollback();
                errLogger(`[UPLOAD_INHERITANCE_PROVE][${userId}]: ${error.stack}`);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '转让失败', {});
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '转让成功', { id: owner.id });
        } catch (error) {
            errLogger(`[INHERIT_OWNER][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    UPLOAD_INHERITANCE_PROVE = async (req, res) => {
        try {
            req.uploadDir = `./uploads/inheritance`;

            const upload = require('../../middlewares/UploadInheritProve');
            upload(req, res, async (err) => {
                if (err instanceof multer.MulterError) {
                    if (err.code == 'LIMIT_FILE_SIZE') {
                        return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '文件过大', { allow_size: '10MB' });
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

                // Upload to AliOSS
                const dir = 'uploads/inheritance/';
                const fileName = req.file.filename;
                const localFile = path.resolve(__dirname, `../../../uploads/inheritance/${fileName}`);
                const { success, result } = await this.OSS.PUT(dir, fileName, localFile);
                if (success) {
                    return MyResponse(res, this.ResCode.SUCCESS.code, true, '上传成功', { url: result.url });
                } else {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '上传失败', {});
                }
            })
        } catch (error) {
            errLogger(`[UPLOAD_INHERITANCE_PROVE]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    EARN_SUMMARY = async (req, res) => {
        try {
            const userId = req.user_id;
            const user = await User.findByPk(userId, { attributes: ['id', 'earn'] });

            const today = new Date();

            // Yesterday Interest
            const startOfYesterday = new Date(today);
            startOfYesterday.setDate(today.getDate() - 1);
            startOfYesterday.setHours(0, 0, 0, 0);
            const endOfYesterday = new Date(today);
            endOfYesterday.setDate(today.getDate() - 1);
            endOfYesterday.setHours(23, 59, 59, 999);

            const yesterdayInterest = await Interest.findOne({
                where: {
                    user_id: userId,
                    createdAt: {
                        [Op.between]: [startOfYesterday, endOfYesterday]
                    }
                },
                attributes: ['amount']
            });

            // The day before yesterday Interest
            const startOfBeforeYesterday = new Date(today);
            startOfBeforeYesterday.setDate(today.getDate() - 2);
            startOfBeforeYesterday.setHours(0, 0, 0, 0);
            const endOfBeforeYesterday = new Date(today);
            endOfBeforeYesterday.setDate(today.getDate() - 2);
            endOfBeforeYesterday.setHours(23, 59, 59, 999);

            const beforeYesterdayInterest = await Interest.findOne({
                where: {
                    user_id: userId,
                    createdAt: {
                        [Op.between]: [startOfYesterday, endOfYesterday]
                    }
                },
                attributes: ['amount']
            });

            const totalInterest = await Interest.sum('amount', { where: { user_id: userId } });
            const yearInterestRate = (await this.redisHelper.getValue('earn_interest_rate_per_year')) || 0;
            const estimatedYearInterest = (user.earn * yearInterestRate * 0.01).toFixed(2);

            const beforeYesterdayInterestAmount = beforeYesterdayInterest ? Number(beforeYesterdayInterest.amount) : 0;


            const data = {
                rate: Number(yearInterestRate),
                total_earn: Number(user.earn),
                estimated_interest_per_year: Number(estimatedYearInterest),
                yesterday_interest: yesterdayInterest ? Number(yesterdayInterest.amount) : 0,
                yesterday_interest_percent: 0,
                total_interest: totalInterest ? Number(totalInterest) : 0
            }

            const interestDiff = ((data.yesterday_interest - beforeYesterdayInterestAmount) / data.yesterday_interest) * 100;
            data.yesterday_interest_percent = interestDiff ? Number(interestDiff) : 0;

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            console.log(error)
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    EARN_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            let yearInterestRate = await this.redisHelper.getValue('earn_interest_rate_per_year');
            if (!yearInterestRate) {
                const rate = await Config.findOne({ where: { type: 'earn_interest_rate_per_year' }, attributes: ['val'] });
                yearInterestRate = rate.val;
                await this.redisHelper.setValue('earn_interest_rate_per_year', yearInterestRate);
            }

            const user = await User.findByPk(userId, { attributes: ['earn'] });
            const yesterdayEarn = await Interest.findOne({
                where: { user_id: userId },
                attributes: ['id', 'amount'],
                order: [['id', 'DESC']],
                limit: 1
            });
            const totalInterest = await Interest.sum('amount', {
                where: { user_id: userId }
            });
            const estimatedEarn = new Decimal(user.earn)
                .times(yearInterestRate)
                .times(0.01)
                .toNumber();

            const { rows, count } = await Transfer.findAndCountAll({
                where: {
                    user_id: userId,
                    wallet_type: {
                        [Op.in]: [2, 7]
                    },
                    from: {
                        [Op.in]: [2, 7]
                    },
                    to: {
                        [Op.in]: [2, 7]
                    }
                },
                attributes: ['id', 'amount', 'from', 'to', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset
            });

            const data = {
                yesterday_earn: Number(yesterdayEarn ? yesterdayEarn.amount : 0),
                estimated_earn: Number(estimatedEarn),
                total_interest: Number(totalInterest ?? 0),
                total_earn: Number(user.earn),
                earns: rows,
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

    MASONIC_FUND = async (req, res) => {
        try {
            const masonicFund = await this.redisHelper.getValue(`masonic_fund_summary_${req.user_id}`);
            if (masonicFund) {
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', JSON.parse(masonicFund));
            }

            // const totalRegister = await User.count({ where: { type: 2 } });
            let totalRegister = await this.redisHelper.getValue('TOTAL_REGISTERED_USER_COUNT');
            if (!totalRegister) {
                totalRegister = await User.count({ where: { type: 2 } });
                await this.redisHelper.setValue('TOTAL_REGISTERED_USER_COUNT', String(totalRegister), 600); // 10 minutes
            }
            const user = await User.findByPk(req.user_id, { attributes: ['id', 'masonic_fund', 'phone_number'] });

            const participantCount = (await this.redisHelper.getValue('MASONIC_FUND_PARTICIPANT_COUNT') || 0);
            const ReteriverCount = (await this.redisHelper.getValue('MASONIC_FUND_RETRIEVER_COUNT') || 0);

            const data = {
                fund: Number(user.masonic_fund),
                total_participant: Number(totalRegister * 111) + Number(participantCount) + 10300000 + 8000000,
                total_retreiver: Number(totalRegister * 27) + Number(ReteriverCount) + 5050000 + 5000000,
            }

            await this.redisHelper.setValue(`masonic_fund_summary_${req.user_id}`, JSON.stringify(data), 600); // 10 minutes

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            console.log(error);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GET_MASONIC_FUND = async (req, res) => {
        try {
            const userId = req.user_id;
            const user = await User.findByPk(userId, { attributes: ['id', 'relation', 'balance', 'rank_id', 'masonic_fund', 'have_reward_6', 'reward_6_from_where'] });
            
            if (!Number(user.have_reward_6)) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请获取上合组织各国授权书后重试', {});
            }

            // const fundHistory = await MasonicFundHistory.findOne({
            //     where: { 
            //         user_id: userId, 
            //         status: 'PENDING' 
            //     },
            //     attributes: ['id']
            // });
            // // Check existing pending fund history
            // if (!fundHistory) {
            //     await MasonicFundHistory.create({
            //         relation: user.relation,
            //         user_id: userId,
            //         amount: 100,
            //         status: 'APPROVED'
            //     });
            // }

            // return MyResponse(res, this.ResCode.SUCCESS.code, true, `请添加官方专属联系人员激活授权书领取`, {});

            const reward = await RewardRecord.findOne({
                where: { user_id: userId, reward_id: 6, is_used: 0 },
                attributes: ['id', 'amount']
            });
            if (!reward) {
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '「上合组织各国授权书」已使用!', {});
            }

            const t = await db.transaction();
            try {
                await MasonicFundHistory.create({
                    relation: user.relation,
                    user_id: userId,
                    amount: reward.amount,
                    status: 'APPROVED'
                }, { transaction: t });
                await reward.update({ is_used: 1 }, { transaction: t });
                
                await CashFlow.create({
                    relation: user.relation,
                    user_id: userId,
                    wallet_type: 2,
                    model: 'MasonicFundHistory',
                    amount: reward.amount,
                    before_amount: Number(user.balance),
                    after_amount: Number(reward.amount) + Number(user.balance),
                    type: '使用上合组织中国区授权书',
                    flow_status: 'IN',
                }, { transaction: t });

                await user.increment({ balance: Number(reward.amount), masonic_fund: -Number(reward.amount) }, { transaction: t })
                
                await t.commit();

                return MyResponse(res, this.ResCode.SUCCESS.code, true, `恭喜您成功使用「上合组织成员国授权书」，已成功领取 ${Number(reward.amount)} 元奖励！`, {});
            } catch (error) {
                errLogger(`[GET_MASONIC_FUND][${req.user_id}]: ${error.stack}`);
                await t.rollback();
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, this.ResCode.DB_ERROR.msg, {});
            }
        } catch (error) {
            errLogger(`[GET_MASONIC_FUND][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GET_BANNER = async (req, res) => {
        try {
            let banners = await this.redisHelper.getValue('home_banners');
            if (banners) {
                banners = JSON.parse(banners);
            } else {
                banners = await Banner.findAll({ attributes: ['id', 'pic'], useMaster: true });
                await this.redisHelper.setValue('home_banners', JSON.stringify(banners));
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', banners)
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GOLD_PRICE = async (req, res) => {
        try {
            const userId = req.user_id;
            const user = await User.findByPk(userId, { attributes: ['id', 'gold', 'relation'] });

            let groupGoldCount = await this.redisHelper.getValue(`gold_price_group_count_${userId}`);
            if (!groupGoldCount) {
                groupGoldCount = await User.sum('gold', {
                    where: {
                        relation: {
                            [Op.like]: `${user.relation}/%`
                        }
                    }
                });
                await this.redisHelper.setValue(`gold_price_group_count_${userId}`, groupGoldCount, 600); // 10 minutes
            }

            let latestPrice = await this.redisHelper.getValue('gold_price_latest');
            if (latestPrice) {
                latestPrice = JSON.parse(latestPrice);
            } else {
                latestPrice = await GoldPrice.findOne({
                    attributes: ['price', 'reserve_price'],
                    order: [['id', 'DESC']],
                    limit: 1,
                });
                await this.redisHelper.setValue('gold_price_latest', JSON.stringify(latestPrice), 300); // 5 minutes
            }

            let data = {
                realtime_price: 0,
                reserve_price: 0,
                personal_gold_count: 0,
                personal_gold_amount: 0,
                group_gold_count: groupGoldCount ?? 0,
                group_gold_amount: 0,
                realtime_chart: [],
                reserve_chart: []
            }
            if (!latestPrice) {
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
            }
            data.realtime_price = Number(latestPrice.price);
            data.reserve_price = Number(latestPrice.reserve_price);
            data.personal_gold_count = Number(user.gold);
            data.personal_gold_amount = Number(data.personal_gold_count * data.reserve_price);
            data.group_gold_amount = Number(data.group_gold_count * data.reserve_price);

            let lastSevenPrice = await this.redisHelper.getValue('gold_price_last_seven');
            if (lastSevenPrice) {
                lastSevenPrice = JSON.parse(lastSevenPrice);
            } else {
                lastSevenPrice = await GoldPrice.findAll({
                    attributes: ['price', 'reserve_price', 'createdAt'],
                    order: [['id', 'DESC']],
                    limit: 7,
                })
                await this.redisHelper.setValue('gold_price_last_seven', JSON.stringify(lastSevenPrice), 1800); // 30 minutes
            }

            data.realtime_chart = lastSevenPrice.map(g => {
                return { price: g.price, date: g.createdAt }
            }).reverse();
            data.reserve_chart = lastSevenPrice.map(g => {
                return { price: g.reserve_price, date: g.createdAt }
            }).reverse();

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[GOLD_PRICE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    BUY_GOLD = async (req, res) => {
        const lockKey = `lock:buy_gold:${req.user_id}`;
        let redisLocked = false;

        try {
            return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂未开放', {});

            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }
            
            const userId = req.user_id;
            const latestPrice = await GoldPrice.findOne({
                attributes: ['price'],
                order: [['id', 'DESC']],
                limit: 1,
            });
            if (!latestPrice) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '黄金价格未设置', {});
            }

            if (parseFloat(latestPrice.price) <= 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '黄金价格未设置!', {});
            }

            const { gold_count } = req.body;
            const totalConsume = gold_count * parseFloat(latestPrice.price);

            const t = await db.transaction();
            try {
                const user = await User.findByPk(userId, {
                    attributes: ['id', 'relation', 'reserve_fund', 'gold'],
                    transaction: t 
                });
                if (totalConsume > parseFloat(user.reserve_fund)) {
                    throw new Error('储备金不足');
                }

                await UserGoldPrice.create({
                    relation: user.relation,
                    user_id: userId,
                    type: 1,
                    gold_count: gold_count,
                    amount: Number(totalConsume),
                    before_amount: Number(user.reserve_fund),
                    after_amount: Number(parseFloat(user.reserve_fund) - totalConsume)
                }, { transaction: t });

                await CashFlow.create({
                    relation: user.relation,
                    user_id: userId,
                    wallet_type: 1,
                    model: 'UserGoldPrice',
                    type: '买入黄金',
                    amount: Number(totalConsume),
                    before_amount: Number(user.reserve_fund),
                    after_amount: Number(user.reserve_fund) - Number(totalConsume),
                    flow_status: 'OUT'
                }, { transaction: t });

                await user.increment({ reserve_fund: -totalConsume, gold: gold_count }, { transaction: t });

                await t.commit();
            } catch (error) {
                errLogger(`[BUY_GOLD][${req.user_id}]: ${error.stack}`);
                await t.rollback();
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, error.message || this.ResCode.DB_ERROR.msg, {});
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '买入成功', {});
        } catch (error) {
            errLogger(`[BUY_GOLD][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    SELL_GOLD = async (req, res) => {
        try {
            return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂未开放', {});

            const userId = req.user_id;
            const user = await User.findByPk(userId, { attributes: ['id', 'relation', 'reserve_fund', 'gold'] });

            const latestPrice = await GoldPrice.findOne({
                attributes: ['reserve_price'],
                order: [['id', 'DESC']],
                limit: 1
            });
            if (!latestPrice) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '黄金价格未设置', {});
            }

            if (latestPrice.reserve_price <= 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '黄金价格未设置!', {});
            }

            const { gold_count } = req.body;
            if (parseFloat(gold_count) > parseFloat(user.gold_count)) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '黄金数量不足', {});
            }
            const totalReserve = gold_count * parseFloat(latestPrice.reserve_price);

            const t = await db.transaction();
            try {
                await UserGoldPrice.create({
                    relation: user.relation,
                    user_id: userId,
                    type: 2,
                    gold_count: gold_count,
                    amount: Number(totalReserve),
                    before_amount: Number(user.reserve_fund),
                    after_amount: Number(parseFloat(user.reserve_fund) + totalReserve)
                }, { transaction: t });

                await CashFlow.create({
                    relation: user.relation,
                    user_id: userId,
                    wallet_type: 1,
                    model: 'UserGoldPrice',
                    type: '卖出黄金',
                    amount: Number(totalReserve),
                    before_amount: Number(user.reserve_fund),
                    after_amount: Number(user.reserve_fund) + Number(totalReserve),
                    flow_status: 'IN'
                }, { transaction: t });

                await user.increment({ reserve_fund: parseFloat(totalReserve), gold: -parseFloat(gold_count) }, { transaction: t });

                await t.commit();
            } catch (error) {
                errLogger(`[SELL_GOLD][${req.user_id}]: ${error.stack}`);
                await t.rollback();
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, this.ResCode.DB_ERROR.msg, {});
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '卖出成功', {});
        } catch (error) {
            errLogger(`[SELL_GOLD][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    EXCHANGE_GOLD_BY_GOLD_COUPON = async (req, res) => {
        const lockKey = `lock:exchange_gold_by_gold_coupon:${req.user_id}`;
        let redisLocked = false;

        try {
            return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '黄金券到可用期后，将自动转入”个人黄金“', {});

            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            const userId = req.user_id;
            const id = req.params.id;

            const t = await db.transaction();
            try {
                const rewardRecord = await RewardRecord.findOne({
                    where: {
                        id: id,
                        user_id: userId,
                        reward_id: {
                            [Op.in]: [2, 7]
                        },
                        is_used: 0,
                    },
                    attributes: ['id', 'amount', 'validedAt', 'is_moved_to_total_gold_count'],
                    transaction: t
                });

                if (!rewardRecord) {
                    throw new Error('黄金券无效');
                }
                if (new Date(rewardRecord.validedAt) > new Date()) {
                    throw new Error('未到兑换实体黄金时间！请耐心等待');
                }
                if (rewardRecord.is_moved_to_total_gold_count) {
                    throw new Error('黄金券已兑换过实体黄金');
                }
                const user = await User.findByPk(userId, { 
                    attributes: ['id', 'gold'],
                    transaction: t 
                });
                
                await rewardRecord.update({ is_used: 1, description: '转为黄金' }, { transaction: t });
                await user.increment({ gold: rewardRecord.amount }, { transaction: t });

                await t.commit();

                return MyResponse(res, this.ResCode.SUCCESS.code, true, '兑换实体黄金成功', {});
            } catch (error) {
                errLogger(`[EXCHANGE_GOLD_BY_GOLD_COUPON][${req.user_id}]: ${error.stack}`);
                await t.rollback();
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, error.message || '兑换实体黄金失败', {});
            }
        } catch (error) {
            errLogger(`[EXCHANGE_GOLD_BY_GOLD_COUPON][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    EXCHANGE_BALANCE_BY_GOLD_COUPON = async (req, res) => {
        const lockKey = `lock:exchange_balance_by_gold_coupon:${req.user_id}`;
        let redisLocked = false;

        try {

            return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '黄金券到可用期后，将自动转入”个人黄金“', {});

            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            const userId = req.user_id;
            const id = req.params.id;

            const goldPrice = await GoldPrice.findOne({
                attributes: ['id', 'reserve_price'],
                order: [['id', 'DESC']],
            });

            if (!goldPrice) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '暂时不能提取！请耐心等待', {});
            }

            const t = await db.transaction();
            try {
                const rewardRecord = await RewardRecord.findOne({
                    where: { 
                        id: id, 
                        user_id: userId, 
                        reward_id: {
                            [Op.in]: [2, 7]
                        }, 
                        is_used: 0 
                    },
                    attributes: ['id', 'amount', 'validedAt', 'is_moved_to_total_gold_count'],
                    transaction: t
                });

                if (!rewardRecord) {
                    throw new Error('黄金券无效');
                }
                if (new Date(rewardRecord.validedAt) > new Date()) {
                    throw new Error('未到提取时间！请耐心等待');
                }
                if (rewardRecord.is_moved_to_total_gold_count) {
                    throw new Error('黄金券已兑换过实体黄金');
                }

                const amount = new Decimal(rewardRecord.amount * goldPrice.reserve_price)
                    .times(80) // 80% [八折兑换为余额]
                    .times(0.01)
                    .toNumber();

                const user = await User.findByPk(userId, { 
                    attributes: ['id', 'relation', 'balance'],
                    transaction: t
                });
                
                await rewardRecord.update({ is_used: 1, description: `转为金额 黄金价格 ${goldPrice.reserve_price} x 80% = ${amount}` }, { transaction: t });
                
                await CashFlow.create({
                    relation: user.relation,
                    user_id: userId,
                    wallet_type: 2,
                    model: 'RewardRecord',
                    type: '使用黄金券兑换余额',
                    amount: amount,
                    before_amount: Number(user.balance),
                    after_amount: Number(amount) + Number(user.balance),
                    flow_status: 'IN',
                }, { transaction: t });

                await user.increment({ balance: Number(amount) }, { transaction: t });

                await t.commit();

                return MyResponse(res, this.ResCode.SUCCESS.code, true, '提取成功', {});
            } catch (error) {
                errLogger(`[EXCHANGE_GOLD_BY_GOLD_COUPON][${req.user_id}]: ${error.stack}`);
                await t.rollback();
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, error.message || '提取失败', {});
            }
        } catch (error) {
            errLogger(`[EXCHANGE_GOLD_BY_GOLD_COUPON][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    BUY_SELL_GOLD_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const type = parseInt(req.query.type || 0);
            const userId = req.user_id;

            let conditions = { user_id: userId };
            if (type > 0) {
                conditions.type = type;
            }

            const { rows, count } = await UserGoldPrice.findAndCountAll({
                where: conditions,
                attributes: ['id', 'gold_count', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset
            });

            const data = {
                histories: rows,
                meta: {
                    page: page,
                    perPage: perPage,
                    totalPage: count > 0 ? Math.ceil(count / perPage) : count,
                    total: count
                }
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[BUY_SELL_GOLD_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    SUPERIOR_INTERNAL_ACCOUNT = async (req, res) => {
        try {
            const userId = req.user_id;

            const user = await User.findByPk(userId, { attributes: ['id', 'relation'] });
            const relArr = user.relation.split('/').filter(id => id);
            const superiorIds = (relArr.slice(0, -1)).reverse();

            let nearestInternal = null;
            for (const id of superiorIds) {
                const superior = await User.findOne({
                    where: { id, is_internal_account: 1 },
                    attributes: ['id', 'name', 'phone_number', 'contact_info']
                });

                if (superior) {
                    nearestInternal = superior;
                    break;
                }
            }

            if (!nearestInternal) {
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', { id: 0, name: '', phone_number: '' });
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', nearestInternal);
        } catch (error) {
            errLogger(`[SUPERIOR_INTERNAL_ACCOUNT][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GOLD_SUMMARY_ = async (req, res) => {
        try {
            const userId = req.user_id;
            const user = await User.findByPk(userId, { attributes: ['id', 'gold', 'gold_interest'] });

            const totalGoldCoupon = await RewardRecord.sum('amount', {
                where: { reward_id: 7, user_id: userId, is_used: 0 },
            }) || 0;
            const GoldCouponCount = await RewardRecord.count({
                where: { reward_id: 7, user_id: userId, is_used: 0 },
            }) || 0;

            const yesterdayEarn = await GoldInterest.findOne({
                where: { user_id: userId },
                attributes: ['id', 'amount'],
                order: [['id', 'DESC']],
                limit: 1
            });

            const latestPrice = await GoldPrice.findOne({
                attributes: ['price'],
                order: [['id', 'DESC']],
            });

            const goldInAmount = new Decimal(user.gold)
                .times(latestPrice ? latestPrice.price : 0)
                .toNumber();

            const data = {
                gold: Number(user.gold),
                gold_in_amount: Number(goldInAmount),
                total_gold_interest: Number(user.gold_interest),
                total_gold_coupon: Number(totalGoldCoupon),
                gold_coupon_count: Number(GoldCouponCount),
                yesterday_gold_interest: Number(yesterdayEarn ? yesterdayEarn.amount : 0)
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GOLD_SUMMARY = async (req, res) => {
        try {
            const userId = req.user_id;
            const cacheKey = `gold_summary:${userId}`;
            const lockKey = `lock:${cacheKey}`;

            const cached = await this.redisHelper.getValue(cacheKey);
            if (cached) {
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', JSON.parse(cached));
            }

            const lockAcquired = await this.redisHelper.setLock(lockKey, '1', 5);

            if (!lockAcquired) {
                // another request is rebuilding; avoid DB stampede
                await new Promise(resolve => setTimeout(resolve, 100));

                const retryCached = await this.redisHelper.getValue(cacheKey);
                if (retryCached) {
                    return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', JSON.parse(retryCached));
                }

                // optional fallback
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', {
                    gold: 0,
                    gold_in_amount: 0,
                    total_gold_interest: 0,
                    total_gold_coupon: 0,
                    gold_coupon_count: 0,
                    yesterday_gold_interest: 0
                });
            }

            try {
                const [
                    user,
                    totalGoldCoupon,
                    goldCouponCount,
                    yesterdayEarn,
                    latestPrice
                ] = await Promise.all([
                    User.findByPk(userId, {
                        attributes: ['id', 'gold', 'gold_interest'],
                        raw: true,
                        useMaster: true
                    }),
                    RewardRecord.sum('amount', {
                        where: { reward_id: 7, user_id: userId, is_used: 0 },
                        useMaster: true
                    }),
                    RewardRecord.count({
                        where: { reward_id: 7, user_id: userId, is_used: 0 },
                        useMaster: true
                    }),
                    GoldInterest.findOne({
                        where: { user_id: userId },
                        attributes: ['id', 'amount'],
                        order: [['id', 'DESC']],
                        raw: true,
                        useMaster: true
                    }),
                    GoldPrice.findOne({
                        attributes: ['price'],
                        order: [['id', 'DESC']],
                        raw: true,
                        useMaster: true
                    })
                ]);

                const gold = Number(user?.gold || 0);
                const goldInterest = Number(user?.gold_interest || 0);
                const price = Number(latestPrice?.price || 0);

                const goldInAmount = new Decimal(gold).times(price).toNumber();

                const data = {
                    gold,
                    gold_in_amount: goldInAmount,
                    total_gold_interest: goldInterest,
                    total_gold_coupon: Number(totalGoldCoupon || 0),
                    gold_coupon_count: Number(goldCouponCount || 0),
                    yesterday_gold_interest: Number(yesterdayEarn?.amount || 0)
                };

                const ttl = 60 + Math.floor(Math.random() * 10); // jitter 60-69 sec
                await this.redisHelper.setValue(cacheKey, JSON.stringify(data), ttl);

                return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
            } finally {
                await this.redisHelper.deleteKey(lockKey);
            }

        } catch (error) {
            console.error('[GOLD_SUMMARY]', error);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GOLD_COUPON_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;

            const goldPrice = await GoldPrice.findOne({
                attributes: ['id', 'price'],
                order: [['id', 'DESC']]
            });

            if (!goldPrice) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '黄金价格未设置', {});
            }

            const coupons = await RewardRecord.findAll({
                include: {
                    model: RewardType,
                    as: 'reward_type',
                    attributes: ['id', 'title']
                },
                where: { 
                    user_id: userId, 
                    reward_id: {
                        [Op.in]: [2, 7]
                    }
                },
                attributes: ['id', 'amount', 'is_used', 'validedAt', 'createdAt'],
                order: [['id', 'DESC']]
            });

            const data = coupons.map(coupon => {
                return {
                    id: coupon.id,
                    reward: coupon.reward_type,
                    // amount: new Decimal(coupon.amount)
                    //     .times(goldPrice.price),
                    amount: Number(coupon.amount),
                    is_used: coupon.is_used,
                    validedAt: coupon.validedAt,
                    createdAt: coupon.createdAt
                }
            });

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GOLD_INTEREST_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await GoldInterest.findAndCountAll({
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset
            });

            const data = {
                interests: rows,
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

    GET_REDEMPTION_CODE = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const { code } = req.body;
            const userId = req.user_id;

            const redemptionCode = await RedemptCode.findOne({
                where: { code: code },
                attributes: ['id', 'user_id', 'code', 'amount', 'is_used', 'used_at', 'type']
            });
            if (!redemptionCode) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '兑换码不存在', {});
            }
            if (redemptionCode.is_used) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '兑换码已被使用', {});
            }
            if (userId !== redemptionCode.user_id) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '兑换码与账号不匹配', {});
            }

            const t = await db.transaction();
            try {
                await redemptionCode.update({
                    is_used: 1,
                    used_at: new Date()
                }, { transaction: t });
                const user = await User.findByPk(userId, { 
                    attributes: ['id', 'relation', 'balance'], 
                    transaction: t,
                });
                let msg = '';
                if (redemptionCode.type === 1) {
                    // 共济基金增加（输入兑换码后，增加公济基金金额）
                    await user.increment({ masonic_fund: redemptionCode.amount }, { transaction: t });
                    msg = `兑换成功: ${redemptionCode.amount}已加到共济基金`
                
                } else if (redemptionCode.type === 2) {
                    // 共济基金发放（输入兑换码后，扣除共济基金金额，添加对应金额到余额当中）

                    await CashFlow.create({
                        relation: user.relation,
                        user_id: user.id,
                        wallet_type: 2,
                        model: 'RedemptCode',
                        type: '使用兑换码',
                        amount: redemptionCode.amount,
                        before_amount: Number(user.balance),
                        after_amount: Number(user.balance) + Number(redemptionCode.amount),
                        flow_status: 'IN',
                    }, { transaction: t });

                    await user.increment({ masonic_fund: -redemptionCode.amount, balance: redemptionCode.amount }, { transaction: t });
                    msg = `兑换成功: ${redemptionCode.amount}已加到余额`;
                    
                } else if (redemptionCode.type === 3) {
                    // 经验值增加（输入兑换码后，增加经验值）
                    await user.increment({ rank_point: redemptionCode.amount }, { transaction: t });
                    msg = `兑换成功: ${redemptionCode.amount}已加到经验值`;
                
                } else if (redemptionCode.type === 4) {
                    // 黄金券发放（输入兑换码后，获得指定克数的黄金券）

                    const rewardType = await RewardType.findOne({
                        where: { id: 7 },
                        attributes: ['id', 'remain_count'],
                        transaction: t
                    });
                    if (!rewardType || rewardType.remain_count <= 0) {
                        throw new Error('黄金券库存不足，无法兑换');
                    }

                    const now = new Date();
                    const validUntil = new Date(now);
                    validUntil.setMonth(validUntil.getMonth() + 3);

                    const obj = {
                        user_id: user.id,
                        relation: user.relation,
                        reward_id: rewardType.id,
                        amount: redemptionCode.amount,
                        validedAt: validUntil,
                        from_where: `兑换码 获得上合战略储备黄金券${redemptionCode.amount}克`, // 兑换码兑换
                    }
                    await RewardRecord.create(obj, { transaction: t });
                    await rewardType.increment({ remain_count: -1 }, { transaction: t });
                    msg = `兑换成功: ${redemptionCode.amount}已加到黄金券`;
                } else if (redemptionCode.type === 5) {
                    // 上合组织中国区授权书
                    await RewardRecord.create({
                        user_id: user.id,
                        relation: user.relation,
                        reward_id: 6,
                        amount: redemptionCode.amount,
                        from_where: `兑换码 获得上合组织中国区授权书一张 ${redemptionCode.amount}份`, // 兑换码兑换
                    }, { transaction: t });
                    
                    msg = `兑换成功:  获得上合组织中国区授权书一张，请添加官方专属联系人员激活授权书领取`;
                }

                await t.commit();

                return MyResponse(res, this.ResCode.SUCCESS.code, true, msg, {});
            } catch (error) {
                console.log(error);
                errLogger(`[GET_REDEMPTION_CODE][${req.user_id}]: ${error.stack}`);
                await t.rollback();
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, error.message || this.ResCode.DB_ERROR.msg, {});
            }
        } catch (error) {
            console.log(error);
            errLogger(`[GET_REDEMPTION_CODE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    REWARD_HISTORY_OLD = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            // const goldPrice = await GoldPrice.findOne({
            //     attributes: ['id', 'price'],
            //     order: [['id', 'DESC']]
            // });

            const { rows, count } = await RewardRecord.findAndCountAll({
                include: {
                    model: RewardType,
                    as: 'reward_type',
                    attributes: ['id', 'title']
                },
                where: { user_id: req.user_id },
                attributes: ['id', 'amount', 'is_used', 'validedAt', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset
            });

            const formattedRows = rows.map(record => {
                let amount = Number(record.amount);
                // if (record.reward_type && (record.reward_type.id == 7 || record.reward_type.id == 2) && goldPrice) {
                //     amount = new Decimal(record.amount)
                //         .times(goldPrice.price)
                //         .toNumber();
                // }
                return {
                    id: record.id,
                    reward_type: record.reward_type,
                    amount: amount,
                    is_used: record.is_used,
                    validedAt: record.validedAt,
                    createdAt: record.createdAt
                }
            });

            const data = {
                records: formattedRows,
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

    REWARD_HISTORY = async (req, res) => {
        try {
            /* ===============================
            * PARAMS
            * =============================== */
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            /* ===============================
            * LIST QUERY (WITH JOIN)
            * =============================== */
            const rows = await RewardRecord.findAll({
                where: { 
                    user_id: userId,
                    reward_id: {
                        [Op.notIn]: [6, 11, 12, 13]
                    }
                 },
                attributes: ['id', 'amount', 'is_used', 'is_spring_festival_event', 'check_in_type', 'validedAt', 'createdAt'],
                include: [
                    {
                        model: RewardType,
                        as: 'reward_type',
                        attributes: ['id', 'title']
                    }
                ],
                order: [['id', 'DESC']],
                limit: perPage,
                offset
            });

            const formattedRows = rows.map(r => ({
                id: r.id,
                reward_type: r.reward_type,
                amount: Number(r.amount),
                is_used: r.is_used,
                is_spring_festival_event: r.is_spring_festival_event,
                check_in_type: r.check_in_type,
                validedAt: r.validedAt,
                createdAt: r.createdAt
            }));

            /* ===============================
            * COUNT QUERY (NO JOIN)
            * =============================== */
            const total = await RewardRecord.count({
                where: { user_id: userId }
            });

            const data = {
                records: formattedRows,
                meta: {
                    page,
                    perPage,
                    total,
                    totalPage: Math.ceil(total / perPage)
                }
            };

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);

        } catch (error) {
            console.error('[REWARD_HISTORY]', error);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    USE_GIFT_VOUCHER = async (req, res) => {
        try {
            const userId = req.user_id;
            const id = req.params.id;
            const giftVoucher = await RewardRecord.findOne({
                where: {
                    id: id,
                    user_id: userId,
                    reward_id: 10,
                },
                attributes: ['id', 'amount', 'is_used', 'validedAt'],
            });
            if (!giftVoucher) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '新春献礼兑换券不存在', {});
            }
            if (giftVoucher.is_used) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '新春献礼兑换券已被使用', {});
            }
            const t = await db.transaction();
            try {
                const user = await User.findByPk(userId, {
                    attributes: ['id', 'relation', 'balance', 'masonic_fund'],
                    transaction: t
                });

                await CashFlow.create({
                    relation: user.relation,
                    user_id: userId,
                    wallet_type: 2,
                    model: 'GiftVoucher',
                    type: '使用新春献礼兑换券',
                    amount: giftVoucher.amount,
                    before_amount: Number(user.balance),
                    after_amount: Number(user.balance) + Number(giftVoucher.amount),
                    flow_status: 'IN',
                }, { transaction: t });

                await giftVoucher.update({ is_used: 1 }, { transaction: t });
                await user.increment({ balance: giftVoucher.amount, masonic_fund: -giftVoucher.amount }, { transaction: t });

                await t.commit();
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '新春献礼兑换券使用成功', {});
            } catch (error) {
                await t.rollback();
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '使用新春献礼兑换券失败', {});
            }
        } catch (error) {
            errLogger(`[USE_GIFT_VOUCHER][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GET_GOLD_PACKAGES = async () => {
        try {
            let pack = await this.redisHelper.getValue('gold_gift_pack');
            if (pack) {
                pack = JSON.parse(pack);
            } else {
                pack = [
                    { 
                        id: 1, name: '和衷联储黄金初级礼包', price: 588, return_range: '4826-5324', reimbursement_rate: 70, reserve_peroid: 0,
                        description: '产品详情：该产品为上合组织2026年度首批联合储备初级黄金礼包，持有中国授权书的用户，国家将会报销70%本次黄金储备费用，报销周期为15日，储备收益预计为4826-5324元，储备收益下发时间为下个财务季。',
                        note: '注：本产品储备收益为用户持有，黄金实物储备为国家持有，用户只可获取储备收益不享有黄金实物持有权。'
                    },
                    { 
                        id: 2, name: '和衷联储黄金中级礼包', price: 1288, return_range: '19780-23256', reimbursement_rate: 70, reserve_peroid: 0, 
                        description: '产品详情：该产品为上合组织2026年度首批联合储备中级黄金礼包，持有中国授权书的用户，国家将会报销70%本次黄金储备费用，报销周期为15日，储备收益预计为19780-23256元，储备收益下发时间为下个财务季。', 
                        note: '注：本产品储备收益为用户持有，黄金实物储备为国家持有，用户只可获取储备收益不享有黄金实物持有权。' 
                    },
                    // { 
                    //     id: 3, name: '和衷联储黄金初级礼包（第二批）', price: 988, return_range: '17200-20400', reimbursement_rate: 0, reserve_peroid: 45, 
                    //     description: '产品详情：该产品为上合组织2026年度第二批联合储备初级黄金礼包，本批次礼包持有者可优先享有上合黄金券折现名额，持有中国区授权书的用户即可进行购买，礼包产品储备周期为45天，储备期间每日储备收益为1%，储备周期结束后，预计储备收益为17200-20400元，储备收益下发时间为45天。', 
                    //     note: '注：本产品储备收益为用户持有，黄金实物储备为国家持有，用户只可获取储备收益，不享有黄金实物持有权。' 
                    // },
                    // { 
                    //     id: 4, name: '和衷联储黄金中级礼包（第二批）', price: 1988, return_range: '35000-58000', reimbursement_rate: 0, reserve_peroid: 45, 
                    //     description: '产品详情：该产品为上合组织2026年度第二批联合储备中级黄金礼包，本批次礼包持有者可优先享有上合黄金券折现名额，持有中国区授权书的用户即可进行购买，礼包产品储备周期为45天，储备期间每日储备收益为1%，储备周期结束后，预计储备收益为35000-58000元，储备收益下发时间为45天。', 
                    //     note: '注：本产品储备收益为用户持有，黄金实物储备为国家持有，用户只可获取储备收益，不享有黄金实物持有权。' 
                    // },
                    // { 
                    //     id: 5, name: '和衷联储黄金高级礼包（第二批）', price: 2988, return_range: '73200-94800', reimbursement_rate: 0, reserve_peroid: 45, 
                    //     description: '产品详情：该产品为上合组织2026年度第二批联合储备高级黄金礼包，本批次礼包持有者可优先享有上合黄金券折现名额，持有中国区授权书的用户即可进行购买，礼包产品储备周期为45天，储备期间每日储备收益为1%，储备周期结束后，预计储备收益为73200-94800元，储备收益下发时间为45天。', 
                    //     note: '注：本产品储备收益为用户持有，黄金实物储备为国家持有，用户只可获取储备收益，不享有黄金实物持有权。' 
                    // },
                ];
                await this.redisHelper.setValue('gold_gift_pack', JSON.stringify(pack));
            }
            return pack;
        } catch (error) {
            return [];
        }
    }

    GOLD_GIFT_PACKAGE = async (req, res) => {
        try {
            let pack = await this.GET_GOLD_PACKAGES();
            pack = pack.map(p => ({
                id: p.id,
                name: p.name,
                price: Number(p.price),
                estimated_earn: p.return_range,
                description: p.description,
                note: p.note,
            }));

            // order by id desc
            pack = pack.sort((a, b) => b.id - a.id);

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', pack);
        } catch (error) {
            errLogger(`[GOLD_GIFT_PACKAGE][${req.user_id}]: ${error.stack}`); 
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    BUY_GOLD_PACKAGE = async (req, res) => {
        try {
            return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '产品已售罄', {});

            const id = req.params.id;
            let pack = await this.GET_GOLD_PACKAGES();
            const selectedPack = pack.find(p => p.id === parseInt(id));
            if (!selectedPack) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '礼包不存在', {});
            }

            const userId = req.user_id;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'have_reward_6', 'initial_buy_product_date']
            });
            if (!user.kyc) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            if (!Number(user.have_reward_6)) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请获取上合组织各国授权书后重试', {})
            }

            if (Number(user.reserve_fund) < selectedPack.price) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }

            if (id == 1 || id == 2) {
                // 每个产品每个用户只能购买一次。查询用户是否已经购买过该礼包
                const history = await GoldPackageHistory.findOne({
                    where: { 
                        user_id: userId,
                        package_id: selectedPack.id 
                    },
                    order: [['id', 'DESC']],
                });
                if (history) {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '每个礼包只能购买一次', {});
                }
            }

            const t = await db.transaction();
            try {
                await CashFlow.create({
                    relation: user.relation,
                    user_id: userId,
                    wallet_type: 1,
                    model: 'GoldPackagePurchase',
                    type: `购买和衷联储礼包`,
                    amount: selectedPack.price,
                    before_amount: Number(user.reserve_fund),
                    after_amount: Number(user.reserve_fund) - Number(selectedPack.price),
                    flow_status: 'OUT',
                    description: `${selectedPack.name}`,
                }, { transaction: t });

                const updates = {
                    reserve_fund: new Decimal(user.reserve_fund).minus(selectedPack.price).toNumber(),
                }
                if (!user.initial_buy_product_date) {
                    updates.initial_buy_product_date = new Date();
                }
                await user.update(updates, { transaction: t });

                await GoldPackageHistory.create({
                    relation: user.relation,
                    user_id: userId,
                    package_id: selectedPack.id,
                    price: selectedPack.price,
                    reimbursement_rate: selectedPack?.reimbursement_rate != 0 ? selectedPack.reimbursement_rate : 0,
                    reimbursement_date: selectedPack?.reimbursement_rate ? moment().add(15, 'days').format('YYYY-MM-DD HH:mm:ss') : null, // after 15 days
                    validUntil: selectedPack.reserve_peroid ? moment().add(selectedPack.reserve_peroid, 'days').format('YYYY-MM-DD HH:mm:ss') : null, // valid for X days after reimbursement starts
                    return_rate: selectedPack.return_range
                }, { transaction: t });

                const bonusArr = [10, 2, 1];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3); // remove first & last empty string (limit to 3 levels)
                commonLogger(`[BUY_GOLD_PACKAGE] Bonus Settings: LV1=${10}, LV2=${2}, LV3=${1}`);
                commonLogger(`[BUY_GOLD_PACKAGE] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(selectedPack.price)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }
                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[BUY_GOLD_PACKAGE] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);

                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'GoldPackageBonuses',
                        type: `下级购买和衷联储礼包奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                        description: `${selectedPack.name}`,
                    });
                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus
                    });
                }
                if (bonuses.length > 0) {
                    await GoldPackageBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '购买礼包成功', {});
            } catch (error) {
                console.log(error);
                await t.rollback();
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '购买礼包失败', {});
            }

        } catch (error) {
            errLogger(`[BUY_GOLD_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    REPURCHASE_PACKAGE_TRANSFER_FEE = (amount) => {
        try {
            // 转储费用暂定（当前未回购黄金券克数*980）：
            // 一万以下     300元
            // 一万-5万    588元
            // 5万-15万    1288元
            // 15万以上   1688 元

            let transferFee = 0;
            if (amount < 10000) {
                transferFee = 300;
            } else if (amount >= 10000 && amount < 50000) {
                transferFee = 588;
            } else if (amount >= 50000 && amount < 150000) {
                transferFee = 1288;
            } else {
                transferFee = 1688;
            }

            return transferFee;
        } catch (error) {
            return 0;
        }
    }

    REPURCHASE_PACKAGE_DIALOG = async (req, res) => {
        // 恭喜您获得首批黄金券折现资格，您的黄金券持有总克数为xx克，
        // 折现价格为980元/克，折现需缴纳黄金转储费用：xxx元，
        // 黄金转储费用将用于黄金券折现过程中产生的外汇消耗部分，折现开启后，您当前持有黄金券克数将在归集后由所在国统一下发入库并折现，
        // 折现后您的预计收益为：xxx元，预计15个工作日内完成折现拨款

        try {
            return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '未开放！请稍后再试', {});

            const currentDate = moment();
            const repurchaseStartDate = moment('2026-04-09 00:00:00');
            if (currentDate.isBefore(repurchaseStartDate)) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '首批黄金券折现预计在4月9日开放，15个工作日内完成折现拨款，持有和衷联储黄金礼包（第二批）的用户可获得首批折现资格，折现价格预计为980元/克', {});
            }

            const userId = req.user_id;
            const history = await GoldPackageHistory.findOne({
                where: { 
                    package_id: { [Op.in]: [3, 4, 5] }, 
                    user_id: userId ,
                },
                attributes: ['id'],
            });
            if (!history) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '购买记录不存在', {});
            }

            const goldCouponCount = await RewardRecord.sum('amount', {
                where: { 
                    user_id: userId,
                    reward_id: 7,
                    is_used: 0, // 只计算未使用的黄金券
                    createdAt: {
                        [Op.lte]: moment('2026-04-09 23:59:59', 'YYYY-MM-DD HH:mm:ss').toDate()
                    }
                },
            }) || 0;
            if (goldCouponCount <= 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您没有可折现的黄金券', {});
            }

            const goldCouponPrice = 980; // 980元/克
            const totalValue = new Decimal(goldCouponCount)
                .times(goldCouponPrice)
                .toNumber();

            const transferFee = this.REPURCHASE_PACKAGE_TRANSFER_FEE(totalValue);
            const estimatedEarn = new Decimal(totalValue)
                .minus(transferFee)
                .toNumber();

            const data = `恭喜您获得首批黄金券折现资格，您的黄金券持有总克数为${goldCouponCount}克，折现价格为980元/克，折现需缴纳黄金转储费用：${transferFee}元，黄金转储费用将用于黄金券折现过程中产生的外汇消耗部分，折现开启后，您当前持有黄金券克数将在归集后由所在国统一下发入库并折现，折现后您的预计收益为：${estimatedEarn}元，预计15个工作日内完成折现拨款`;

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', { message: data });  

        } catch (error) {
            errLogger(`[REPURCHASE_PACKAGE_DIALOG][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    REPURCHASE_PACKAGE = async (req, res) => {
        try {
            return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '未开放！请稍后再试', {});

            const currentDate = moment();
            const repurchaseStartDate = moment('2026-04-09 00:00:00');
            if (currentDate.isBefore(repurchaseStartDate)) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '首批黄金券折现预计在4月9日开放，15个工作日内完成折现拨款，持有和衷联储黄金礼包（第二批）的用户可获得首批折现资格，折现价格预计为980元/克', {});
            }

            const userId = req.user_id;
            const history = await GoldPackageHistory.findOne({
                where: { package_id: { [Op.in]: [3, 4, 5] }, user_id: userId },
                attributes: ['id'],
            });
            if (!history) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '购买记录不存在', {});
            }
            const goldCoupon = await RewardRecord.findAll({
                where: { 
                    user_id: userId,
                    reward_id: 7,
                    is_used: 0, // 只计算未使用的黄金券
                    createdAt: {
                        [Op.lte]: moment('2026-04-09 23:59:59', 'YYYY-MM-DD HH:mm:ss').toDate()
                    }
                },
                attributes: ['id', 'amount'],
            });
            if (!goldCoupon || goldCoupon.length <= 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您没有可折现的黄金券', {});
            }

            const rewardIds = goldCoupon.map(g => g.id);
            const goldCouponCount = goldCoupon.reduce((sum, g) => sum + Number(g.amount), 0);
            const goldCouponPrice = 980;
            const totalValue = new Decimal(goldCouponCount)
                .times(goldCouponPrice)
                .toNumber();
            const transferFee = this.REPURCHASE_PACKAGE_TRANSFER_FEE(totalValue);
            const estimatedEarn = new Decimal(totalValue)
                .minus(transferFee)
                .toNumber();
            
            const user = await User.findByPk(userId, { attributes: ['id', 'relation', 'reserve_fund', 'repurchase_fund'] });
            if (Number(user.reserve_fund) < transferFee) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足，无法折现', {});
            }

            const t = await db.transaction();
            try {
                await user.increment({ reserve_fund: -transferFee, repurchase_fund: totalValue }, { transaction: t });
                await RewardRecord.update({ is_used: 1, description: '折现黄金券' }, { where: { id: { [Op.in]: rewardIds } }, transaction: t });
                await GoldPackageRepurchase.create({
                    user_id: userId,
                    relation: user.relation,
                    gold_count: goldCouponCount,
                    gold_rate: 980, 
                    amount: totalValue,
                    handling_fee: transferFee,
                }, { transaction: t });
                
                await t.commit();
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '折现成功', { });
            } catch (error) {
                console.log(error);
                await t.rollback();
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '折现失败', {});
            }

        } catch (error) {
            errLogger(`[REPURCHASE_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    GOLD_PACKAGE_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            let histories = await GoldPackageHistory.findAll({
                where: { user_id: userId },
                attributes: ['id', 'package_id', 'price', 'reimbursement_rate', 'reimbursement_date', 'is_reimbursed', 'return_rate', 'validUntil', 'createdAt'],
                order: [['id', 'DESC']]
            });

            let expectedReturn = [0, 0];

            const pack = await this.GET_GOLD_PACKAGES();
            if (histories.length > 0) {
                histories = histories.map(h => {
                    const selectedPack = pack.find(p => p.id === h.package_id);
                    const splitedReturn = h.return_rate.split('-');
                    expectedReturn[0] += Number(splitedReturn[0]) || 0;
                    expectedReturn[1] += Number(splitedReturn[1]) || 0;

                    return {
                        id: h.id,
                        package_id: h.package_id,
                        package_name: selectedPack ? selectedPack.name : '',
                        price: h.price,
                        return_rate: h.reimbursement_rate,
                        return_date: h.reimbursement_date,
                        estimated_earn: h.return_rate,
                        is_reimbursed: h.is_reimbursed,
                        validUntil: h.validUntil,
                        createdAt: h.createdAt
                    }
                });
            }

            const data = {
                histories,
                expectedReturn
            }
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取礼包历史成功', data);
        } catch (error) {
            errLogger(`[GOLD_PACKAGE_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GOLD_PACKAGE_EARN_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await GoldPackageReturn.findAndCountAll({
                where: { 
                    user_id: userId,
                    package_id: { [Op.in]: [3, 4, 5] } // 储备收益 
                },
                attributes: ['id', 'package_id', 'amount', 'description', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
            });

            const pack = await this.GET_GOLD_PACKAGES();
            const formattedRows = rows.map(r => {
                const selectedPack = pack.find(p => p.id === r.package_id);
                return {
                    id: r.id,
                    package_id: r.package_id,
                    package_name: selectedPack ? selectedPack.name : '',
                    amount: Number(r.amount),
                    description: r.description,
                    createdAt: r.createdAt
                }
            });

            const data = {
                history: formattedRows,
                meta: {
                    page: page,
                    perPage: perPage,
                    totalPage: count > 0 ? Math.ceil(count / perPage) : count,
                    total: count
                }
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[GOLD_PACKAGE_EARN_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    GET_MASONIC_PACKAGES = async () => {
        try {     
            let pack = await this.redisHelper.getValue('masonic_gift_pack');
            if (pack) {
                pack = JSON.parse(pack);
            } else {
                const note = '首批共济基金发放名额预审礼包，购买后可获得首批共济基金发放预审名额，并且可激活礼包金额1%/天的预审资格用户终身特权，伞下用户参与时，用户可一次性获得分别为15%、7%、3%的推荐奖励。';
                pack = [
                    { id: 1, price: 100, note: note },
                    { id: 2, price: 300, note: note },
                    { id: 3, price: 500, note: note },
                    { id: 4, price: 1000, note: note },
                    { id: 5, price: 2000, note: note },
                    { id: 6, price: 5000, note: note },
                    { id: 7, price: 10000, note: note },
                ];

                await this.redisHelper.setValue('masonic_gift_pack', JSON.stringify(pack));
            };
            return pack;
        } catch (error) {
            return [];
        }
    }

    MASONIC_GIFT_PACKAGE = async (req, res) => {
        try {
            // let pack = await this.GET_MASONIC_PACKAGES();
            // pack = pack.map(p => ({
            //     id: p.id,
            //     price: Number(p.price),
            //     note: p.note
            // }));

            const packages = await MasonicPackage.findAll({
                where: {
                    status: {
                        [Op.ne]: 2
                    }
                },
            });

            let package_description = await this.redisHelper.getValue('masonic_package_description');
            if (!package_description) {
                const conf = await Config.findOne({ where: { type: 'masonic_package_description' } });
                package_description = conf ? conf.val : '';
                await this.redisHelper.setValue('masonic_package_description', package_description);
            }
            let package_period = await this.redisHelper.getValue('masonic_package_period');
            if (!package_period) {
                const conf = await Config.findOne({ where: { type: 'masonic_package_period' } });
                package_period = conf ? conf.val : '';
                await this.redisHelper.setValue('masonic_package_period', package_period);
            }
            let release_qty = await this.redisHelper.getValue('masonic_package_daily_release_qty');
            if (!release_qty) {
                const conf = await Config.findOne({ where: { type: 'masonic_package_daily_release_qty' } });
                release_qty = conf ? conf.val : '';
                await this.redisHelper.setValue('masonic_package_daily_release_qty', release_qty);
            }

            const data = {
                package_description: package_description,
                package_period: package_period,
                release_qty: release_qty,
                packages: packages
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[MASONIC_GIFT_PACKAGE][${req.user_id}]: ${error.stack}`); 
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    BUY_MASONIC_PACKAGE = async (req, res) => {
        const lockKey = `buy_masonic_package_${req.user_id}`;
        let redisLocked = false;

        try {
            let buyOnOff = await this.redisHelper.getValue('buy_product_on_off');
            if (!buyOnOff) {
                const conf = await Config.findOne({ where: { type: 'buy_product_on_off' }, attributes: ['val'] });
                buyOnOff = conf ? Number(conf.val) : 0;
            }
            if (Number(buyOnOff) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂不可用', {});
            }
            
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            let openPeriod = await this.redisHelper.getValue('masonic_package_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'masonic_package_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('masonic_package_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `共济礼包购买时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }                 
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `共济礼包购买时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }
            
            const mPackage = await MasonicPackage.findByPk(req.params.id, { useMaster: true });
            if (!mPackage) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '礼包不存在', {});
            }

            if (mPackage.status === 2) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '礼包已下架', {});
            }

            if (mPackage.status === 3) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '礼包已售罄', {});
            }

            if (mPackage.perchase_limit === 'DAILY' && mPackage.quantity_limit > 0) {
                const historyCount = await MasonicPackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        createdAt: {
                            [Op.between]: [moment().startOf('day').toDate(), moment().endOf('day').toDate()]
                        }
                    },
                    useMaster: true
                });
                if (historyCount >= mPackage.quantity_limit) {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '今日已购买过该礼包', {});
                }
            }

            if (mPackage.perchase_limit === 'TOTAL' && mPackage.quantity_limit > 0) {
                const historyCount = await MasonicPackageHistory.count({
                    where: {
                        package_id: mPackage.id,
                        user_id: req.user_id
                    },
                    useMaster: true
                });
                if (historyCount >= mPackage.quantity_limit) {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '该礼包已售罄', {});
                }
            }

            const userId = req.user_id;
            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'have_reward_6', 'payment_password', 'initial_buy_product_date'],
                useMaster: true
            });
            if (!user.kyc) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            let reserveAmount = Number(mPackage.price);
            let balanceAmount = 0;
            if (Number(user.reserve_fund) < Number(mPackage.price)) {
                // reserveAmount = user.reserve_fund;
                // balanceAmount = mPackage.price - user.reserve_fund;
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }
            // if (balanceAmount > 0 && Number(user.balance) < balanceAmount) {
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '合并支付-余额不足!', {});
            // }

            const t = await db.transaction();
            try {
                if (reserveAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 1,
                        model: 'MasonicPackageHistory',
                        type: `购买上合终身授权`,
                        amount: reserveAmount,
                        before_amount: Number(user.reserve_fund),
                        after_amount: Number(user.reserve_fund) - reserveAmount,
                        flow_status: 'OUT',
                        description: `${mPackage.product_name}${balanceAmount > 0 ? ' - 合并支付' : ''}`,
                    }, { transaction: t });
                }
                
                if (balanceAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 2,
                        model: 'MasonicPackageHistory',
                        type: `购买上合终身授权`,
                        amount: balanceAmount,
                        before_amount: Number(user.balance),
                        after_amount: Number(user.balance) - balanceAmount,
                        flow_status: 'OUT',
                        description: `${mPackage.product_name} - 合并支付`,
                    }, { transaction: t });
                }

                const updates = {
                    reserve_fund: Number(user.reserve_fund) - reserveAmount,
                    balance: Number(user.balance) - balanceAmount,
                }
                if (!user.initial_buy_product_date) {
                    updates.initial_buy_product_date = new Date();
                }
                await user.update(updates, { transaction: t });
                
                const pkgHistory = [];
                if (mPackage.buy_one_get_quantity > 0) {
                    const randomNumber = this.commonHelper.randomNumber(6);

                    for (let index = 0; index <= mPackage.buy_one_get_quantity; index++) {
                        const obj = {
                            relation: user.relation,
                            user_id: user.id,
                            package_id: mPackage.id,
                            price: index == 0 ? mPackage.price : 0,
                            daily_earn: mPackage.daily_earn,
                            description: `Group[${userId}-${randomNumber}]: ${index + 1}`
                        }

                        const pkgHistoryItem = await MasonicPackageHistory.create(obj, { transaction: t });
                        pkgHistory.push(pkgHistoryItem);
                    }
                } else {
                    const obj = {
                        relation: user.relation,
                        user_id: user.id,
                        package_id: mPackage.id,
                        price: mPackage.price,
                        daily_earn: mPackage.daily_earn,
                    }
                    const pkgHistoryItem = await MasonicPackageHistory.create(obj, { transaction: t });
                    pkgHistory.push(pkgHistoryItem);
                }

                if (mPackage.masonic_fund > 0) {
                    let totalMasonicFund = 0;
                    for (let index = 0; index < pkgHistory.length; index++) {
                        const pkg = pkgHistory[index];
                        totalMasonicFund += Number(mPackage.masonic_fund);
                            
                        await MasonicFundHistory.create({
                            relation: user.relation,
                            user_id: user.id,
                            amount: mPackage.masonic_fund,
                            description: `PKG-${pkg.id}`,
                            status: 'APPROVED'
                        }, { transaction: t });
                    }
                    await user.increment({ masonic_fund: totalMasonicFund }, { transaction: t });
                }

                if (mPackage.is_release_authorize_letter) {
                    let goldCount = 0;
                    for (let index = 0; index < pkgHistory.length; index++) {
                        const pkg = pkgHistory[index];
                        // await RewardRecord.create({
                        //     user_id: user.id,
                        //     relation: user.relation,
                        //     reward_id: 11, // 上合组织塔吉克斯坦区授权书
                        //     amount: 1,
                        //     from_where: `PKG-${pkg.id}`
                        // }, { transaction: t });
                        await AuthorizeLetterHistory.create({
                            user_id: user.id,
                            relation: user.relation,
                            letter_id: 2,
                            price: 0,
                            gold_count: 1000,
                            gold_owner_id: user.id,
                            product_type: 3, // 终身授权
                            description: `PKG-${pkg.id}`,
                            is_moved_to_total_gold_count: 1
                        }, { transaction: t });
                        goldCount += 1000;
                    }
                    await user.increment({ total_gold_count_in_letter: goldCount }, { transaction: t });
                }

                await mPackage.increment({ total_quantity: -pkgHistory.length }, { transaction: t });
                if (mPackage.total_quantity - pkgHistory.length <= 0) {
                    await mPackage.update({ status: 3, total_quantity: 0 }, { transaction: t }); // sold out
                }

                const bonusArr = [15, 7, 3];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3);
                commonLogger(`[BUY_MASONIC_PACKAGE] Bonus Settings: LV1=${15}%, LV2=${7}%, LV3=${3}%`);
                commonLogger(`[BUY_MASONIC_PACKAGE] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(mPackage.price)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }

                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[BUY_MASONIC_PACKAGE] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);

                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'MasonicPackageBonuses',
                        type: `下级购买上合终身授权奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                        description: `${mPackage.product_name}`
                    });

                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus,
                        package_history_id: pkgHistory[0].id
                    });
                }
                if (bonuses.length > 0) {
                    await MasonicPackageBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '购买成功', {});

            } catch (error) {
                console.log(error);
                await t.rollback();
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '购买礼包失败', {}); 
            }

        } catch (error) {
            errLogger(`[BUY_RESERVE_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    MASONIC_PACKAGE_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            const { rows, count } = await MasonicPackageHistory.findAndCountAll({
                include: {
                    model: MasonicPackage,
                    as: 'package',
                    attributes: ['id', 'product_name']
                },
                where: { user_id: userId },
                attributes: ['id', 'price', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[MASONIC_PACKAGE_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    MASONIC_PACKAGE_EARN_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await MasonicPackageEarn.findAndCountAll({
                include: [
                    {
                        model: MasonicPackageHistory,
                        as: 'package_history',
                        attributes: ['id', 'price'],
                    },
                    {
                        model: MasonicPackage,
                        as: 'package',
                        attributes: ['id', 'product_name']
                    }
                ],
                where: { user_id: userId },
                attributes: ['id', 'amount', 'description', 'createdAt'],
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);

        } catch (error) {
            errLogger(`[MASONIC_PACKAGE_EARN_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    MASONIC_PACKAGE_BONUS_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await MasonicPackageBonuses.findAndCountAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['id', 'name', 'phone_number']
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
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
            errLogger(`[MASONIC_PACKAGE_BONUS_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    FEDERAL_RESERVE_PACKAGE = async (req, res) => {
        try {
            const packages = await FederalReserveGoldPackage.findAll({
                where: {
                    status: {
                        [Op.ne]: 2
                    }
                },
            });

            let package_description = await this.redisHelper.getValue('federal_reserve_gold_package_description');
            if (!package_description) {
                const conf = await Config.findOne({ where: { type: 'federal_reserve_gold_package_description' } });
                package_description = conf ? conf.val : '';
                await this.redisHelper.setValue('federal_reserve_gold_package_description', package_description);
            }
            let package_period = await this.redisHelper.getValue('federal_reserve_gold_package_period');
            if (!package_period) {
                const conf = await Config.findOne({ where: { type: 'federal_reserve_gold_package_period' } });
                package_period = conf ? conf.val : '';
                await this.redisHelper.setValue('federal_reserve_gold_package_period', package_period);
            }
            let release_qty = await this.redisHelper.getValue('federal_reserve_gold_package_daily_release_qty');
            if (!release_qty) {
                const conf = await Config.findOne({ where: { type: 'federal_reserve_gold_package_daily_release_qty' } });
                release_qty = conf ? conf.val : '';
                await this.redisHelper.setValue('federal_reserve_gold_package_daily_release_qty', release_qty);
            }

            const data = {
                package_description: package_description,
                package_period: package_period,
                release_qty: release_qty,
                packages: packages
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[FEDERAL_RESERVE_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    FREE_FEDERAL_RESERVE_PACKAGE = async (req, res) => {
        try {
            const packages = await FederalReserveGoldPackage.findAll({
                where: {
                    can_new_registered_user_get_free: 1
                }
            });

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', { packages });
        } catch (error) {
            errLogger(`[FREE_FEDERAL_RESERVE_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    BUY_FEDERAL_RESERVE_PACKAGE = async (req, res) => {

        const lockKey = `lock:buy-federal-reserve-package:${req.ip}`;
        let redisLocked = false;
        try {

            let buyOnOff = await this.redisHelper.getValue('buy_product_on_off');
            if (!buyOnOff) {
                const conf = await Config.findOne({ where: { type: 'buy_product_on_off' }, attributes: ['val'] });
                buyOnOff = conf ? Number(conf.val) : 0;
            }
            if (Number(buyOnOff) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂不可用', {});
            }

            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            let openPeriod = await this.redisHelper.getValue('federal_reserve_gold_package_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'federal_reserve_gold_package_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('federal_reserve_gold_package_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `联储备金礼包购买时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }                 
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `联储备金礼包购买时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }
            
            const fPackage = await FederalReserveGoldPackage.findByPk(req.params.id);
            if (!fPackage) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '礼包不存在', {});
            }

            if (fPackage.status === 2) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '礼包已下架', {});
            }

            if (fPackage.status === 3) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '礼包已售罄', {});
            }

            if (fPackage.purchase_limit === 'DAILY' && fPackage.quantity_limit > 0) {
                const history = await FederalReserveGoldPackageHistory.findAll({
                    where: {
                        user_id: req.user_id,
                        createdAt: {
                            [Op.between]: [moment().startOf('day').toDate(), moment().endOf('day').toDate()]
                        }
                    }
                });
                if (history.length >= fPackage.quantity_limit) {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '今日已购买过该礼包', {});
                }
            }

            if (fPackage.purchase_limit === 'TOTAL' && fPackage.quantity_limit > 0) {
                const history = await FederalReserveGoldPackageHistory.findAll({
                    where: {
                        user_id: req.user_id,
                        package_id: fPackage.id
                    }
                });
                console.log(history.length, fPackage.quantity_limit);
                if (history.length >= fPackage.quantity_limit) {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已经购买了该礼包', {});
                }
            }

            const userId = req.user_id;
            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'have_reward_6', 'payment_password', 'initial_buy_product_date'],
                useMaster: true
            });
            if (!user.kyc) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            let reserveAmount = Number(fPackage.price);
            let balanceAmount = 0;
            if (Number(user.reserve_fund) < Number(fPackage.price)) {
                // balanceAmount = Number(fPackage.price) - Number(user.reserve_fund);
                // reserveAmount = Number(user.reserve_fund);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }
            // if (balanceAmount > 0 && Number(user.balance) < balanceAmount) {
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '合并支付-余额不足!', {});
            // }

            const t = await db.transaction();
            try {
                if (reserveAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 1,
                        model: 'FederalReserveGoldPackageHistory',
                        type: `购买联储黄金礼包`,
                        amount: reserveAmount,
                        before_amount: Number(user.reserve_fund),
                        after_amount: Number(user.reserve_fund) - reserveAmount,
                        flow_status: 'OUT',
                        description: `${fPackage.product_name}${balanceAmount > 0 ? ' - 合并支付' : ''}`,
                    }, { transaction: t });
                }

                if (balanceAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 2,
                        model: 'FederalReserveGoldPackageHistory',
                        type: `购买联储黄金礼包`,
                        amount: balanceAmount,
                        before_amount: Number(user.balance),
                        after_amount: Number(user.balance) - balanceAmount,
                        flow_status: 'OUT',
                        description: `${fPackage.product_name} - 合并支付`,
                    }, { transaction: t });
                }

                const updates = {
                    reserve_fund: Number(user.reserve_fund) - reserveAmount,
                    balance: Number(user.balance) - balanceAmount,
                }
                if (!user.initial_buy_product_date) {
                    updates.initial_buy_product_date = new Date();
                }
                await user.update(updates, { transaction: t });

                const pkgHistory = [];
                if (fPackage.buy_one_get_quantity > 0) {
                    const randomNumber = this.commonHelper.randomNumber(6);

                    for (let index = 0; index <= fPackage.buy_one_get_quantity; index++) {
                        const obj = {
                            relation: user.relation,
                            user_id: user.id,
                            package_id: fPackage.id,
                            price: index == 0 ? fPackage.price : 0,
                            reserve_earn: fPackage.reserve_earn,
                            personal_gold: fPackage.personal_gold,
                            masonic_fund: fPackage.masonic_fund,
                            period: fPackage.period,
                            return_date: moment().add(fPackage.period, 'days').toDate(),
                            description: `Group[${userId}-${randomNumber}]: ${index + 1}`
                        }
                        const fPackageHistoryItem = await FederalReserveGoldPackageHistory.create(obj, { transaction: t });
                        pkgHistory.push(fPackageHistoryItem);
                    }
                } else {
                    const obj = {
                        relation: user.relation,
                        user_id: user.id,
                        package_id: fPackage.id,
                        price: fPackage.price,
                        reserve_earn: fPackage.reserve_earn,
                        personal_gold: fPackage.personal_gold,
                        masonic_fund: fPackage.masonic_fund,
                        period: fPackage.period,
                        return_date: moment().add(fPackage.period, 'days').toDate(),
                    }
                    const fPackageHistoryItem = await FederalReserveGoldPackageHistory.create(obj, { transaction: t });
                    pkgHistory.push(fPackageHistoryItem);
                }

                await fPackage.increment({ total_quantity: -1 }, { transaction: t });
                if (fPackage.total_quantity - 1 <= 0) {
                    await fPackage.update({ status: 3, total_quantity: 0 }, { transaction: t }); // sold out
                }

                if (fPackage.is_release_authorize_letter) {
                    let goldCount = 0;
                    for (const pkg of pkgHistory) {
                        // await RewardRecord.create({
                        //     user_id: user.id,
                        //     relation: user.relation,
                        //     reward_id: 12, // 上合组织哈萨克斯坦区授权书
                        //     amount: 1,
                        //     from_where: `PKG-${pkg.id}`
                        // }, { transaction: t });
                        await AuthorizeLetterHistory.create({
                            user_id: user.id,
                            relation: user.relation,
                            letter_id: 3,
                            price: 0,
                            gold_count: 1000,
                            gold_owner_id: user.id,
                            product_type: 5, // 联储
                            description: `PKG-${pkg.id}`,
                            is_moved_to_total_gold_count: 1
                        }, { transaction: t });
                        goldCount += 1000;
                    }
                    await user.increment({ total_gold_count_in_letter: goldCount }, { transaction: t });
                }

                const bonusArr = [15, 7, 3];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3);
                commonLogger(`[BUY_FEDERAL_RESERVE_PACKAGE] Bonus Settings: LV1=${15}%, LV2=${7}%, LV3=${3}%`);
                commonLogger(`[BUY_FEDERAL_RESERVE_PACKAGE] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(fPackage.price)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }

                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[BUY_FEDERAL_RESERVE_PACKAGE] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);

                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'FederalReserveGoldPackageBonuses',
                        type: `下级购买联储黄金礼包奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                        description: `${fPackage.product_name}`
                    });

                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus,
                        package_history_id: pkgHistory[0].id
                    });
                }
                if (bonuses.length > 0) {
                    await FederalReserveGoldPackageBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '购买成功', {});

            } catch (error) {
                console.log(error);
                await t.rollback();
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '购买礼包失败', {}); 
            }
        } catch (error) {
            errLogger(`[BUY_FEDERAL_RESERVE_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    GET_FREE_FEDERAL_RESERVE_PACKAGE = async (req, res) => {
        const lockKey = `lock:federal-reserve-package-get-free:${req.ip}`;
        let redisLocked = false;

        try {
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const userId = req.user_id;
            const existingFreePackage = await FederalReserveGoldPackageHistory.findOne({
                where: {
                    user_id: userId,
                    price: 0,
                    package_id: req.params.id,
                    description: '新注册用户福利'
                }
            });
            if (existingFreePackage) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已领取过免费礼包', {});
            }

            const fPackage = await FederalReserveGoldPackage.findByPk(req.params.id);
            if (fPackage.can_new_registered_user_get_free < 1) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '该礼包不支持新注册用户免费领取', {});
            }

            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'have_reward_6', 'payment_password', 'createdAt']
            });

            let getTime = await this.redisHelper.getValue('federal_reserve_gold_package_get_free_time');
            if (!getTime) {
                const conf = await Config.findOne({ where: { type: 'federal_reserve_gold_package_get_free_time' } });
                if (conf) {
                    getTime = conf.val;
                    await this.redisHelper.setValue('federal_reserve_gold_package_get_free_time', getTime);
                }
            }
            if (getTime) {
                const [start, end] = getTime.split('|');

                // check user's registration time is between start and end time
                if (moment(user.createdAt).isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss')) || moment(user.createdAt).isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '注册时间不符合领取条件', {});
                }
            }

            if (!user.kyc) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            const t = await db.transaction();
            try {
                // const pkgHistory = await FederalReserveGoldPackageHistory.create({
                //     relation: user.relation,
                //     user_id: user.id,
                //     package_id: fPackage.id,
                //     price: 0,
                //     reserve_earn: fPackage.reserve_earn,
                //     personal_gold: fPackage.personal_gold,
                //     masonic_fund: fPackage.masonic_fund,
                //     period: fPackage.period,
                //     return_date: moment().add(fPackage.period, 'days').toDate(),
                //     description: '新注册用户福利'
                // }, { transaction: t });

                const [pkgHistory, created] = await FederalReserveGoldPackageHistory.findOrCreate({
                    where: {
                        user_id: user.id,
                        package_id: fPackage.id,
                    },
                    defaults: {
                        relation: user.relation,
                        package_id: fPackage.id,
                        price: 0,
                        reserve_earn: fPackage.reserve_earn,
                        personal_gold: fPackage.personal_gold,
                        masonic_fund: fPackage.masonic_fund,
                        period: fPackage.period,
                        return_date: moment().add(fPackage.period, 'days').toDate(),
                        description: '新注册用户福利'
                    },
                    transaction: t
                });

                if (!created) {
                    await t.rollback();
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已领取过免费礼包', {});
                }

                if (fPackage.is_release_authorize_letter) {
                    // await RewardRecord.create({
                    //     user_id: user.id,
                    //     relation: user.relation,
                    //     reward_id: 12, // 上合组织哈萨克斯坦区授权书
                    //     amount: 1,
                    //     from_where: `PKG-${pkgHistory.id}`
                    // }, { transaction: t });

                    await AuthorizeLetterHistory.create({
                        user_id: user.id,
                        relation: user.relation,
                        letter_id: 3,
                        price: 0,
                        gold_count: 1000,
                        gold_owner_id: user.id,
                        product_type: 5, // 联储
                        description: `PKG-${pkgHistory.id}`,
                        is_moved_to_total_gold_count: 1
                    }, { transaction: t });
                    await user.increment({ total_gold_count_in_letter: 1000 }, { transaction: t });
                }

                await t.commit();
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '免费领取成功', {});
            } catch (error) {
                console.log(error);
                await t.rollback();
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '免费领取礼包失败', {}); 
            }
            
        } catch (error) {
            errLogger(`[GET_FREE_FEDERAL_RESERVE_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    FEDERAL_RESERVE_PACKAGE_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            const { rows, count } = await FederalReserveGoldPackageHistory.findAndCountAll({
                include: {
                    model: FederalReserveGoldPackage,
                    as: 'package',
                    attributes: ['id', 'product_name']
                },
                where: { 
                    user_id: userId,
                    // [Op.or]: [
                    //     { description: { [Op.ne]: '新注册用户福利' } },
                    //     { description: null }
                    // ]
                },
                attributes: ['id', 'price', 'description', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[FEDERAL_RESERVE_PACKAGE_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    FEDERAL_RESERVE_PACKAGE_EARN_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;
            const type = req.query.type;

            const { rows, count } = await FederalReserveGoldPackageEarn.findAndCountAll({
                include: [
                    {
                        model: FederalReserveGoldPackageHistory,
                        as: 'package_history',
                        attributes: ['id', 'price'],
                    },
                    {
                        model: FederalReserveGoldPackage,
                        as: 'package',
                        attributes: ['id', 'product_name']
                    }
                ],
                where: { user_id: userId, type: type },
                attributes: ['id', 'amount', 'description', 'createdAt'],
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[FEDERAL_RESERVE_PACKAGE_EARN_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    FEDERAL_RESERVE_PACKAGE_BONUS_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await FederalReserveGoldPackageBonuses.findAndCountAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['id', 'name', 'phone_number']
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[FEDERAL_RESERVE_PACKAGE_BONUS_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    POLICY_PACKAGE = async (req, res) => {
        try {
            let packages = await this.redisHelper.getValue('policy_packages');
            if (packages) {
                packages = JSON.parse(packages);
            } else {
                packages = await PolicyPackage.findAll({
                    where: {
                        status: {
                            [Op.ne]: 2
                        }
                    },
                    useMaster: true
                });
                await this.redisHelper.setValue('policy_packages', JSON.stringify(packages));
            }

            let package_description = await this.redisHelper.getValue('policy_package_description');
            if (!package_description) {
                const conf = await Config.findOne({ where: { type: 'policy_package_description' } });
                package_description = conf ? conf.val : '';
                await this.redisHelper.setValue('policy_package_description', package_description);
            }
            let package_period = await this.redisHelper.getValue('policy_package_period');
            if (!package_period) {
                const conf = await Config.findOne({ where: { type: 'policy_package_period' } });
                package_period = conf ? conf.val : '';
                await this.redisHelper.setValue('policy_package_period', package_period);
            }
            let release_qty = await this.redisHelper.getValue('policy_package_daily_release_qty');
            if (!release_qty) {
                const conf = await Config.findOne({ where: { type: 'policy_package_daily_release_qty' } });
                release_qty = conf ? conf.val : '';
                await this.redisHelper.setValue('policy_package_daily_release_qty', release_qty);
            }

            const data = {
                package_description: package_description,
                package_period: package_period,
                release_qty: release_qty,
                packages: packages
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[POLICY_GIFT_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    BUY_POLICY_PACKAGE = async (req, res) => {
        const lockKey = `lock:buy-policy-package:${req.ip}`;
        let redisLocked = false; 
        const PROCESSING_KEY = `policy_package_processing_${req.user_id}`;

        try {
            let buyOnOff = await this.redisHelper.getValue('buy_product_on_off');
            if (!buyOnOff) {
                const conf = await Config.findOne({ where: { type: 'buy_product_on_off' }, attributes: ['val'] });
                buyOnOff = conf ? Number(conf.val) : 0;
            }
            if (Number(buyOnOff) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂不可用', {});
            }

            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 120); // 2 minutes

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            let openPeriod = await this.redisHelper.getValue('policy_package_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'policy_package_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('policy_package_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `上合贡献政策购买时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }                 
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `上合贡献政策购买时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }
            
            const policyPackage = await PolicyPackage.findByPk(req.params.id);
            if (!policyPackage) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '礼包不存在', {});
            }

            if (policyPackage.status === 2) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '礼包已下架', {});
            }

            if (policyPackage.status === 3) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '礼包已售罄', {});
            }

            if (policyPackage.perchase_limit === 'DAILY' && policyPackage.quantity_limit > 0) {
                const history = await PolicyPackageHistory.findAll({
                    where: {
                        user_id: req.user_id,
                        createdAt: {
                            [Op.between]: [moment().startOf('day').toDate(), moment().endOf('day').toDate()]
                        }
                    }
                });
                if (history.length >= policyPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '今日已购买过该礼包', {});
                }
            }

            if (policyPackage.perchase_limit === 'TOTAL' && policyPackage.quantity_limit > 0) {
                const history = await PolicyPackageHistory.findAll({
                    where: {
                        package_id: policyPackage.id,
                        user_id: req.user_id
                    }
                });
                if (history.length >= policyPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '该礼包已售罄', {});
                }
            }

            const userId = req.user_id;
            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'have_reward_6', 'payment_password', 'initial_buy_product_date'],
                useMaster: true
            });
            if (!user.kyc) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            let reserveAmount = Number(policyPackage.price);
            let balanceAmount = 0;
            if (Number(user.reserve_fund) < Number(policyPackage.price)) {
                // balanceAmount = Number(policyPackage.price) - Number(user.reserve_fund);
                // reserveAmount = Number(user.reserve_fund);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }
            // if (balanceAmount > 0 && Number(user.balance) < balanceAmount) {
            //     await this.redisHelper.deleteKey(PROCESSING_KEY);
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '合并支付-余额不足!', {});
            // }

            const t = await db.transaction();
            try {
                if (reserveAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 1,
                        model: 'PolicyPackageHistory',
                        type: `购买上合贡献政策礼包`,
                        amount: reserveAmount,
                        before_amount: Number(user.reserve_fund),
                        after_amount: Number(user.reserve_fund) - Number(reserveAmount),
                        flow_status: 'OUT',
                        description: `${policyPackage.product_name}${balanceAmount > 0 ? ' - 合并支付' : ''}`,
                    }, { transaction: t });
                }

                if (balanceAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 2,
                        model: 'PolicyPackageHistory',
                        type: `购买上合贡献政策礼包`,
                        amount: balanceAmount,
                        before_amount: Number(user.balance),
                        after_amount: Number(user.balance) - balanceAmount,
                        flow_status: 'OUT',
                        description: `${policyPackage.product_name} - 合并支付`,
                    }, { transaction: t });
                }

                const updates = {
                    reserve_fund: Number(user.reserve_fund) - reserveAmount,
                    balance: Number(user.balance) - balanceAmount,
                }
                if (!user.initial_buy_product_date) {
                    updates.initial_buy_product_date = new Date();
                }
                await user.update(updates, { transaction: t });

                const pkgHistory = [];
                if (policyPackage.buy_one_get_quantity > 0) {
                    const randomNumber = this.commonHelper.randomNumber(6);

                    for (let index = 0; index <= policyPackage.buy_one_get_quantity; index++) {
                        const obj = {
                            relation: user.relation,
                            user_id: user.id,
                            package_id: policyPackage.id,
                            price: index == 0 ? policyPackage.price : 0,
                            daily_earn: policyPackage.daily_earn,
                            end_date: moment().add(policyPackage.period, 'days').toDate(),
                            description: `Group[${userId}-${randomNumber}]: ${index + 1}`
                        }

                        const pkgHistoryItem = await PolicyPackageHistory.create(obj, { transaction: t });
                        pkgHistory.push(pkgHistoryItem);
                    }
                } else {
                    const obj = {
                        relation: user.relation,
                        user_id: user.id,
                        package_id: policyPackage.id,
                        price: policyPackage.price,
                        daily_earn: policyPackage.daily_earn,
                        end_date: moment().add(policyPackage.period, 'days').toDate(),
                    }
                    const pkgHistoryItem = await PolicyPackageHistory.create(obj, { transaction: t });
                    pkgHistory.push(pkgHistoryItem);
                }

                // if (policyPackage.masonic_fund > 0) {
                //     let totalMasonicFund = 0;
                //     for (let index = 0; index < pkgHistory.length; index++) {
                //         const pkg = pkgHistory[index];
                //         totalMasonicFund += Number(policyPackage.masonic_fund);
                            
                //         await MasonicFundHistory.create({
                //             relation: user.relation,
                //             user_id: user.id,
                //             amount: policyPackage.masonic_fund,
                //             description: `PKG-${pkg.id}`,
                //             status: 'APPROVED'
                //         }, { transaction: t });
                //     }
                //     await user.increment({ masonic_fund: totalMasonicFund }, { transaction: t });
                // }

                if (policyPackage.is_release_authorize_letter) {
                    let goldCount = 0;
                    for (let index = 0; index < pkgHistory.length; index++) {
                        const pkg = pkgHistory[index];
                        // await AuthorizeLetterHistory.create({
                        //     user_id: user.id,
                        //     relation: user.relation,
                        //     letter_id: 4,
                        //     price: 0,
                        //     gold_count: 1000,
                        //     gold_owner_id: user.id,
                        //     product_type: 4, // 贡献
                        //     description: `PKG-${pkg.id}`
                        // }, { transaction: t });
                        await AuthorizeLetterHistory.create({
                            user_id: user.id,
                            relation: user.relation,
                            letter_id: 1,
                            price: 0,
                            gold_count: 1000,
                            gold_owner_id: user.id,
                            product_type: 4, // 贡献
                            description: `PKG-${pkg.id}`,
                            is_moved_to_total_gold_count: 1
                        }, { transaction: t });
                        goldCount += 1000;
                    }
                    await user.increment({ total_gold_count_in_letter: goldCount }, { transaction: t });
                }

                await policyPackage.increment({ total_quantity: -pkgHistory.length }, { transaction: t });
                if (policyPackage.total_quantity - pkgHistory.length <= 0) {
                    await policyPackage.update({ status: 3, total_quantity: 0 }, { transaction: t }); // sold out
                }

                const bonusArr = [15, 7, 3];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3);
                commonLogger(`[BUY_MASONIC_PACKAGE] Bonus Settings: LV1=${15}%, LV2=${7}%, LV3=${3}%`);
                commonLogger(`[BUY_MASONIC_PACKAGE] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(policyPackage.price)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }

                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[BUY_POLICY_PACKAGE] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);
                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'PolicyPackageBonuses',
                        type: `下级购买上合贡献政策奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                        description: `${policyPackage.product_name}`
                    });

                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus,
                        package_history_id: pkgHistory[0].id
                    });
                }
                if (bonuses.length > 0) {
                    await PolicyPackageBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '购买成功', {});

            } catch (error) {
                console.log(error);
                await t.rollback();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '购买礼包失败', {}); 
            }

        } catch (error) {
            errLogger(`[BUY_POLICY_PACKAGE][${req.user_id}]: ${error.stack}`);
            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    POLICY_PACKAGE_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            const { rows, count } = await PolicyPackageHistory.findAndCountAll({
                include: {
                    model: PolicyPackage,
                    as: 'package',
                    attributes: ['id', 'product_name']
                },
                where: { user_id: userId },
                attributes: ['id', 'price', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[MASONIC_PACKAGE_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    POLICY_PACKAGE_EARN_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await PolicyPackageEarn.findAndCountAll({
                include: [
                    {
                        model: PolicyPackageHistory,
                        as: 'package_history',
                        attributes: ['id', 'price'],
                    },
                    {
                        model: PolicyPackage,
                        as: 'package',
                        attributes: ['id', 'product_name']
                    }
                ],
                where: { user_id: userId },
                attributes: ['id', 'amount', 'description', 'createdAt'],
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);

        } catch (error) {
            errLogger(`[MASONIC_PACKAGE_EARN_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    POLICY_PACKAGE_BONUS_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await PolicyPackageBonuses.findAndCountAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['id', 'name', 'phone_number']
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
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
            errLogger(`[MASONIC_PACKAGE_BONUS_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    SHANGHAI_COOPERATION = async (req, res) => {
        try {
            let packages = await this.redisHelper.getValue('shanghai_cooperation_packages');
            if (packages) {
                packages = JSON.parse(packages);
            } else {
                packages = await ShanghaiCooperation.findAll({
                    where: {
                        status: {
                            [Op.ne]: 2
                        }
                    },
                    useMaster: true
                });
                await this.redisHelper.setValue('shanghai_cooperation_packages', JSON.stringify(packages));
            }

            let package_description = await this.redisHelper.getValue('shanghai_cooperation_description');
            if (!package_description) {
                const conf = await Config.findOne({ where: { type: 'shanghai_cooperation_description' } });
                package_description = conf ? conf.val : '';
                await this.redisHelper.setValue('shanghai_cooperation_description', package_description);
            }
            let package_period = await this.redisHelper.getValue('shanghai_cooperation_period');
            if (!package_period) {
                const conf = await Config.findOne({ where: { type: 'shanghai_cooperation_period' } });
                package_period = conf ? conf.val : '';
                await this.redisHelper.setValue('shanghai_cooperation_period', package_period);
            }
            let release_qty = await this.redisHelper.getValue('shanghai_cooperation_daily_release_qty');
            if (!release_qty) {
                const conf = await Config.findOne({ where: { type: 'shanghai_cooperation_daily_release_qty' } });
                release_qty = conf ? conf.val : '';
                await this.redisHelper.setValue('shanghai_cooperation_daily_release_qty', release_qty);
            }

            const data = {
                package_description: package_description,
                package_period: package_period,
                release_qty: release_qty,
                packages: packages
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[SHANGHAI_COOPERATION][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    FREE_SHANGHAI_COOPERATION = async (req, res) => {
        try {
            let packages = await this.redisHelper.getValue('free_shanghai_cooperation_packages');
            if (packages) {
                packages = JSON.parse(packages);
            } else {
                packages = await ShanghaiCooperation.findAll({
                    where: {
                        can_new_registered_user_get_free: 1
                    }
                });
                await this.redisHelper.setValue('free_shanghai_cooperation_packages', JSON.stringify(packages));
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', { packages });
        } catch (error) {
            errLogger(`[FREE_SHANGHAI_COOPERATION][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    BUY_SHANGHAI_COOPERATION = async (req, res) => {
        const lockKey = `lock:buy-shanghai-cooperation-package:${req.ip}`;
        let redisLocked = false; 
        const PROCESSING_KEY = `shanghai_cooperation_package_processing_${req.user_id}`;

        try {
            let buyOnOff = await this.redisHelper.getValue('buy_product_on_off');
            if (!buyOnOff) {
                const conf = await Config.findOne({ where: { type: 'buy_product_on_off' }, attributes: ['val'] });
                buyOnOff = conf ? Number(conf.val) : 0;
            }
            if (Number(buyOnOff) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂不可用', {});
            }

            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 120); // 2 minutes

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            let openPeriod = await this.redisHelper.getValue('shanghai_cooperation_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'shanghai_cooperation_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('shanghai_cooperation_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `上海合作组织时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }                 
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `上海合作组织购买时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }
            
            const scPkg = await ShanghaiCooperation.findByPk(req.params.id, { useMaster: true });
            if (!scPkg) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '礼包不存在', {});
            }

            if (scPkg.status === 2) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '礼包已下架', {});
            }

            if (scPkg.status === 3) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '礼包已售罄', {});
            }

            if (scPkg.perchase_limit === 'DAILY' && scPkg.quantity_limit > 0) {
                const historyCount = await ShanghaiCooperationHistory.count({
                    where: {
                        user_id: req.user_id,
                        createdAt: {
                            [Op.between]: [moment().startOf('day').toDate(), moment().endOf('day').toDate()]
                        }
                    },
                    useMaster: true
                });
                if (historyCount >= scPkg.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '今日已购买过该礼包', {});
                }
            }

            if (scPkg.perchase_limit === 'TOTAL' && scPkg.quantity_limit > 0) {
                const historyCount = await ShanghaiCooperationHistory.count({
                    where: {
                        package_id: scPkg.id,
                        user_id: req.user_id
                    },
                    useMaster: true
                });
                if (historyCount >= scPkg.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '该礼包已售罄', {});
                }
            }

            const userId = req.user_id;
            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'have_reward_6', 'payment_password', 'initial_buy_product_date'],
                useMaster: true
            });
            if (!user.kyc) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            let reserveAmount = Number(scPkg.price);
            let balanceAmount = 0;
            if (Number(user.reserve_fund) < Number(scPkg.price)) {
                // balanceAmount = Number(scPkg.price) - Number(user.reserve_fund);
                // reserveAmount = Number(user.reserve_fund);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }
            // if (balanceAmount > 0 && Number(user.balance) < balanceAmount) {
            //     await this.redisHelper.deleteKey(PROCESSING_KEY);
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '合并支付-余额不足!', {});
            // }

            const t = await db.transaction();
            try {
                if (reserveAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 1,
                        model: 'ShanghaiCooperationHistory',
                        type: `购买上海合作组织`,
                        amount: reserveAmount,
                        before_amount: Number(user.reserve_fund),
                        after_amount: Number(user.reserve_fund) - Number(reserveAmount),
                        flow_status: 'OUT',
                        description: `${scPkg.product_name}${balanceAmount > 0 ? ' - 合并支付' : ''}`,
                    }, { transaction: t });
                }

                if (balanceAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 2,
                        model: 'ShanghaiCooperationHistory',
                        type: `购买上海合作组织`,
                        amount: balanceAmount,
                        before_amount: Number(user.balance),
                        after_amount: Number(user.balance) - balanceAmount,
                        flow_status: 'OUT',
                        description: `${scPkg.product_name} - 合并支付`,
                    }, { transaction: t });
                }

                const updates = {
                    reserve_fund: Number(user.reserve_fund) - reserveAmount,
                    balance: Number(user.balance) - balanceAmount,
                }
                if (!user.initial_buy_product_date) {
                    updates.initial_buy_product_date = new Date();
                }
                await user.update(updates, { transaction: t });

                const pkgHistory = [];
                if (scPkg.buy_one_get_quantity > 0) {
                    const randomNumber = this.commonHelper.randomNumber(6);

                    for (let index = 0; index <= scPkg.buy_one_get_quantity; index++) {
                        const obj = {
                            relation: user.relation,
                            user_id: user.id,
                            package_id: scPkg.id,
                            price: index == 0 ? scPkg.price : 0,
                            exchange_value: scPkg.exchange_value,
                            masonic_fund: scPkg.masonic_fund,
                            end_date: moment().add(scPkg.period, 'days').toDate(),
                            description: `Group[${userId}-${randomNumber}]: ${index + 1}`
                        }

                        const pkgHistoryItem = await ShanghaiCooperationHistory.create(obj, { transaction: t });
                        pkgHistory.push(pkgHistoryItem);
                    }
                } else {
                    const obj = {
                        relation: user.relation,
                        user_id: user.id,
                        package_id: scPkg.id,
                        price: scPkg.price,
                        exchange_value: scPkg.exchange_value,
                        masonic_fund: scPkg.masonic_fund,
                        end_date: moment().add(scPkg.period, 'days').toDate(),
                    }
                    const pkgHistoryItem = await ShanghaiCooperationHistory.create(obj, { transaction: t });
                    pkgHistory.push(pkgHistoryItem);
                }
                if (scPkg.coin > 0) {
                    await RewardRecord.create({
                        user_id: user.id,
                        relation: user.relation,
                        reward_id: 14, // 上海合作组织成立25周年纪念币
                        amount: scPkg.coin,
                        from_where: `PKG-${pkgHistory[0].id}`
                    }, { transaction: t });
                }

                await scPkg.increment({ total_quantity: -pkgHistory.length }, { transaction: t });
                if (scPkg.total_quantity - pkgHistory.length <= 0) {
                    await scPkg.update({ status: 3, total_quantity: 0 }, { transaction: t }); // sold out
                }

                const bonusArr = [15, 7, 3];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3);
                commonLogger(`[BUY_SHANGHAI_COOPERATION_PACKAGE] Bonus Settings: LV1=${15}%, LV2=${7}%, LV3=${3}%`);
                commonLogger(`[BUY_SHANGHAI_COOPERATION_PACKAGE] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(scPkg.price)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }

                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[BUY_SHANGHAI_COOPERATION_PACKAGE] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);
                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'ShanghaiCooperationBonuses',
                        type: `下级购买[上海合作组织]奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                        description: `${scPkg.product_name}`
                    });

                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus,
                        package_history_id: pkgHistory[0].id
                    });
                }
                if (bonuses.length > 0) {
                    await ShanghaiCooperationBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();

                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '购买成功', {});

            } catch (error) {
                console.log(error);
                await t.rollback();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '购买礼包失败', {}); 
            }

        } catch (error) {
            errLogger(`[BUY_SHANGHAI_COOPERATION][${req.user_id}]: ${error.stack}`);
            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    GET_FREE_SHANGHAI_COOPERATION = async (req, res) => {
        const lockKey = `lock:free-shanghai-cooperation-package:${req.ip}`;
        let redisLocked = false;

        try {
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const userId = req.user_id;
            const existingFreePackage = await ShanghaiCooperationHistory.findOne({
                where: {
                    user_id: userId,
                    price: 0,
                    package_id: req.params.id,
                    description: '新注册用户福利'
                }
            });
            if (existingFreePackage) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已领取过免费礼包', {});
            }

            const scPkg = await ShanghaiCooperation.findByPk(req.params.id);
            if (scPkg.can_new_registered_user_get_free < 1) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '该礼包不支持新注册用户免费领取', {});
            }

            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'have_reward_6', 'payment_password', 'createdAt']
            });

            let getTime = await this.redisHelper.getValue('shanghai_cooperation_get_free_time');
            if (!getTime) {
                const conf = await Config.findOne({ where: { type: 'shanghai_cooperation_get_free_time' } });
                if (conf) {
                    getTime = conf.val;
                    await this.redisHelper.setValue('shanghai_cooperation_get_free_time', getTime);
                }
            }
            if (getTime) {
                const [start, end] = getTime.split('|');

                // check user's registration time is between start and end time
                if (moment(user.createdAt).isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss')) || moment(user.createdAt).isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '注册时间不符合领取条件', {});
                }
            }

            if (!user.kyc) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            const t = await db.transaction();
            try {
                const [pkgHistory, created] = await ShanghaiCooperationHistory.findOrCreate({
                    where: {
                        user_id: user.id,
                        package_id: scPkg.id,
                        price: 0,
                        description: '新注册用户福利'
                    },
                    defaults: {
                        relation: user.relation,
                        user_id: user.id,
                        package_id: scPkg.id,
                        price: 0,
                        exchange_value: scPkg.exchange_value,
                        masonic_fund: scPkg.masonic_fund,
                        end_date: moment().add(scPkg.period, 'days').toDate(),
                        description: '新注册用户福利'
                    },
                    transaction: t
                });

                if (!created) {
                    await t.rollback();
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已领取过免费礼包', {});
                }

                if (scPkg.coin > 0) {
                    await RewardRecord.create({
                        user_id: user.id,
                        relation: user.relation,
                        reward_id: 14, // 上海合作组织成立25周年纪念币
                        amount: scPkg.coin,
                        from_where: `PKG-${pkgHistory.id}`
                    }, { transaction: t });
                }

                await t.commit();
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '免费领取成功', {});
            } catch (error) {
                console.log(error);
                await t.rollback();
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '免费领取礼包失败', {}); 
            }
            
        } catch (error) {
            errLogger(`[GET_FREE_SHANGHAI_COOPERATION_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    SHANGHAI_COOPERATION_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            const { rows, count } = await ShanghaiCooperationHistory.findAndCountAll({
                include: {
                    model: ShanghaiCooperation,
                    as: 'package',
                    attributes: ['id', 'product_name']
                },
                where: { user_id: userId },
                attributes: ['id', 'price', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[SHANGHAI_COOPERATION_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    SHANGHAI_COOPERATION_EARN_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await ShanghaiCooperationEarn.findAndCountAll({
                include: [
                    {
                        model: ShanghaiCooperationHistory,
                        as: 'package_history',
                        attributes: ['id', 'price'],
                    },
                    {
                        model: ShanghaiCooperation,
                        as: 'package',
                        attributes: ['id', 'product_name']
                    }
                ],
                where: { user_id: userId },
                attributes: ['id', 'amount', 'type', 'description', 'createdAt'],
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);

        } catch (error) {
            errLogger(`[SHANGHAI_COOPERATION_EARN_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    SHANGHAI_COOPERATION_BONUS_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await ShanghaiCooperationBonuses.findAndCountAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['id', 'name', 'phone_number']
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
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
            errLogger(`[SHANGHAI_COOPERATION_BONUS_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    BUY_AUTHORIZATION_LETTER_OLD = async (req, res) => {
        try {
            const userId = req.user_id || 156;
            const user = await User.findByPk(userId, { attributes: ['id', 'relation', 'reserve_fund', 'have_reward_6'] });
            if (Number(user.have_reward_6) == 1) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '你已获得上合组织中国区授权书，无需重复购买', {});
            }
            if (Number(user.reserve_fund) < 120) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足: 价格120元', {});
            }

            const t = await db.transaction();
            try {
                await CashFlow.create({
                    relation: user.relation,
                    user_id: userId,
                    wallet_type: 1,
                    model: 'RewardRecord',
                    type: `购买上合组织中国区授权书`,
                    amount: 120,
                    before_amount: Number(user.reserve_fund),
                    after_amount: Number(user.reserve_fund) - 120,
                    flow_status: 'OUT',
                }, { transaction: t });

                await user.update({ reserve_fund: Number(user.reserve_fund) - 120, have_reward_6: 1, reward_6_from_where: 2 }, { transaction: t });

                const obj = {
                    user_id: user.id,
                    relation: user.relation,
                    reward_id: 6,
                    amount: 100,
                    from_where: `购买上合组织中国区授权书`,
                }
                await RewardRecord.create(obj, { transaction: t });

                await t.commit();
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '购买成功', {});
            } catch (error) {
                errLogger(`[BUY_AUTHORIZATION_LETTER][${req.user_id}]: ${error.stack}`);
                await t.rollback();
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '购买失败', {});
            }
        } catch (error) {
            errLogger(`[BUY_AUTHORIZATION_LETTER][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    AUTHORIZE_LETTERS_OLD = async (req, res) => {
        try {
            const userId = req.user_id;
            const letters = await RewardRecord.findAll({
                where: { 
                    user_id: userId, 
                    reward_id: {
                        [Op.in]: [6, 11, 12, 13]
                    }
                },
                attributes: ['id', 'reward_id', 'is_used', 'createdAt'],
                order: [['createdAt', 'DESC']]
            });

            // group the letters by reward_id
            // format = [{reward_id: 6, count: 2, is_used: 0, createdAt: '2024-01-01'}, {reward_id: 11, count: 1, is_used: 1, createdAt: '2024-02-01'}]
            const grouped = {};
            letters.forEach(letter => {
                const rewardId = letter.reward_id;
                if (!grouped[rewardId]) {
                    grouped[rewardId] = {
                        count: 1,
                        is_used: letter.is_used,
                        createdAt: letter.createdAt
                    };
                } else {
                    grouped[rewardId].count += 1;
                }
            });

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取成功', { letters: grouped });
        } catch (error) {
            errLogger(`[AUTHORIZE_LETTERS][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    AUTHORIZE_LETTERS = async (req, res) => {
        try {
            const userId = req.user_id;

            const letters = await AuthorizeLetter.findAll({
                attributes: [
                    'id', 'title', 'content', 'price', 'can_buy', 'flag', 'createdAt',
                    [
                        Sequelize.literal(`(
                            SELECT COUNT(*) 
                            FROM authorize_letter_histories AS alh
                            WHERE alh.letter_id = AuthorizeLetter.id 
                            AND alh.user_id = ${userId}
                        )`), 'owned_count'
                    ],
                    [
                        Sequelize.literal(`(
                            SELECT COALESCE(MAX(alh.is_used), 0)
                            FROM authorize_letter_histories AS alh
                            WHERE alh.letter_id = AuthorizeLetter.id
                            AND alh.user_id = ${Number(userId)}
                        )`), 'is_used'
                    ]
                ],
                where: {
                    show_hide: 1
                },
                useMaster: true,
                order: [['createdAt', 'DESC']]
            });

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取成功', letters);
        } catch (error) {
            errLogger(`[AUTHORIZE_LETTERS][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    BUY_AUTHORIZATION_LETTER = async (req, res) => {
        const lockKey = `lock:buy-authorization-letter:${req.ip}`;
        let redisLocked = false;

        try {

            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 2);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            const userId = req.user_id;
            const { payment_password } = req.body;

            const user = await User.findByPk(userId, { attributes: ['id', 'relation', 'reserve_fund', 'have_reward_6', 'payment_password', 'total_gold_count_in_letter'], useMaster: true });
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            const letterId = req.params.id;
            // if (letterId == 1 && Number(user.have_reward_6) == 1) {
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '你已获得上合组织中国区授权书，无需重复购买', {});
            // }
            const letter = await AuthorizeLetter.findByPk(letterId, { useMaster: true });
            if (!letter || letter.show_hide == 0) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '授权书不存在', {});
            }
            if (letter.can_buy == 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '该授权书暂不开放购买', {});
            }
            if (Number(user.reserve_fund) < Number(letter.price)) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `储备金不足: 价格${letter.price}元`, {});
            }
            
            const t = await db.transaction();
            try {
                await CashFlow.create({
                    relation: user.relation,
                    user_id: userId,
                    wallet_type: 1,
                    model: 'AuthorizeLetterHistory',
                    type: `购买${letter.title}`,
                    amount: letter.price,
                    before_amount: Number(user.reserve_fund),
                    after_amount: Number(user.reserve_fund) - Number(letter.price),
                    flow_status: 'OUT',
                }, { transaction: t });

                const updateObj = { 
                    reserve_fund: Number(user.reserve_fund) - Number(letter.price),
                    total_gold_count_in_letter: Number(user.total_gold_count_in_letter) + Number(letter.gold_count)
                };
                if (letter.id == 1) {
                    updateObj.have_reward_6 = 1;
                    updateObj.reward_6_from_where = 2;
                }
                await user.update(updateObj, { transaction: t });

                const obj = {
                    user_id: user.id,
                    relation: user.relation,
                    letter_id: letter.id,
                    price: letter.price,
                    gold_count: letter.gold_count,
                    gold_owner_id: user.id,
                    description: `购买${letter.title}`,
                    is_moved_to_total_gold_count: 1
                }
                await AuthorizeLetterHistory.create(obj, { transaction: t });

                await t.commit();
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '购买成功', {});
            } catch (error) {
                errLogger(`[BUY_AUTHORIZATION_LETTER][${req.user_id}]: ${error.stack}`);
                await t.rollback();
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '购买失败', {});
            }
        } catch (error) {
            errLogger(`[BUY_AUTHORIZATION_LETTER][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    MEMBER_STATE_LETTER = async (req, res) => {
        try {
            const userId = req.user_id;
            let letter = await this.redisHelper.getValue('member_state_letter');
            if (letter) {
                letter = JSON.parse(letter);
            } else {
                letter = await AuthorizeLetter.findByPk(7, { 
                    attributes: ['id', 'title', 'content', 'price', 'period'],
                    useMaster: true 
                });
                if (!letter) {
                    return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '会员状态授权书不存在', {});
                }
                await this.redisHelper.setValue('member_state_letter', JSON.stringify(letter));
            }

            const letterCount = await AuthorizeLetterHistory.findAll({
                attributes: [
                    'letter_id',
                    [Sequelize.fn('COUNT', Sequelize.col('letter_id')), 'count'],
                ],
                where: {
                    letter_id: {
                        [Op.in]: [1, 2, 3, 4, 5, 6]
                    },
                    user_id: userId,
                    is_used: 0,
                    // is_moved_to_total_gold_count: 0
                },
                useMaster: true,
                group: ['letter_id'],
                order: [['letter_id', 'ASC']]
            });

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取成功', { letter, letterCount });
        } catch (error) {
            errLogger(`[MEMBER_STATE_LETTER][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    BUY_MEMBER_STATE_LETTER = async (req, res) => {
        const lockKey = `lock:buy-member-state-letter:${req.ip}`;
        let redisLocked = false;
        try {
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 2);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            const userId = req.user_id;
            const payment_password = req.body.payment_password;

            const user = await User.findByPk(userId, { attributes: ['id', 'relation', 'reserve_fund', 'payment_password', 'total_gold_count', 'total_gold_count_in_letter'], useMaster: true });
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            let letter = await this.redisHelper.getValue('member_state_letter');
            if (letter) {
                letter = JSON.parse(letter);
            } else {
                letter = await AuthorizeLetter.findByPk(7, { attributes: ['id', 'title', 'content', 'price', 'period'], useMaster: true });
                if (!letter) {
                    return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '会员状态授权书不存在', {});
                }
                await this.redisHelper.setValue('member_state_letter', JSON.stringify(letter));
            }
            if (Number(user.reserve_fund) < Number(letter.price)) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `储备金不足`, {});
            }

            const t = await db.transaction();
            try {
                await CashFlow.create({
                    relation: user.relation,
                    user_id: userId,
                    wallet_type: 1,
                    model: 'AuthorizeLetterHistory',
                    type: `购买${letter.title}`,
                    amount: letter.price,
                    before_amount: Number(user.reserve_fund),
                    after_amount: Number(user.reserve_fund) - Number(letter.price),
                    flow_status: 'OUT',
                }, { transaction: t });

                const letters = await AuthorizeLetter.findAll({
                    where: {
                        id: {
                            [Op.lt]: 7
                        }
                    },
                });
                const letterArr = [
                    {
                        user_id: user.id,
                        relation: user.relation,
                        letter_id: letter.id,
                        price: letter.price,
                        gold_count: letter.gold_count,
                        gold_owner_id: user.id,
                        description: `购买${letter.title}`,
                        finished_date: letter.period ? moment().add(letter.period, 'days').format('YYYY-MM-DD HH:mm:ss') : null
                    }
                ]
                let goldCount = Number(user.total_gold_count_in_letter);
                for (const l of letters) {
                    if (l.gold_count > 0) {
                        letterArr.push({
                            user_id: user.id,
                            relation: user.relation,
                            letter_id: l.id,
                            price: 0,
                            gold_count: l.gold_count,
                            gold_owner_id: user.id,
                            description: `购买${letter.title}, 增送${l.title}`,
                            is_moved_to_total_gold_count: 1,
                        });
                        goldCount += Number(l.gold_count);
                    }
                }
                if (letterArr.length > 0) {
                    await AuthorizeLetterHistory.bulkCreate(letterArr, { transaction: t });
                }

                await user.update({ reserve_fund: Number(user.reserve_fund) - Number(letter.price), total_gold_count_in_letter: goldCount }, { transaction: t });

                await t.commit();
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '购买成功', {});
            } catch (error) {
                errLogger(`[BUY_MEMBER_STATE_LETTER][${req.user_id}]: ${error.stack}`);
                await t.rollback();
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '购买失败', {});
            }
        } catch (error) {
            errLogger(`[BUY_MEMBER_STATE_LETTER][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    USE_MEMBER_STATE_LETTER = async (req, res) => {
        const lockKey = `lock:exchange-authorize-letter:${req.ip}`;
        let redisLocked = false;
        try {
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 2);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            const user = await User.findByPk(req.user_id, { attributes: ['id', 'is_group_letter_used', 'total_gold_count', 'total_gold_count_in_coupon', 'total_gold_count_in_letter', 'payment_password', 'reserve_fund', 'masonic_fund', 'balance', 'total_assets'] });
            if (user.is_group_letter_used == 1) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已使用过六国授权书，无法重复使用', {});
            }

            const amount = 5000;
            const payment_password = req.body.payment_password;
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }
            // if (Number(user.total_gold_count_in_letter) + Number(user.total_gold_count_in_coupon) < 6000) {
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您的黄金克数不足6000，无法使用六国授权书', {});
            // }
            if (Number(user.reserve_fund) < Number(amount)) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足，无法使用六国授权书', {});
            }

            const userId = req.user_id;
            const letters = await AuthorizeLetterHistory.findAll({
                attributes: [
                    'letter_id',
                    [Sequelize.fn('COUNT', Sequelize.col('letter_id')), 'count'],
                ],
                where: {
                    letter_id: {
                        [Op.in]: [1, 2, 3, 4, 5, 6]
                    },
                    user_id: userId,
                    is_used: 0,
                    // is_moved_to_total_gold_count: 0
                },
                group: ['letter_id'],
                order: [['letter_id', 'ASC']]
            });

            if (!letters || letters.length < 6) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您未集齐上合慈协六国授权书，请集齐后合并使用', {});
            }

            const conditions = { user_id: userId, is_used: 0 };
            const [letter1, letter2, letter3, letter4, letter5, letter6] = await Promise.all([
                AuthorizeLetterHistory.findOne({
                    where: { ...conditions, letter_id: 1 },
                    attributes: ['id'],
                    order: [['createdAt', 'ASC']],
                }),
                AuthorizeLetterHistory.findOne({
                    where: { ...conditions, letter_id: 2 },
                    attributes: ['id'],
                    order: [['createdAt', 'ASC']],
                }),
                AuthorizeLetterHistory.findOne({
                    where: { ...conditions, letter_id: 3 },
                    attributes: ['id'],
                    order: [['createdAt', 'ASC']],
                }),
                AuthorizeLetterHistory.findOne({
                    where: { ...conditions, letter_id: 4 },
                    attributes: ['id'],
                    order: [['createdAt', 'ASC']],
                }),
                AuthorizeLetterHistory.findOne({
                    where: { ...conditions, letter_id: 5 },
                    attributes: ['id'],
                    order: [['createdAt', 'ASC']],
                }),
                AuthorizeLetterHistory.findOne({
                    where: { ...conditions, letter_id: 6 },
                    attributes: ['id'],
                    order: [['createdAt', 'ASC']],
                })
            ]);

            const t = await db.transaction();
            try {
                const now = new Date();
                const groupNumber = `${userId}-${now.getTime()}`;
                const updateObj = { is_used: 1, is_group_used: 1, group_number: groupNumber, used_at: moment().format('YYYY-MM-DD HH:mm:ss') };

                await letter1.update(updateObj, { transaction: t });
                await letter2.update(updateObj, { transaction: t });
                await letter3.update(updateObj, { transaction: t });
                await letter4.update(updateObj, { transaction: t });
                await letter5.update(updateObj, { transaction: t });
                await letter6.update(updateObj, { transaction: t });

                // 合并扣除黄金克数
                // let subCouponCount = 0;
                // if (Number(user.total_gold_count_in_coupon) >= 6000) {
                //     subCouponCount = 6000;
                // } else {
                //     subCouponCount = Number(user.total_gold_count_in_coupon);
                // }
                // let subLetterCount = 6000 - subCouponCount;

                // let remainingCouponCount = Number(user.total_gold_count_in_coupon) - subCouponCount;
                // let remainingLetterCount = Number(user.total_gold_count_in_letter) - subLetterCount;

                // let usedGoldCount = Number(user.total_gold_count) + 6000;
                
                const isAssetActive = await this.is_asset_treasure_active();
                const walletType = isAssetActive ? 3 : 2;
                const walletColumn = isAssetActive ? 'total_assets' : 'balance';

                let remainReserveFund = Number(user.reserve_fund) - Number(amount);
                let remainBalance = Number(user[walletColumn]) + Number(user.masonic_fund);

                const cashflows = [
                    {
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 1,
                        model: 'AuthorizeLetterHistory',
                        type: `使用六国授权书`,
                        amount: Number(amount),
                        before_amount: Number(user.reserve_fund),
                        after_amount: remainReserveFund,
                        flow_status: 'OUT',
                    },
                    {
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: walletType,
                        model: 'AuthorizeLetterHistory',
                        type: `使用六国授权书`,
                        amount: Number(user.masonic_fund),
                        before_amount: Number(user[walletColumn]),
                        after_amount: remainBalance,
                        flow_status: 'IN',
                        description: `释放共济基金:${Number(user.masonic_fund)}`,
                    }
                ];
                await CashFlow.bulkCreate(cashflows, { transaction: t });

                await User.update({ 
                    is_group_letter_used: 1, 
                    // total_gold_count_in_letter: remainingLetterCount, 
                    // total_gold_count_in_coupon: remainingCouponCount, 
                    // total_gold_count: usedGoldCount,
                    reserve_fund: remainReserveFund,
                    [walletColumn]: remainBalance,
                    masonic_fund: 0
                }, { where: { id: userId }, transaction: t });

                await t.commit();

                return MyResponse(res, this.ResCode.SUCCESS.code, true, '您已合井使用成功，恭喜您完成共济基金下发，共济基金已全额下发至您的资产宝账户，您可以在上合资产宝中查看', {});
            } catch (error) {
                errLogger(`[USER_MEMBER_STATE_LETTER][${req.user_id}]: ${error.stack}`);
                await t.rollback();
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '使用授权书失败', {});
            }
        } catch (error) {
            errLogger(`[USER_MEMBER_STATE_LETTER][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    LETTER_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await AuthorizeLetterHistory.findAndCountAll({
                include: {
                    model: AuthorizeLetter,
                    as: 'letter',
                    attributes: ['id', 'title']
                },
                where: { user_id: userId },
                attributes: ['id', 'price', 'gold_count', 'is_used', 'is_group_used', 'used_at', 'createdAt'],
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[LETTER_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    TRANSFER_AUTHORIZE_LETTER = async (req, res) => {
        const lockKey = `lock:transfer-authorize-letter:${req.ip}`;
        let redisLocked = false;

        try {

            return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '暂未开放转赠', {});

            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 2);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const userId = req.user_id;
            const letterId = req.params.letterId;
            const { receiver_phone, payment_password } = req.body;

            const sender = await User.findByPk(userId, { attributes: ['id', 'relation', 'phone_number', 'payment_password'] });
            if (sender.phone_number === receiver_phone) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '不能转让给自己', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== sender.payment_password) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            const receiver = await User.findOne({ where: { phone_number: receiver_phone }, attributes: ['id', 'relation'] });
            if (!receiver) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '接收人不存在', {});
            }

            const letterHistory = await AuthorizeLetterHistory.findOne({
                where: {
                    user_id: userId,
                    letter_id: letterId,
                    is_used: 0,
                },
                attributes: ['id', 'is_used', 'gold_owner_id', 'from_user_id'],
            });

            if (!letterHistory) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '没有可转让的授权书', {});
            }
            
            await letterHistory.update({ user_id: receiver.id, relation: receiver.relation, from_user_id: userId });

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '转让成功', {});
        } catch (error) {
            errLogger(`[TRANSFER_AUTHORIZE_LETTER][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GET_GOLD_PACKAGE_BONUS = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await GoldPackageBonuses.findAndCountAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['id', 'name', 'phone_number']
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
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
            errLogger(`[GET_GOLD_PACKAGE_BONUS][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    APPLY_WITHDRAW_ACTIVE_CODE = async (req, res) => {
        try {
            const code = req.body.code;
            if (!code) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请输入激活码', {});
            }
            
            const userId = req.user_id;
            const user = await User.findByPk(userId, { attributes: ['id', 'relation', 'withdraw_active_code', 'is_withdraw_active_code_used'] });
            if (user.withdraw_active_code !== code) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '激活码无效', {});
            }
            if (user.is_withdraw_active_code_used) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '激活码已使用', {});
            }
            await user.update({ is_withdraw_active_code_used: 1 });

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '激活码激活成功', {});
        } catch (error) {
            errLogger(`[APPLY_WITHDRAW_ACTIVE_CODE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    BALANCE_TRACKING = async (req, res) => {
        try {
            const userId = req.user_id || 45322;

            // Red Envelope Rain Reward [红包雨奖励]
            const reward3 = await RewardRecord.findAll({
                where: { user_id: userId, reward_id: 3 },
                attributes: ['id', 'amount', 'createdAt']
            });
            const newReward3 = reward3.map(r => {
                return {
                    id: Number(r.id),
                    amount: Number(r.amount),
                    createdAt: r.createdAt,
                    type: '红包雨奖励',
                    description: ''
                }
            });

            // Transfer [转账]
            const transfers = await Transfer.findAll({
                where: { 
                    user_id: userId,
                    wallet_type: 2
                },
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
                    amount: t.from === 2 ? -Number(t.amount) : Number(t.amount),
                    createdAt: t.createdAt,
                    type: `转账`,
                    description: `${walletType[t.from]} ▶ ${walletType[t.to]}`
                }
            });

            // Buy Gold [购买黄金]
            const buyGolds = await UserGoldPrice.findAll({
                where: { user_id: userId, type: 1 },
                attributes: ['id', 'amount', 'gold_count', 'createdAt']
            });
            const newBuyGolds = buyGolds.map(g => {
                return {
                    id: Number(g.id),
                    amount: -Number(g.amount),
                    createdAt: g.createdAt,
                    type: '购买黄金',
                    description: ''
                }
            });

            // Sell Gold [出售黄金]
            const sellGolds = await UserGoldPrice.findAll({
                where: { user_id: userId, type: 2 },
                attributes: ['id', 'amount', 'gold_count', 'createdAt']
            });
            const newSellGolds = sellGolds.map(g => {
                return {
                    id: Number(g.id),
                    amount: Number(g.amount),
                    createdAt: g.createdAt,
                    type: '出售黄金',
                    description: ''
                }
            });

            // Buy Gold Package Bonus [购买黄金礼包奖励]
            const goldPackageBonuses = await GoldPackageBonuses.findAll({
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt']
            });
            const newGoldPackageBonuses = goldPackageBonuses.map(g => {
                return {
                    id: Number(g.id),
                    amount: Number(g.amount),
                    createdAt: g.createdAt,
                    type: '购买黄金礼包奖励',
                    description: ''
                }
            });

            // Buy Masonic Package Bonus [购买共济礼包奖励]
            const masonicPackageBonuses = await MasonicPackageBonuses.findAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['phone_number'],
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt']
            });
            const newMasonicPackageBonuses = masonicPackageBonuses.map(g => {
                return {
                    id: Number(g.id),
                    amount: Number(g.amount),
                    createdAt: g.createdAt,
                    type: '购买共济礼包奖励',
                    description: `${g.from_user ? `来源 ${g.from_user.phone_number} ` : ' '}`
                }
            });

            // 购买共济礼包收益
            const masonicPackageEarnings = await MasonicPackageEarn.findAll({
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt']
            });
            const newMasonicPackageEarnings = masonicPackageEarnings.map(g => {
                return {
                    id: Number(g.id),
                    amount: Number(g.amount),
                    createdAt: g.createdAt,
                    type: '购买共济礼包收益',
                    description: ''
                }
            });

            // Buy Federal Package Bonus [购买联储黄金礼包奖励]
            const federalPackageBonuses = await FederalReserveGoldPackageBonuses.findAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['phone_number'],
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt']
            });
            const newFederalPackageBonuses = federalPackageBonuses.map(g => {
                return {
                    id: Number(g.id),
                    amount: Number(g.amount),
                    createdAt: g.createdAt,
                    type: '购买联储黄金礼包奖励',
                    description: `${g.from_user ? `来源 ${g.from_user.phone_number} ` : ' '}`
                }
            });

            // 联储黄金礼包收益
            const federalPackageEarnings = await FederalReserveGoldPackageEarn.findAll({
                where: { 
                    user_id: userId,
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
                // if createdAt is between 2026-04-23 and 2026-04-27, description is empty
                let desc = typeMap[g.type];
                if (moment(g.createdAt).isBetween(moment('2026-04-23 00:00:00'), moment('2026-04-27 23:59:59')) && g.type === 0) {
                    desc = '余额收益';
                }

                return {
                    id: Number(g.id),
                    amount: Number(g.amount),
                    createdAt: g.createdAt,
                    type: `联储黄金礼包收益`,
                    description: desc
                }
            });

            // Withdrawals [提现]
            const withdrawals = await Withdraw.findAll({
                where: { user_id: userId, status: 1 },
                attributes: ['id', 'amount', 'createdAt']
            });
            const newWithdrawals = withdrawals.map(w => {
                return {
                    id: Number(w.id),
                    amount: -Number(w.amount),
                    createdAt: w.createdAt,
                    type: '提现',
                    description: ''
                }
            });

            // Customize Wallet [管理员调整钱包]
            const customizeWallet = await AdminLog.findAll({
                where: { 
                    type: 'update_wallet',
                    model: 'User',
                    'content.user_id': userId,
                    'content.walletType': 2
                },
                attributes: ['id', 'admin_id', 'url', 'content', 'createdAt']
            });
            const newCustomizeWallet = customizeWallet.map(c => {
                const content = c.content;
                return {
                    id: Number(c.id),
                    amount: content.addOrSubstract == 1 ? Math.abs(Number(content.amount)) : -Math.abs(Number(content.amount)),
                    createdAt: c.createdAt,
                    type: `管理员调整钱包`,
                }
            });

            // Gold Package Return
            const goldPackageReturns = await GoldPackageReturn.findAll({
                where: { user_id: userId },
                attributes: ['id', 'amount', 'package_id', 'description', 'createdAt']
            });
            const packageMap = {
                1: '和衷联储黄金初级礼包 588元',
                2: '和衷联储黄金中级礼包 1288元',
            }
            const newGoldPackageReturns = goldPackageReturns.map(g => {
                return {
                    id: Number(g.id),
                    amount: Number(g.amount),
                    createdAt: g.createdAt,
                    type: `报销`,
                    description: `${packageMap[g.package_id]}`
                }
            });

            // Balance Transfer
            const balanceTransfer = await BalanceTransfer.findAll({
                include: [
                    {
                        model: User,
                        as: 'to',
                        attributes: ['id', 'phone_number']
                    },
                    {
                        model: User,
                        as: 'from',
                        attributes: ['id', 'phone_number']
                    }
                ],
                where: {
                    [Op.or]: [
                        { from_user: userId },
                        { to_user: userId }
                    ],
                    wallet_type: 2
                },
                attributes: ['id', 'wallet_type', 'amount', 'createdAt', 'from_user', 'to_user']
            });
            const newBalanceTransfer = balanceTransfer.map(b => {
                const isSender = b.from_user == userId;
                return {
                    id: Number(b.id),
                    amount: Number(b.amount),
                    createdAt: b.createdAt,
                    type: `余额转账 - ${isSender ? '转出' : '转入'}`,
                    description: `${isSender ? `转到 ${b.to.phone_number}` : `来源 ${b.from.phone_number}`}`
                }
            });

            const mergedData = [
                ...newReward3, 
                ...newTransfers, 
                ...newBuyGolds, 
                ...newSellGolds,
                ...newGoldPackageBonuses,
                ...newMasonicPackageBonuses,
                ...newMasonicPackageEarnings,
                ...newFederalPackageBonuses,
                ...newFederalPackageEarnings,
                ...newWithdrawals,
                ...newCustomizeWallet,
                ...newGoldPackageReturns,
                ...newBalanceTransfer,
            ];

            // Authorization Letter [授权书]
            const letter = await RewardRecord.findOne({
                where: { user_id: userId, reward_id: 6 },
                attributes: ['id', 'is_used', 'createdAt', 'updatedAt']
            });
            if (letter && letter.is_used) {
                mergedData.push({
                    id: Number(letter.id),
                    amount: 100,
                    createdAt: letter.updatedAt,
                    type: '使用上合组织中国区授权书',
                    description: ''
                });
            }

            mergedData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取成功', mergedData);
        } catch (error) {
            errLogger(`[BALANCE_TRACKING][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    BALANCE_TRACKING_QUERY = async (req, res) => {
        try {
            const userId = req.user_id || 80;

            // pagination params
            const page = Math.max(parseInt(req.query.page ?? '1', 10), 1);
            const pageSize = Math.min(Math.max(parseInt(req.query.perPage ?? '20', 10), 1), 100);
            const offset = (page - 1) * pageSize;

            // For "multi-table feed" pagination, we over-fetch from each table then merge+slice.
            // Tune this multiplier depending on typical distribution of records.
            const PER_TABLE_LIMIT = Math.min(pageSize * 3, 200);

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
            };

            const packageMap = {
                1: '和衷联储黄金初级礼包 588元',
                2: '和衷联储黄金中级礼包 1288元',
            };

            // Fetch in parallel (much faster than sequential awaits)
            const [
                reward3,
                transfers,
                buyGolds,
                sellGolds,
                goldPackageBonuses,
                masonicPackageBonuses,
                masonicPackageEarnings,
                federalPackageBonuses,
                federalPackageEarnings,
                withdrawals,
                customizeWallet,
                goldPackageReturns,
                balanceTransfer,
                letter,
                policyPackageBonuses,
                policyPackageEarnings
            ] = await Promise.all([
                RewardRecord.findAll({
                    where: { user_id: userId, reward_id: 3 },
                    attributes: ['id', 'amount', 'createdAt'],
                    order: [['createdAt', 'DESC']],
                    limit: PER_TABLE_LIMIT,
                    offset: 0,
                }),

                Transfer.findAll({
                    where: { user_id: userId, wallet_type: 2 },
                    attributes: ['id', 'from', 'to', 'amount', 'reward_id', 'createdAt'],
                    order: [['createdAt', 'DESC']],
                    limit: PER_TABLE_LIMIT,
                    offset: 0,
                }),

                UserGoldPrice.findAll({
                    where: { user_id: userId, type: 1 },
                    attributes: ['id', 'amount', 'gold_count', 'createdAt'],
                    order: [['createdAt', 'DESC']],
                    limit: PER_TABLE_LIMIT,
                    offset: 0,
                }),

                UserGoldPrice.findAll({
                    where: { user_id: userId, type: 2 },
                    attributes: ['id', 'amount', 'gold_count', 'createdAt'],
                    order: [['createdAt', 'DESC']],
                    limit: PER_TABLE_LIMIT,
                    offset: 0,
                }),

                GoldPackageBonuses.findAll({
                    where: { user_id: userId },
                    attributes: ['id', 'amount', 'createdAt'],
                    order: [['createdAt', 'DESC']],
                    limit: PER_TABLE_LIMIT,
                    offset: 0,
                }),

                MasonicPackageBonuses.findAll({
                    include: {
                        model: User,
                        as: 'from_user',
                        attributes: ['phone_number'],
                    },
                    where: { user_id: userId },
                    attributes: ['id', 'amount', 'createdAt'],
                    order: [['createdAt', 'DESC']],
                    limit: PER_TABLE_LIMIT,
                    offset: 0,
                }),

                MasonicPackageEarn.findAll({
                    include: {
                        model: MasonicPackage,
                        as: 'package',
                        attributes: ['id', 'product_name']
                    },
                    where: { user_id: userId },
                    attributes: ['id', 'amount', 'createdAt'],
                    order: [['createdAt', 'DESC']],
                    limit: PER_TABLE_LIMIT,
                    offset: 0,
                }),

                FederalReserveGoldPackageBonuses.findAll({
                    include: {
                        model: User,
                        as: 'from_user',
                        attributes: ['phone_number'],
                    },
                    where: { user_id: userId },
                    attributes: ['id', 'amount', 'createdAt'],
                    order: [['createdAt', 'DESC']],
                    limit: PER_TABLE_LIMIT,
                    offset: 0,
                }),

                FederalReserveGoldPackageEarn.findAll({
                    where: {
                        user_id: userId,
                        type: { [Op.in]: [0, 2] },
                    },
                    attributes: ['id', 'type', 'amount', 'description', 'createdAt'],
                    order: [['createdAt', 'DESC']],
                    limit: PER_TABLE_LIMIT,
                    offset: 0,
                }),

                Withdraw.findAll({
                    where: { user_id: userId, status: 1 },
                    attributes: ['id', 'amount', 'createdAt'],
                    order: [['createdAt', 'DESC']],
                    limit: PER_TABLE_LIMIT,
                    offset: 0,
                }),

                AdminLog.findAll({
                    where: {
                        type: 'update_wallet',
                        model: 'User',
                        'content.user_id': userId,
                        'content.walletType': 2,
                    },
                    attributes: ['id', 'admin_id', 'url', 'content', 'createdAt'],
                    order: [['createdAt', 'DESC']],
                    limit: PER_TABLE_LIMIT,
                    offset: 0,
                }),

                GoldPackageReturn.findAll({
                    where: { user_id: userId, package_id: { [Op.in]: [1, 2] } },
                    attributes: ['id', 'amount', 'package_id', 'description', 'createdAt'],
                    order: [['createdAt', 'DESC']],
                    limit: PER_TABLE_LIMIT,
                    offset: 0,
                }),

                BalanceTransfer.findAll({
                    include: [
                        { model: User, as: 'to', attributes: ['id', 'phone_number'] },
                        { model: User, as: 'from', attributes: ['id', 'phone_number'] },
                    ],
                    where: {
                        [Op.or]: [{ from_user: userId }, { to_user: userId }],
                        wallet_type: 2,
                    },
                    attributes: ['id', 'wallet_type', 'amount', 'createdAt', 'from_user', 'to_user'],
                    order: [['createdAt', 'DESC']],
                    limit: PER_TABLE_LIMIT,
                    offset: 0,
                }),

                RewardRecord.findOne({
                    where: { user_id: userId, reward_id: 6 },
                    attributes: ['id', 'is_used', 'createdAt', 'updatedAt'],
                }),

                PolicyPackageBonuses.findAll({
                    include: {
                        model: User,
                        as: 'from_user',
                        attributes: ['phone_number'],
                    },
                    where: { user_id: userId },
                    attributes: ['id', 'amount', 'createdAt'],
                    order: [['createdAt', 'DESC']],
                    limit: PER_TABLE_LIMIT,
                    offset: 0,
                }),

                PolicyPackageEarn.findAll({
                    include: {
                        model: PolicyPackage,
                        as: 'package',
                        attributes: ['id', 'product_name']
                    },
                    where: { user_id: userId },
                    attributes: ['id', 'amount', 'createdAt'],
                    order: [['createdAt', 'DESC']],
                    limit: PER_TABLE_LIMIT,
                    offset: 0,
                }),
            ]);

            const newReward3 = reward3.map(r => ({
                id: Number(r.id),
                amount: Number(r.amount),
                createdAt: r.createdAt,
                type: '红包雨奖励',
                description: '',
            }));

            const newTransfers = transfers.map(t => ({
                id: Number(t.id),
                amount: t.from === 2 ? -Number(t.amount) : Number(t.amount),
                createdAt: t.createdAt,
                type: '转账',
                description: `${walletType[t.from]} ▶ ${walletType[t.to]}`,
            }));

            const newBuyGolds = buyGolds.map(g => ({
                id: Number(g.id),
                amount: -Number(g.amount),
                createdAt: g.createdAt,
                type: '购买黄金',
                description: '',
            }));

            const newSellGolds = sellGolds.map(g => ({
                id: Number(g.id),
                amount: Number(g.amount),
                createdAt: g.createdAt,
                type: '出售黄金',
                description: '',
            }));

            const newGoldPackageBonuses = goldPackageBonuses.map(g => ({
                id: Number(g.id),
                amount: Number(g.amount),
                createdAt: g.createdAt,
                type: '购买黄金礼包奖励',
                description: '',
            }));

            const newMasonicPackageBonuses = masonicPackageBonuses.map(g => ({
                id: Number(g.id),
                amount: Number(g.amount),
                createdAt: g.createdAt,
                type: '购买共济礼包奖励',
                description: g.from_user ? `来源 ${g.from_user.phone_number}` : '',
            }));

            const newMasonicPackageEarnings = masonicPackageEarnings.map(g => ({
                id: Number(g.id),
                amount: Number(g.amount),
                createdAt: g.createdAt,
                type: '上合终身授权计划收益',
                description: g.package ? g.package.product_name : '',
            }));

            const newFederalPackageBonuses = federalPackageBonuses.map(g => ({
                id: Number(g.id),
                amount: Number(g.amount),
                createdAt: g.createdAt,
                type: '购买联储黄金礼包奖励',
                description: g.from_user ? `来源 ${g.from_user.phone_number}` : '',
            }));

            const newFederalPackageEarnings = federalPackageEarnings.map(g => {
                const typeMap = { 0: '储备收益', 2: '本金返还' };
                let desc = typeMap[g.type] ?? '';

                return {
                    id: Number(g.id),
                    amount: Number(g.amount),
                    createdAt: g.createdAt,
                    type: '联储黄金礼包收益',
                    description: desc.concat('-余额'),
                };
            });

            const newWithdrawals = withdrawals.map(w => ({
                id: Number(w.id),
                amount: -Number(w.amount),
                createdAt: w.createdAt,
                type: '提现',
                description: '',
            }));

            const newCustomizeWallet = customizeWallet.map(c => {
                const content = c.content ?? {};
                const amt = Math.abs(Number(content.amount ?? 0));
                return {
                    id: Number(c.id),
                    amount: content.addOrSubstract == 1 ? amt : -amt,
                    createdAt: c.createdAt,
                    type: '系统操作',
                    description: '',
                };
            });

            const newGoldPackageReturns = goldPackageReturns.map(g => ({
                id: Number(g.id),
                amount: Number(g.amount),
                createdAt: g.createdAt,
                type: '和衷联储礼包报销',
                description: packageMap[g.package_id] ? packageMap[g.package_id] : '',
            }));

            const newBalanceTransfer = balanceTransfer.map(b => {
                const isSender = b.from_user == userId;
                return {
                    id: Number(b.id),
                    amount: isSender ? -Number(b.amount) : Number(b.amount), // IMPORTANT: direction fix
                    createdAt: b.createdAt,
                    type: `余额转账 - ${isSender ? '转出' : '转入'}`,
                    description: isSender ? `转到 ${b.to?.phone_number ?? ''}` : `来源 ${b.from?.phone_number ?? ''}`,
                };
            });

            const newPolicyPackageBonuses = policyPackageBonuses.map(g => ({
                id: Number(g.id),
                amount: Number(g.amount),
                createdAt: g.createdAt,
                type: '上合贡献政策奖励',
                description: g.from_user ? `来源 ${g.from_user.phone_number}` : '',
            }));

            const newPolicyPackageEarnings = policyPackageEarnings.map(g => ({
                id: Number(g.id),
                amount: Number(g.amount),
                createdAt: g.createdAt,
                type: '上合贡献政策收益',
                description: g.package ? g.package.product_name : '',
            }));

            let mergedData = [
                ...newReward3,
                ...newTransfers,
                ...newBuyGolds,
                ...newSellGolds,              // <-- you forgot to merge sellGolds in your original code
                ...newGoldPackageBonuses,
                ...newMasonicPackageBonuses,
                ...newMasonicPackageEarnings,
                ...newFederalPackageBonuses,
                ...newFederalPackageEarnings,
                ...newWithdrawals,
                ...newCustomizeWallet,
                ...newGoldPackageReturns,
                ...newBalanceTransfer,
                ...newPolicyPackageBonuses,
                ...newPolicyPackageEarnings,
            ];

            // Authorization Letter [授权书]
            if (letter && letter.is_used) {
                mergedData.push({
                    id: Number(letter.id),
                    amount: 100,
                    createdAt: letter.updatedAt,
                    type: '使用上合组织中国区授权书',
                    description: '',
                });
            }

            // Sort global feed
            mergedData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

            // Paginate merged feed
            const paged = mergedData.slice(offset, offset + pageSize);

            // Best-effort hasMore (not exact total)
            const hasMore = mergedData.length > offset + pageSize;

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取成功', {
                data: paged,
                meta: { page, pageSize, hasMore },
            });
        } catch (error) {
            errLogger(`[BALANCE_TRACKING_QUERY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    CHECK_ALREADY_JOINED_MEETING = async (userId, meeting_id, meetingCode) => {
        try {
            const cacheKey = `attended_meeting_${userId}_${meeting_id}`;
            let cachedRecord = await this.redisHelper.getValue(cacheKey);
            if (!cachedRecord || cachedRecord === '0') {
                const existingRecord = await AttendedMeeting.findOne({
                    where: {
                        user_id: userId,
                        meeting_id: meeting_id,
                        meeting_code: meetingCode
                    },
                    attributes: ['id'],
                    useMaster: true
                });
                cachedRecord = existingRecord ? '1' : '0';
                await this.redisHelper.setValue(cacheKey, cachedRecord, 3600); // cache for 1 hour
            }
            return cachedRecord === '1';
        } catch (error) {
            errLogger(`[CHECK_ALREADY_JOINED_MEETING][${userId}]: ${error.stack}`);
            return false;
        }
    }

    ACTIVE_MEETING = async (req, res) => {
        try {
            let meeting = await this.redisHelper.getValue('active_meeting');
            if (meeting) {
                meeting = JSON.parse(meeting);
            } else {
                meeting = await Meeting.findOne({
                    where: {
                        is_active: {
                            [Op.ne]: 0
                        },
                    },
                    order: [['createdAt', 'DESC']],
                    useMaster: true
                });
                if (meeting) {
                    await this.redisHelper.setValue('active_meeting', JSON.stringify(meeting));
                }
            }

            if (!meeting) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '暂无活动会议', {});
            }

            const userId = req.user_id;
            const meetingCode = meeting.meeting_code;
            const already_joined = await this.CHECK_ALREADY_JOINED_MEETING(userId, meeting.id, meetingCode);

            delete meeting.meeting_code; // 不返回福利码

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取成功', { meeting, already_joined });
        } catch (error) {
            errLogger(`[ACTIVE_MEETING][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    CHECK_MEETING_CODE = async (req, res) => {
        const lockKey = `check_meeting_code_${req.user_id}`;
        try {
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            const locked = await this.redisHelper.setLock(lockKey, 1, 3);
            if (locked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            let meeting = await this.redisHelper.getValue('active_meeting');
            if (meeting) {
                meeting = JSON.parse(meeting);
            } else {
                meeting = await Meeting.findByPk(req.params.id, { useMaster: true });
                await this.redisHelper.setValue('active_meeting', JSON.stringify(meeting));
            }
            if (!meeting) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '会议不存在', {});
            }

            if (meeting.is_active !== 2) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '会议未结束', {});
            }
            
            const userId = req.user_id;
            const meetingCode = req.params.code;
            if (meeting.meeting_code !== meetingCode) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '福利码错误', {});
            }

            const already_joined = await this.CHECK_ALREADY_JOINED_MEETING(userId, meeting.id, meetingCode);
            if (already_joined) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已参加过本次会议', {});
            }

            const countKey = `MEETING:${meeting.id}:USED_CODE`;
            const usedCode = await this.redisHelper.incrementValue(countKey);
            if (usedCode > Number(meeting.total_release_code)) {
                await this.redisHelper.decrementValue(countKey);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您来迟了，今日福利码已发完。', {});
            }

            meeting.used_code = Number(meeting.used_code) + 1;
            await this.redisHelper.setValue('active_meeting', JSON.stringify(meeting));

            // const rewardAmount = this.getRandomInt(1, 10); // 随机奖励1-10元
            const rewardAmount = 1;
            const QUEUE_KEY = 'QUEUE:MEETING_REWARD_PROCESS';
            const queueData = {
                user_id: userId,
                meeting_id: meeting.id,
                meeting_code: meetingCode,
                reward_amount: rewardAmount,
            }

            const memberKey = `${userId}:${meeting.id}`;
            const added = await this.redisHelper.sAddValue('meeting_reward_queue_dedupe', memberKey);
            if (added === 1) {
                await this.redisHelper.rPushValue(QUEUE_KEY, JSON.stringify(queueData));
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, `参加会议成功，获得奖励${rewardAmount}元`, { reward_amount: rewardAmount });

        } catch (error) {
            errLogger(`[CHECK_MEETING_CODE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ATTENDED_MEETINGS = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            
            const { count, rows } = await AttendedMeeting.findAndCountAll({
                where: { user_id: userId },
                include: {
                    model: Meeting,
                    as: 'meeting',
                    attributes: ['id', 'title', 'cover', 'speaker', 'start_time', 'location', 'link', 'is_active', 'createdAt']
                },
                order: [['createdAt', 'DESC']],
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取成功', data);
        } catch (error) {
            errLogger(`[ATTENDED_MEETINGS][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    CASH_FLOW = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 20);
            const offset = this.getOffset(page, perPage);

            const { count, rows } = await CashFlow.findAndCountAll({
                attributes: ['id', 'wallet_type', 'type', 'amount', 'flow_status', 'description', 'createdAt'],
                where: { user_id: userId },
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取成功', data);
        } catch (error) {
            errLogger(`[CASH_FLOW][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ALL_PRODUCT_HISTORY_OLD = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = Math.max(parseInt(req.query.page ?? '1', 10), 1);
            const pageSize = Math.min(Math.max(parseInt(req.query.perPage ?? '20', 10), 1), 100);
            const offset = (page - 1) * pageSize;
            
            // Models GoldPackageHistory, MasonicFundHistory, PolicyPackageHistory, FederalReserveGoldPackageHistory, ShanghaiCooperationHistory
            const PER_TABLE_LIMIT = Math.min(pageSize * 5, 200);

            const [
                goldCount,
                masonicCount,
                policyCount,
                federalCount,
                shanghaiCount,
                goldPackageHistory,
                masonicFundHistory,
                policyPackageHistory,
                federalReserveGoldPackageHistory,
                shanghaiCooperationHistory
            ] = await Promise.all([
                GoldPackageHistory.count({ where: { user_id: userId } }),
                MasonicPackageHistory.count({ where: { user_id: userId } }),
                PolicyPackageHistory.count({ where: { user_id: userId } }),
                FederalReserveGoldPackageHistory.count({ where: { user_id: userId } }),
                ShanghaiCooperationHistory.count({ where: { user_id: userId } }),
                
                GoldPackageHistory.findAll({
                    where: { user_id: userId },
                    attributes: ['id', 'package_id', 'price', 'createdAt'],
                    order: [['createdAt', 'DESC']],
                    limit: PER_TABLE_LIMIT,
                    offset: 0,
                }),
                MasonicPackageHistory.findAll({    
                    where: { user_id: userId },
                    include: {
                        model: MasonicPackage,
                        as: 'package',
                        attributes: ['id', 'product_name']
                    },
                    attributes: ['id', 'price', 'createdAt'],
                    order: [['createdAt', 'DESC']],
                    limit: PER_TABLE_LIMIT,
                    offset: 0,
                }),
                PolicyPackageHistory.findAll({    
                    where: { user_id: userId },
                    include: {
                        model: PolicyPackage,
                        as: 'package',
                        attributes: ['id', 'product_name']
                    },
                    attributes: ['id', 'price', 'createdAt'],
                    order: [['createdAt', 'DESC']],
                    limit: PER_TABLE_LIMIT,
                    offset: 0,  
                }),
                FederalReserveGoldPackageHistory.findAll({    
                    where: { user_id: userId },
                    include: {
                        model: FederalReserveGoldPackage,
                        as: 'package',
                        attributes: ['id', 'product_name']
                    },
                    attributes: ['id', 'price', 'createdAt'],
                    order: [['createdAt', 'DESC']],
                    limit: PER_TABLE_LIMIT,
                    offset: 0,
                }),
                ShanghaiCooperationHistory.findAll({    
                    where: { user_id: userId },
                    include: {
                        model: ShanghaiCooperation,
                        as: 'package',
                        attributes: ['id', 'product_name']
                    },
                    attributes: ['id', 'price', 'createdAt'],
                    order: [['createdAt', 'DESC']],
                    limit: PER_TABLE_LIMIT,
                    offset: 0,
                }),
            ]);

            const goldPackageMap =  goldPackageHistory.map(g => ({
                type: `黄金礼包`,
                product_name: g.package_id == 1 ? '和衷联储黄金初级礼包 588元' : '和衷联储黄金中级礼包 1288元',
                amount: Number(g.price),
                createdAt: g.createdAt,
            }));

            const masonicFundMap = masonicFundHistory.map(m => ({
                type: `终身授权`,
                product_name: m.package ? m.package.product_name : '',
                amount: Number(m.price),
                createdAt: m.createdAt,
            }));

            const policyPackageMap = policyPackageHistory.map(p => ({
                type: `贡献`,
                product_name: p.package ? p.package.product_name : '',
                amount: Number(p.price),
                createdAt: p.createdAt,
            }));

            const federalReserveGoldPackageMap = federalReserveGoldPackageHistory.map(f => ({
                type: `联储`,
                product_name: f.package ? f.package.product_name : '',
                amount: Number(f.price),
                createdAt: f.createdAt,
            }));

            const shanghaiCooperationMap = shanghaiCooperationHistory.map(s => ({
                type: `纪念币`,
                product_name: s.package ? s.package.product_name : '',
                amount: Number(s.price),
                createdAt: s.createdAt,
            }));

            let mergedData = [
                ...goldPackageMap,
                ...masonicFundMap,
                ...policyPackageMap,
                ...federalReserveGoldPackageMap,
                ...shanghaiCooperationMap
             ];

            mergedData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

            const paged = mergedData.slice(offset, offset + pageSize);

            // const hasMore = mergedData.length > offset + pageSize;

            const total = goldCount + masonicCount + policyCount + federalCount + shanghaiCount;
            const totalPages = Math.ceil(total / pageSize);
            const hasMore = page < totalPages;

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取成功', {
                data: paged,
                meta: { page, pageSize, total, totalPages, hasMore },
            });

        } catch (error) {
            console.log('[ALL_PRODUCT_HISTORY]', error);
            errLogger(`[ALL_PRODUCT_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ALL_PRODUCT_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = Math.max(parseInt(req.query.page ?? '1', 10), 1);
            const pageSize = Math.min(Math.max(parseInt(req.query.perPage ?? '20', 10), 1), 100);
            const offset = (page - 1) * pageSize;

            const unionQuery = `
                SELECT 
                    gph.id AS history_id,
                    '黄金礼包' AS type,
                    CASE
                        WHEN gph.package_id = 1 THEN '和衷联储黄金初级礼包 588元'
                        ELSE '和衷联储黄金中级礼包 1288元'
                    END AS product_name,
                    gph.price AS price,
                    gph.createdAt AS createdAt
                FROM gold_package_history gph
                WHERE gph.user_id = :userId

                UNION ALL

                SELECT
                    mph.id AS history_id,
                    '终身授权' AS type,
                    mp.product_name AS product_name,
                    mph.price AS price,
                    mph.createdAt AS createdAt
                FROM masonic_package_history mph
                LEFT JOIN masonic_packages mp ON mp.id = mph.package_id
                WHERE mph.user_id = :userId

                UNION ALL

                SELECT
                    pph.id AS history_id,
                    '贡献' AS type,
                    pp.product_name AS product_name,
                    pph.price AS price,
                    pph.createdAt AS createdAt
                FROM policy_package_history pph
                LEFT JOIN policy_packages pp ON pp.id = pph.package_id
                WHERE pph.user_id = :userId

                UNION ALL

                SELECT
                    frh.id AS history_id,
                    '联储' AS type,
                    frgp.product_name AS product_name,
                    frh.price AS price,
                    frh.createdAt AS createdAt
                FROM federal_reserve_gold_package_history frh
                LEFT JOIN federal_reserve_gold_packages frgp ON frgp.id = frh.package_id
                WHERE frh.user_id = :userId

                UNION ALL

                SELECT
                    sch.id AS history_id,
                    '纪念币' AS type,
                    sc.product_name AS product_name,
                    sch.price AS price,
                    sch.createdAt AS createdAt
                FROM shanghai_cooperation_history sch
                LEFT JOIN shanghai_cooperation sc ON sc.id = sch.package_id
                WHERE sch.user_id = :userId
            
                UNION ALL

                SELECT
                    gpph.id AS history_id,
                    '黄金增值' AS type,
                    gpp.product_name AS product_name,
                    gpph.price AS price,
                    gpph.createdAt AS createdAt
                FROM gold_appreciation_package_history gpph
                LEFT JOIN gold_appreciation_packages gpp ON gpp.id = gpph.package_id
                WHERE gpph.user_id = :userId

                UNION ALL

                SELECT
                    prph.id AS history_id,
                    '个人储备计划' AS type,
                    prp.product_name AS product_name,
                    prph.price AS price,
                    prph.createdAt AS createdAt
                FROM personal_reserve_package_history prph
                LEFT JOIN personal_reserve_packages prp ON prp.id = prph.package_id
                WHERE prph.user_id = :userId
            `;

            const dataQuery = `
                SELECT *
                FROM (
                    ${unionQuery}
                ) AS merged
                ORDER BY createdAt DESC, type DESC, history_id DESC
                LIMIT :pageSize OFFSET :offset
            `;

            const countQuery = `
                SELECT COUNT(*) AS total
                FROM (
                    ${unionQuery}
                ) AS merged
            `;

            const [data, countResult] = await Promise.all([
                db.query(dataQuery, {
                    replacements: {
                        userId,
                        pageSize,
                        offset
                    },
                    type: QueryTypes.SELECT
                }),
                db.query(countQuery, {
                    replacements: {
                        userId
                    },
                    type: QueryTypes.SELECT
                })
            ]);

            const formattedData = data.map(item => ({
                ...item,
                price: Number(item.price)
            }));

            const total = Number(countResult[0]?.total ?? 0);
            const totalPages = Math.ceil(total / pageSize);
            const hasMore = page < totalPages;

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取成功', {
                data: formattedData,
                meta: { page, pageSize, total, totalPages, hasMore },
            });
        } catch (error) {
            console.log('[ALL_PRODUCT_HISTORY]', error);
            errLogger(`[ALL_PRODUCT_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ALL_PRODUCT_EARNING_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = Math.max(parseInt(req.query.page ?? '1', 10), 1);
            const pageSize = Math.min(Math.max(parseInt(req.query.perPage ?? '20', 10), 1), 100);
            const offset = (page - 1) * pageSize;

            const unionQuery = `
                SELECT
                    '黄金礼包' AS type,
                    CASE
                        WHEN gpr.package_id = 1 THEN 588
                        WHEN gpr.package_id = 2 THEN 1288
                        ELSE 0
                    END AS product_price,
                    CASE
                        WHEN gpr.package_id = 1 THEN '和衷联储黄金初级礼包 588元'
                        WHEN gpr.package_id = 2 THEN '和衷联储黄金中级礼包 1288元'
                        ELSE ''
                    END AS product_name,
                    gpr.amount AS amount,
                    gpr.description AS description,
                    gpr.createdAt AS createdAt
                FROM gold_package_return gpr
                WHERE gpr.user_id = :userId
                AND gpr.package_id IN (1, 2)

                UNION ALL

                SELECT
                    '终身授权' AS type,
                    COALESCE(mph.price, 0) AS product_price,
                    COALESCE(mp.product_name, '') AS product_name,
                    mpe.amount AS amount,
                    mpe.description AS description,
                    mpe.createdAt AS createdAt
                FROM masonic_package_earn mpe
                LEFT JOIN masonic_package_history mph ON mph.id = mpe.package_history_id
                LEFT JOIN masonic_packages mp ON mp.id = mpe.package_id
                WHERE mpe.user_id = :userId

                UNION ALL

                SELECT
                    '贡献' AS type,
                    COALESCE(pph.price, 0) AS product_price,
                    COALESCE(pp.product_name, '') AS product_name,
                    ppe.amount AS amount,
                    ppe.description AS description,
                    ppe.createdAt AS createdAt
                FROM policy_package_earn ppe
                LEFT JOIN policy_package_history pph ON pph.id = ppe.package_history_id
                LEFT JOIN policy_packages pp ON pp.id = ppe.package_id
                WHERE ppe.user_id = :userId

                UNION ALL

                SELECT
                    '联储' AS type,
                    COALESCE(frgph.price, 0) AS product_price,
                    COALESCE(frgp.product_name, '') AS product_name,
                    frgpe.amount AS amount,
                    CASE
                        WHEN frgpe.type = 0 THEN '储备收益'
                        WHEN frgpe.type = 1 THEN '个人黄金'
                        WHEN frgpe.type = 2 THEN '本金返还'
                        ELSE ''
                    END AS description,
                    frgpe.createdAt AS createdAt
                FROM federal_reserve_gold_package_earn frgpe
                LEFT JOIN federal_reserve_gold_package_history frgph ON frgph.id = frgpe.package_history_id
                LEFT JOIN federal_reserve_gold_packages frgp ON frgp.id = frgpe.package_id
                WHERE frgpe.user_id = :userId

                UNION ALL

                SELECT
                    '纪念币' AS type,
                    COALESCE(sch.price, 0) AS product_price,
                    COALESCE(sc.product_name, '') AS product_name,
                    sce.amount AS amount,
                    CASE
                        WHEN sce.type = 0 THEN '共济基金返还'
                        WHEN sce.type = 1 THEN '兑换价值返还'
                        WHEN sce.type = 2 THEN '本金返还'
                        ELSE ''
                    END AS description,
                    sce.createdAt AS createdAt
                FROM shanghai_cooperation_earn sce
                LEFT JOIN shanghai_cooperation_history sch ON sch.id = sce.package_history_id
                LEFT JOIN shanghai_cooperation sc ON sc.id = sce.package_id
                WHERE sce.user_id = :userId

                UNION ALL

                SELECT
                    '黄金增值' AS type,
                    COALESCE(gapph.price, 0) AS product_price,
                    COALESCE(gapp.product_name, '') AS product_name,
                    gappe.amount AS amount,
                    CASE
                        WHEN gappe.type = 0 THEN '黄金增值金'
                        WHEN gappe.type = 1 THEN '战略储备金'
                        WHEN gappe.type = 2 THEN '本金返还'
                        ELSE ''
                    END AS description,
                    gappe.createdAt AS createdAt
                FROM gold_appreciation_package_earn gappe
                LEFT JOIN gold_appreciation_package_history gapph ON gapph.id = gappe.package_history_id
                LEFT JOIN gold_appreciation_packages gapp ON gapp.id = gappe.package_id
                WHERE gappe.user_id = :userId

                UNION ALL

                SELECT
                    '个人储备计划' AS type,
                    COALESCE(prph.price, 0) AS product_price,
                    COALESCE(prp.product_name, '') AS product_name,
                    prpe.amount AS amount,
                    CASE
                        WHEN prpe.type = 0 THEN '储备现金'
                        WHEN prpe.type = 1 THEN '个人黄金兑换值'
                        WHEN prpe.type = 2 THEN '储备费'
                        ELSE ''
                    END AS description,
                    prpe.createdAt AS createdAt
                FROM personal_reserve_package_earn prpe
                LEFT JOIN personal_reserve_package_history prph ON prph.id = prpe.package_history_id
                LEFT JOIN personal_reserve_packages prp ON prp.id = prpe.package_id
                WHERE prpe.user_id = :userId

                UNION ALL

                SELECT
                    '贡献' AS type,
                    0 AS product_price,
                    '共济基金' AS product_name,
                    mfh.amount AS amount,
                    '上合贡献政策收益' AS description,
                    mfh.createdAt AS createdAt
                FROM masonic_fund_history mfh
                WHERE mfh.user_id = :userId
                AND description LIKE '%上合贡献政策 - 定时任务发共济基金%'
            `;

            const dataQuery = `
                SELECT *
                FROM (
                    ${unionQuery}
                ) AS merged
                ORDER BY createdAt DESC
                LIMIT :pageSize OFFSET :offset
            `;

            const countQuery = `
                SELECT COUNT(*) AS total
                FROM (
                    ${unionQuery}
                ) AS merged
            `;

            const [data, countResult] = await Promise.all([
                db.query(dataQuery, {
                    replacements: {
                        userId,
                        pageSize,
                        offset
                    },
                    type: QueryTypes.SELECT
                }),
                db.query(countQuery, {
                    replacements: {
                        userId
                    },
                    type: QueryTypes.SELECT
                })
            ]);

            const formattedData = data.map(item => {
                let amount = Number(item.amount);
                return {
                    id: item.id,
                    type: item.type,
                    amount: amount,
                    description: item.description ?? '',
                    createdAt: item.createdAt,
                    package: {
                        name: item.product_name,
                    },
                    package_history: {
                        price: Number(item.product_price)
                    }
                }
            });

            const total = Number(countResult[0]?.total ?? 0);
            const totalPages = Math.ceil(total / pageSize);
            const hasMore = page < totalPages;

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取成功', {
                data: formattedData,
                meta: { page, pageSize, total, totalPages, hasMore },
            });

        } catch (error) {
            console.log('[ALL_PRODUCT_EARNING_HISTORY]', error);
            errLogger(`[ALL_PRODUCT_EARNING_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ALL_PRODUCT_BONUS_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = Math.max(parseInt(req.query.page ?? '1', 10), 1);
            const pageSize = Math.min(Math.max(parseInt(req.query.perPage ?? '20', 10), 1), 100);
            const offset = (page - 1) * pageSize;

            const unionQuery = `
                SELECT
                    '黄金礼包' AS type,
                    gpb.amount AS amount,
                    gpb.createdAt AS createdAt,
                    COALESCE(gpb.description, '') AS description
                FROM gold_package_bonuses gpb
                WHERE gpb.user_id = :userId

                UNION ALL

                SELECT
                    '终身授权' AS type,
                    mpb.amount AS amount,
                    mpb.createdAt AS createdAt,
                    COALESCE(mpb.description, '') AS description
                FROM masonic_package_bonuses mpb
                WHERE mpb.user_id = :userId

                UNION ALL

                SELECT
                    '贡献' AS type,
                    ppb.amount AS amount,
                    ppb.createdAt AS createdAt,
                    COALESCE(ppb.description, '') AS description
                FROM policy_package_bonuses ppb
                WHERE ppb.user_id = :userId

                UNION ALL

                SELECT
                    '联储' AS type,
                    frgpb.amount AS amount,
                    frgpb.createdAt AS createdAt,
                    COALESCE(frgpb.description, '') AS description
                FROM federal_reserve_gold_package_bonuses frgpb
                WHERE frgpb.user_id = :userId

                UNION ALL

                SELECT
                    '纪念币' AS type,
                    scb.amount AS amount,
                    scb.createdAt AS createdAt,
                    COALESCE(scb.description, '') AS description
                FROM shanghai_cooperation_bonuses scb
                WHERE scb.user_id = :userId

                UNION ALL

                SELECT
                    '黄金增值' AS type,
                    gappb.amount AS amount,
                    gappb.createdAt AS createdAt,
                    COALESCE(gappb.description, '') AS description
                FROM gold_appreciation_package_bonuses gappb
                WHERE gappb.user_id = :userId

                UNION ALL

                SELECT
                    '个人储备计划' AS type,
                    prpb.amount AS amount,
                    prpb.createdAt AS createdAt,
                    COALESCE(prpb.description, '') AS description
                FROM personal_reserve_package_bonuses prpb
                WHERE prpb.user_id = :userId
            `;

            const dataQuery = `
                SELECT *
                FROM (
                    ${unionQuery}
                ) AS merged
                ORDER BY createdAt DESC
                LIMIT :pageSize OFFSET :offset
            `;

            const countQuery = `
                SELECT COUNT(*) AS total
                FROM (
                    ${unionQuery}
                ) AS merged
            `;

            const [data, countResult] = await Promise.all([
                db.query(dataQuery, {
                    replacements: {
                        userId,
                        pageSize,
                        offset
                    },
                    type: QueryTypes.SELECT
                }),
                db.query(countQuery, {
                    replacements: {
                        userId
                    },
                    type: QueryTypes.SELECT
                })
            ]);

            const formattedData = data.map(item => ({
                ...item,
                amount: Number(item.amount)
            }));

            const total = Number(countResult[0]?.total ?? 0);
            const totalPages = Math.ceil(total / pageSize);
            const hasMore = page < totalPages;

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取成功', {
                data: formattedData,
                meta: { page, pageSize, total, totalPages, hasMore },
            });

        } catch (error) {
            console.log('[ALL_PRODUCT_BONUS_HISTORY]', error);
            errLogger(`[ALL_PRODUCT_BONUS_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GOLD_APPRECIATION_PACKAGE = async (req, res) => {
        try {
            let packages = await this.redisHelper.getValue('gold_appreciation_packages');
            if (packages) {
                packages = JSON.parse(packages);
            } else {
                packages = await GoldAppreciationPackage.findAll({
                    include: {
                        model: GoldAppreciationPackage,
                        as: 'send_package',
                        attributes: ['id', 'product_name']
                    },
                    where: {
                        status: {
                            [Op.ne]: 2
                        }
                    },
                    useMaster: true
                });
                await this.redisHelper.setValue('gold_appreciation_packages', JSON.stringify(packages));
            }

            let package_description = await this.redisHelper.getValue('gold_appreciation_package_description');
            if (!package_description) {
                const conf = await Config.findOne({ where: { type: 'gold_appreciation_package_description' } });
                package_description = conf ? conf.val : '';
                await this.redisHelper.setValue('gold_appreciation_package_description', package_description);
            }
            let package_period = await this.redisHelper.getValue('gold_appreciation_package_period');
            if (!package_period) {
                const conf = await Config.findOne({ where: { type: 'gold_appreciation_package_period' } });
                package_period = conf ? conf.val : '';
                await this.redisHelper.setValue('gold_appreciation_package_period', package_period);
            }
            let release_qty = await this.redisHelper.getValue('gold_appreciation_package_daily_release_qty');
            if (!release_qty) {
                const conf = await Config.findOne({ where: { type: 'gold_appreciation_package_daily_release_qty' } });
                release_qty = conf ? conf.val : '';
                await this.redisHelper.setValue('gold_appreciation_package_daily_release_qty', release_qty);
            }

            const data = {
                package_description: package_description,
                package_period: package_period,
                release_qty: release_qty,
                packages: packages
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[GOLD_APPRECIATION_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    FREE_GOLD_APPRECIATION_PACKAGE = async (req, res) => {
        try {
            let packages = await this.redisHelper.getValue('free_gold_appreciation_packages');
            if (packages) {
                packages = JSON.parse(packages);
            } else {
                packages = await GoldAppreciationPackage.findAll({
                    where: {
                        can_new_registered_user_get_free: 1
                    }
                });
                await this.redisHelper.setValue('free_gold_appreciation_packages', JSON.stringify(packages));
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', { packages });
        } catch (error) {
            errLogger(`[FREE_GOLD_APPRECIATION_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    BUY_GOLD_APPRECIATION_PACKAGE = async (req, res) => {

        const lockKey = `lock:buy-gold-appreciation-package:${req.ip}`;
        let redisLocked = false;
        const PROCESSING_KEY = `gold_appreciation_package_processing_${req.user_id}`
        try {
            let buyOnOff = await this.redisHelper.getValue('buy_product_on_off');
            if (!buyOnOff) {
                const conf = await Config.findOne({ where: { type: 'buy_product_on_off' }, attributes: ['val'] });
                buyOnOff = conf ? Number(conf.val) : 0;
            }
            if (Number(buyOnOff) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂不可用', {});
            }
            
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 120); // 2 minutes

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            let openPeriod = await this.redisHelper.getValue('gold_appreciation_package_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'gold_appreciation_package_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('gold_appreciation_package_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `上合黄金增值计划购买时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }                 
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `上合黄金增值计划购买时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }
            
            const gPackage = await GoldAppreciationPackage.findByPk(req.params.id, { useMaster: true });
            if (!gPackage) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '礼包不存在', {});
            }

            if (gPackage.status === 2) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '礼包已下架', {});
            }

            if (gPackage.status === 3) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '礼包已售罄', {});
            }

            if (gPackage.purchase_limit === 'DAILY' && gPackage.quantity_limit > 0) {
                const historyCount = await GoldAppreciationPackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        createdAt: {
                            [Op.between]: [moment().startOf('day').toDate(), moment().endOf('day').toDate()]
                        },
                        price: { [Op.gt]: 0 },
                        description: { [Op.ne]: '新注册用户福利' }
                    },
                    useMaster: true
                });
                if (historyCount >= gPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '今日已购买过该礼包', {});
                }
            }

            if (gPackage.purchase_limit === 'TOTAL' && gPackage.quantity_limit > 0) {
                const historyCount = await GoldAppreciationPackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        package_id: gPackage.id,
                        price: { [Op.gt]: 0 },
                        description: { [Op.ne]: '新注册用户福利' }
                    },
                    useMaster: true
                });
                console.log(historyCount, gPackage.quantity_limit);
                if (historyCount >= gPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已经购买了该礼包', {});
                }
            }

            const userId = req.user_id;
            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'have_reward_6', 'payment_password', 'initial_buy_product_date', 'total_assets', 'daily_product_earn'],
                useMaster: true
            });
            if (!user.kyc) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            let reserveAmount = Number(gPackage.price);
            let balanceAmount = 0;
            if (Number(user.reserve_fund) < Number(gPackage.price)) {
                // balanceAmount = Number(gPackage.price) - Number(user.reserve_fund);
                // reserveAmount = Number(user.reserve_fund);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }
            // if (balanceAmount > 0 && Number(user.balance) < balanceAmount) {
            //     await this.redisHelper.deleteKey(PROCESSING_KEY);
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '合并支付-余额不足!', {});
            // }

            const goldPrice = await GoldPrice.findOne({
                order: [['createdAt', 'DESC']],
            });

            const isAssetActive = await this.is_asset_treasure_active();
            const walletType = isAssetActive ? 3 : 2; // 3:资产宝, 2:余额
            const walletColumn = isAssetActive ? 'total_assets' : 'balance';

            const t = await db.transaction();
            try {
                if (reserveAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 1,
                        model: 'GoldAppreciationPackageHistory',
                        type: `购买上合黄金增值计划`,
                        amount: reserveAmount,
                        before_amount: Number(user.reserve_fund),
                        after_amount: Number(user.reserve_fund) - reserveAmount,
                        flow_status: 'OUT',
                        description: `${gPackage.product_name}${balanceAmount > 0 ? ' - 合并支付' : ''}`,
                    }, { transaction: t });
                }

                if (balanceAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 2,
                        model: 'GoldAppreciationPackageHistory',
                        type: `购买上合黄金增值计划`,
                        amount: balanceAmount,
                        before_amount: Number(user.balance),
                        after_amount: Number(user.balance) - balanceAmount,
                        flow_status: 'OUT',
                        description: `${gPackage.product_name} - 合并支付`,
                    }, { transaction: t });
                }

                const updates = {
                    reserve_fund: Number(user.reserve_fund) - reserveAmount,
                    balance: Number(user.balance) - balanceAmount
                };
                if (!user.initial_buy_product_date) {
                    updates.initial_buy_product_date = new Date();
                }
                // await user.update(updates, { transaction: t });

                const pkgHistory = [];
                let fragmentPackages = [];
                let goldGrams = {};
                let totalEarn = 0;
                if (gPackage.buy_one_get_quantity > 0) {
                    const randomNumber = this.commonHelper.randomNumber(6);

                    let beforeAmount = Number(user[walletColumn]);
                    
                    for (let index = 0; index <= gPackage.buy_one_get_quantity; index++) {
                        let obj = null;

                        // 购买本产品后赠送的其他产品ID
                        if (index > 0 && gPackage.is_send_other_package && gPackage.send_other_package_id != gPackage.id) {
                            const otherPackage = await GoldAppreciationPackage.findByPk(gPackage.send_other_package_id, { useMaster: true });
                            if (!otherPackage) {
                                await t.rollback();
                                await this.redisHelper.deleteKey(PROCESSING_KEY);
                                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '赠送的其他礼包不存在', {});
                            }

                            obj = {
                                relation: user.relation,
                                user_id: user.id,
                                package_id: otherPackage.id,
                                price: 0,
                                reserve_earn: otherPackage.reserve_earn,
                                gold_appreciation_earn: otherPackage.gold_appreciation_earn,
                                period: otherPackage.period,
                                return_date: moment().add(otherPackage.release_reserve_earn_at, 'days').toDate(),
                                gold_appreciation_earn_count_remain: otherPackage.period,
                                description: `Group[${userId}-${randomNumber}]: ${index + 1}`
                            }
                            if (otherPackage.give_fragment) {
                                fragmentPackages.push({ package_id: otherPackage.id, package_history_id: null });
                            }
                        } else {
                            obj = {
                                relation: user.relation,
                                user_id: user.id,
                                package_id: gPackage.id,
                                price: index == 0 ? gPackage.price : 0,
                                reserve_earn: gPackage.reserve_earn,
                                gold_appreciation_earn: gPackage.gold_appreciation_earn,
                                period: gPackage.period,
                                return_date: moment().add(gPackage.release_reserve_earn_at, 'days').toDate(),
                                gold_appreciation_earn_count_remain: gPackage.period,
                                description: `Group[${userId}-${randomNumber}]: ${index + 1}`
                            }
                            if (gPackage.give_fragment) {
                                fragmentPackages.push({ package_id: gPackage.id, package_history_id: null });
                            }
                        }
                        if (obj) {
                            obj.gold_appreciation_earn_count_remain -= 1; // because of release 黄金增值金
                            obj.is_returned_earn = 1; // because of release 战略储备金
                            obj.return_earn_date = new Date(); // because of release 战略储备金
                            obj.is_returned_price = obj.price > 0 ? 1 : 0; // because of release 本金返还
                            obj.return_price_date = obj.price > 0 ? new Date() : null; // because of release 本金返还

                            const gPackageHistoryItem = await GoldAppreciationPackageHistory.create(obj, { transaction: t });
                            pkgHistory.push(gPackageHistoryItem);
                            
                            fragmentPackages = fragmentPackages.map(fp => {
                                if (fp.package_id === obj.package_id && fp.package_history_id === null) {
                                    fp.package_history_id = gPackageHistoryItem.id;
                                }
                                return fp;
                            });

                            // 黄金增值金 | 战略储备金 | 本金返还 (release immediately)
                            const goldGram = Number(gPackage.gold_appreciation_earn) / Number(goldPrice.reserve_price);
                            goldGrams[gPackageHistoryItem.id] = goldGram;
                            const earns = [
                                {
                                    user_id: user.id,
                                    relation: user.relation,
                                    package_id: gPackage.id,
                                    package_history_id: gPackageHistoryItem.id,
                                    amount: gPackage.gold_appreciation_earn,
                                    type: 0, // 0-黄金增值金
                                    description: `转换${goldGram.toFixed(4)}克黄金`,
                                },
                                {
                                    user_id: user.id,
                                    relation: user.relation,
                                    package_id: gPackage.id,
                                    package_history_id: gPackageHistoryItem.id,
                                    amount: gPackage.reserve_earn,
                                    type: 1, // 1-战略储备金
                                },
                            ];
                           
                            const earnCashflows = [
                                {
                                    user_id: user.id,
                                    relation: user.relation,
                                    wallet_type: walletType,
                                    model: 'GoldAppreciationPackageEarn',
                                    type: '黄金增值金返还',
                                    amount: gPackage.gold_appreciation_earn,
                                    before_amount: beforeAmount,
                                    after_amount: beforeAmount + Number(gPackage.gold_appreciation_earn),
                                    flow_status: 'IN',
                                },
                                {
                                    user_id: user.id,
                                    relation: user.relation,
                                    wallet_type: walletType,
                                    model: 'GoldAppreciationPackageEarn',
                                    type: '黄金增值计划战略储备金返还',
                                    amount: gPackage.reserve_earn,
                                    before_amount: beforeAmount + Number(gPackage.gold_appreciation_earn),
                                    after_amount: beforeAmount + Number(gPackage.gold_appreciation_earn) + Number(gPackage.reserve_earn),
                                    flow_status: 'IN',
                                },
                            ];

                            beforeAmount += Number(gPackage.gold_appreciation_earn) + Number(gPackage.reserve_earn);
                            totalEarn += Number(gPackage.gold_appreciation_earn) + Number(gPackage.reserve_earn);

                            if (obj.price > 0) {
                                earns.push({
                                    user_id: user.id,
                                    relation: user.relation,
                                    package_id: gPackage.id,
                                    package_history_id: gPackageHistoryItem.id,
                                    amount: Number(gPackage.price),
                                    type: 2, // 2-本金返还
                                });
                                earnCashflows.push({
                                    user_id: user.id,
                                    relation: user.relation,
                                    wallet_type: walletType,
                                    model: 'GoldAppreciationPackageEarn',
                                    type: '黄金增值计划本金返还',
                                    amount: Number(gPackage.price),
                                    before_amount: beforeAmount + Number(gPackage.gold_appreciation_earn) + Number(gPackage.reserve_earn),
                                    after_amount: beforeAmount + Number(gPackage.gold_appreciation_earn) + Number(gPackage.reserve_earn) + Number(gPackage.price),
                                    flow_status: 'IN',
                                });
                                beforeAmount += Number(gPackage.price);
                                totalEarn += Number(gPackage.price);
                            }

                            await GoldAppreciationPackageEarn.bulkCreate(earns, { transaction: t });
                            await CashFlow.bulkCreate(earnCashflows, { transaction: t });
                        }
                    }
                } else {
                    const obj = {
                        relation: user.relation,
                        user_id: user.id,
                        package_id: gPackage.id,
                        price: gPackage.price,
                        reserve_earn: gPackage.reserve_earn,
                        gold_appreciation_earn: gPackage.gold_appreciation_earn,
                        period: gPackage.period,
                        return_date: moment().add(gPackage.release_reserve_earn_at, 'days').toDate(),
                        gold_appreciation_earn_count_remain: gPackage.period - 1, // because of release 黄金增值金 -1
                        is_returned_earn: 1, // because of release 战略储备金
                        return_earn_date: new Date(), // because of release 战略储备金
                    }
                    const gPackageHistoryItem = await GoldAppreciationPackageHistory.create(obj, { transaction: t });
                    pkgHistory.push(gPackageHistoryItem);

                    if (gPackage.give_fragment) {
                        fragmentPackages.push({ package_id: gPackage.id, package_history_id: gPackageHistoryItem.id });
                    }

                    // 黄金增值金 | 战略储备金 | 本金返还 (release immediately)
                    const goldGram = Number(gPackage.gold_appreciation_earn) / Number(goldPrice.reserve_price);
                    goldGrams[gPackageHistoryItem.id] = goldGram;
                    const earns = [
                        {
                            user_id: user.id,
                            relation: user.relation,
                            package_id: gPackage.id,
                            package_history_id: gPackageHistoryItem.id,
                            amount: gPackage.gold_appreciation_earn,
                            type: 0, // 0-黄金增值金
                            description: `转换${goldGram.toFixed(4)}克黄金`,
                        },
                        {
                            user_id: user.id,
                            relation: user.relation,
                            package_id: gPackage.id,
                            package_history_id: gPackageHistoryItem.id,
                            amount: gPackage.reserve_earn,
                            type: 1, // 1-战略储备金
                        },
                        {
                            user_id: user.id,
                            relation: user.relation,
                            package_id: gPackage.id,
                            package_history_id: gPackageHistoryItem.id,
                            amount: gPackage.price,
                            type: 2, // 2-本金返还
                        }
                    ];
                    await GoldAppreciationPackageEarn.bulkCreate(earns, { transaction: t });

                    const earnCashflows = [
                        {
                            user_id: user.id,
                            relation: user.relation,
                            wallet_type: walletType,
                            model: 'GoldAppreciationPackageEarn',
                            type: '黄金增值金返还',
                            amount: gPackage.gold_appreciation_earn,
                            before_amount: Number(user[walletColumn]),
                            after_amount: Number(user[walletColumn]) + Number(gPackage.gold_appreciation_earn),
                            flow_status: 'IN',
                        },
                        {
                            user_id: user.id,
                            relation: user.relation,
                            wallet_type: walletType,
                            model: 'GoldAppreciationPackageEarn',
                            type: '黄金增值计划战略储备金返还',
                            amount: gPackage.reserve_earn,
                            before_amount: Number(user[walletColumn]) + Number(gPackage.gold_appreciation_earn),
                            after_amount: Number(user[walletColumn]) + Number(gPackage.gold_appreciation_earn) + Number(gPackage.reserve_earn),
                            flow_status: 'IN',
                            description: `黄金增值计划战略储备金返还${gPackage.reserve_earn}`,
                        },
                        {
                            user_id: user.id,
                            relation: user.relation,
                            wallet_type: walletType,
                            model: 'GoldAppreciationPackageEarn',
                            type: '黄金增值计划本金返还',
                            amount: Number(gPackage.price),
                            before_amount: Number(user[walletColumn]) + Number(gPackage.gold_appreciation_earn) + Number(gPackage.reserve_earn),
                            after_amount: Number(user[walletColumn]) + Number(gPackage.gold_appreciation_earn) + Number(gPackage.reserve_earn) + Number(gPackage.price),
                            flow_status: 'IN',
                        }
                    ];
                    await CashFlow.bulkCreate(earnCashflows, { transaction: t });
                    totalEarn += Number(gPackage.gold_appreciation_earn) + Number(gPackage.reserve_earn) + Number(gPackage.price);
                }

                updates[walletColumn] = Number(user[walletColumn]) + totalEarn;
                if (isAssetActive) {
                    updates.daily_product_earn = Number(user.daily_product_earn) + totalEarn;
                }
                await user.update(updates, { transaction: t });

                await gPackage.increment({ total_quantity: -1 }, { transaction: t });
                if (gPackage.total_quantity - 1 <= 0) {
                    await gPackage.update({ status: 3, total_quantity: 0 }, { transaction: t }); // sold out
                }

                if (gPackage.is_release_authorize_letter) {
                    let goldCount = 0;
                    for (const pkg of pkgHistory) {
                        // await RewardRecord.create({
                        //     user_id: user.id,
                        //     relation: user.relation,
                        //     reward_id: 12, // 上合组织哈萨克斯坦区授权书
                        //     amount: 1,
                        //     from_where: `PKG-${pkg.id}`
                        // }, { transaction: t });
                        await AuthorizeLetterHistory.create({
                            user_id: user.id,
                            relation: user.relation,
                            letter_id: 5,
                            price: 0,
                            gold_count: 1000,
                            gold_owner_id: user.id,
                            product_type: 7, // 黄金增值
                            description: `PKG-${pkg.id}`,
                            is_moved_to_total_gold_count: 1
                        }, { transaction: t });
                        goldCount += 1000 - goldGrams[pkg.id];
                    }
                    await user.increment({ total_gold_count_in_letter: goldCount }, { transaction: t });
                }

                const fragments = [];
                for (const fp of fragmentPackages) {
                    fragments.push({
                        user_id: user.id,
                        relation: user.relation,
                        package_id: fp.package_id,
                        package_history_id: fp.package_history_id,
                    });
                }
                if (fragments.length > 0) {
                    await GoldAppreciationPackageFragment.bulkCreate(fragments, { transaction: t });
                }
                const fragmentKey = `gold_appreciation_package_fragments_${user.id}`;
                await this.redisHelper.deleteKey(fragmentKey);

                const bonusArr = [15, 7, 3];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3);
                commonLogger(`[BUY_GOLD_APPRECIATION_PACKAGE] Bonus Settings: LV1=${15}%, LV2=${7}%, LV3=${3}%`);
                commonLogger(`[BUY_GOLD_APPRECIATION_PACKAGE] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(gPackage.price)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }

                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[BUY_FEDERAL_RESERVE_PACKAGE] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);

                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'GoldAppreciationPackageBonuses',
                        type: `下级购买黄金增值计划奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                        description: `${gPackage.product_name}`
                    });

                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus,
                        package_history_id: pkgHistory[0].id
                    });
                }
                if (bonuses.length > 0) {
                    await GoldAppreciationPackageBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '购买成功', {});

            } catch (error) {
                console.log(error);
                await t.rollback();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '购买礼包失败', {}); 
            }
        } catch (error) {
            errLogger(`[BUY_GOLD_APPRECIATION_PACKAGE][${req.user_id}]: ${error.stack}`);
            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    GET_FREE_GOLD_APPRECIATION_PACKAGE = async (req, res) => {
        const lockKey = `lock:gold-appreciation-package-get-free:${req.ip}`;
        let redisLocked = false;

        try {
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const userId = req.user_id;
            const existingFreePackage = await GoldAppreciationPackageHistory.count({
                where: {
                    user_id: userId,
                    price: 0,
                    package_id: req.params.id,
                    description: '新注册用户福利'
                },
                useMaster: true
            });
            if (existingFreePackage > 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已领取过免费礼包', {});
            }

            const gPackage = await GoldAppreciationPackage.findByPk(req.params.id, { useMaster: true });
            if (gPackage.can_new_registered_user_get_free < 1) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '该礼包不支持新注册用户免费领取', {});
            }

            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'have_reward_6', 'payment_password', 'createdAt', 'total_assets', 'daily_product_earn'],
                useMaster: true
            });

            let getTime = await this.redisHelper.getValue('gold_appreciation_package_get_free_time');
            if (!getTime) {
                const conf = await Config.findOne({ where: { type: 'gold_appreciation_package_get_free_time' } });
                if (conf) {
                    getTime = conf.val;
                    await this.redisHelper.setValue('gold_appreciation_package_get_free_time', getTime);
                }
            }
            if (getTime) {
                const [start, end] = getTime.split('|');

                // check user's registration time is between start and end time
                if (moment(user.createdAt).isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss')) || moment(user.createdAt).isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '注册时间不符合领取条件', {});
                }
            }

            if (!user.kyc) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            const goldPrice = await GoldPrice.findOne({
                order: [['createdAt', 'DESC']],
            });

            const isAssetActive = await this.is_asset_treasure_active();
            const walletType = isAssetActive ? 3 : 2; // 3:资产宝, 2:余额
            const walletColumn = isAssetActive ? 'total_assets' : 'balance';

            const t = await db.transaction();
            try {
                const [pkgHistory, created] = await GoldAppreciationPackageHistory.findOrCreate({
                    where: {
                        user_id: user.id,
                        package_id: gPackage.id,
                        price: 0,
                        description: '新注册用户福利'
                    },
                    defaults: {
                        relation: user.relation,
                        user_id: user.id,
                        package_id: gPackage.id,
                        price: 0,
                        reserve_earn: gPackage.reserve_earn,
                        gold_appreciation_earn: gPackage.gold_appreciation_earn,
                        period: gPackage.period,
                        return_date: moment().add(gPackage.release_reserve_earn_at, 'days').toDate(),
                        gold_appreciation_earn_count_remain: gPackage.period - 1, // because of release 黄金增值金 -1
                        is_returned_earn: 1, // because of release 战略储备金
                        return_earn_date: new Date(), // because of release 战略储备金
                        description: '新注册用户福利'
                    },
                    transaction: t
                });

                if (!created) {
                    await t.rollback();
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已领取过免费礼包', {});
                }

                const goldGram = Number(gPackage.gold_appreciation_earn) / Number(goldPrice.reserve_price);
                const earns = [
                    {
                        user_id: user.id,
                        relation: user.relation,
                        package_id: gPackage.id,
                        package_history_id: pkgHistory.id,
                        amount: gPackage.gold_appreciation_earn,
                        type: 0, // 0-黄金增值金
                        description: `转换${goldGram.toFixed(4)}克黄金`,
                    },
                    {
                        user_id: user.id,
                        relation: user.relation,
                        package_id: gPackage.id,
                        package_history_id: pkgHistory.id,
                        amount: gPackage.reserve_earn,
                        type: 1, // 1-战略储备金
                    },
                ];

                const earnCashflows = [
                    {
                        user_id: user.id,
                        relation: user.relation,
                        wallet_type: walletType,
                        model: 'GoldAppreciationPackageEarn',
                        type: '黄金增值金返还',
                        amount: gPackage.gold_appreciation_earn,
                        before_amount: Number(user[walletColumn]),
                        after_amount: Number(user[walletColumn]) + Number(gPackage.gold_appreciation_earn),
                        flow_status: 'IN',
                    },
                    {
                        user_id: user.id,
                        relation: user.relation,
                        wallet_type: walletType,
                        model: 'GoldAppreciationPackageEarn',
                        type: '黄金增值计划战略储备金返还',
                        amount: gPackage.reserve_earn,
                        before_amount: Number(user[walletColumn]) + Number(gPackage.gold_appreciation_earn),
                        after_amount: Number(user[walletColumn]) + Number(gPackage.gold_appreciation_earn) + Number(gPackage.reserve_earn),
                        flow_status: 'IN',
                        description: `黄金增值计划战略储备金返还${gPackage.reserve_earn}`,
                    }
                ];
                await GoldAppreciationPackageEarn.bulkCreate(earns, { transaction: t });
                await CashFlow.bulkCreate(earnCashflows, { transaction: t });

                if (gPackage.is_release_authorize_letter) {
                    await AuthorizeLetterHistory.create({
                        user_id: user.id,
                        relation: user.relation,
                        letter_id: 5,
                        price: 0,
                        gold_count: 1000,
                        gold_owner_id: user.id,
                        product_type: 7, // 黄金增值
                        description: `PKG-${pkgHistory.id}`,
                        is_moved_to_total_gold_count: 1
                    }, { transaction: t });
                }
                const incrementObj = {
                    [walletColumn]: Number(gPackage.gold_appreciation_earn) + Number(gPackage.reserve_earn)
                }
                if (isAssetActive) {
                    incrementObj.daily_product_earn = Number(gPackage.gold_appreciation_earn) + Number(gPackage.reserve_earn);
                }
                if (gPackage.is_release_authorize_letter) {
                    incrementObj.total_gold_count_in_letter = 1000 - goldGram;
                }
                await user.increment(incrementObj, { transaction: t });

                await t.commit();
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '免费领取成功', {});
            } catch (error) {
                console.log(error);
                await t.rollback();
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '免费领取礼包失败', {}); 
            }
            
        } catch (error) {
            errLogger(`[GET_FREE_GOLD_APPRECIATION_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    GOLD_APPRECIATION_PACKAGE_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            const { rows, count } = await GoldAppreciationPackageHistory.findAndCountAll({
                include: {
                    model: GoldAppreciationPackage,
                    as: 'package',
                    attributes: ['id', 'product_name']
                },
                where: { 
                    user_id: userId,
                },
                attributes: ['id', 'price', 'description', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[GOLD_APPRECIATION_PACKAGE_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GOLD_APPRECIATION_PACKAGE_EARN_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await GoldAppreciationPackageEarn.findAndCountAll({
                include: [
                    {
                        model: GoldAppreciationPackageHistory,
                        as: 'package_history',
                        attributes: ['id', 'price'],
                    },
                    {
                        model: GoldAppreciationPackage,
                        as: 'package',
                        attributes: ['id', 'product_name']
                    }
                ],
                where: { user_id: userId },
                attributes: ['id', 'amount', 'type', 'description', 'createdAt'],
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[GOLD_APPRECIATION_PACKAGE_EARN_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GOLD_APPRECIATION_PACKAGE_BONUS_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await GoldAppreciationPackageBonuses.findAndCountAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['id', 'name', 'phone_number']
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[GOLD_APPRECIATION_PACKAGE_BONUS_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GOLD_APPRECIATION_PACKAGE_FRAGMENTS = async (req, res) => {
        const lockKey = `lock:gold-appreciation-package-fragments:${req.ip}`;
        let redisLocked = false;
        try {
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 1);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            const fragmentKey = `gold_appreciation_package_fragments_${req.user_id}`;
            let fragments = await this.redisHelper.getValue(fragmentKey);
            if (fragments) {
                fragments = JSON.parse(fragments);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', { fragments });
            }

            const userId = req.user_id;
            const result = await GoldAppreciationPackageFragment.findAll({
                attributes: [
                    'package_id',
                    [col('package.product_name'), 'product_name'],
                    [fn('COUNT', col('GoldAppreciationPackageFragment.package_id')), 'package_count'],
                ],
                include: [
                    {
                        model: GoldAppreciationPackage,
                        as: 'package',
                        attributes: [],
                        required: false,
                    },
                ],
                where: { user_id: userId, is_used: 0 },
                group: [
                    'GoldAppreciationPackageFragment.package_id',
                    'package.product_name',
                ],
                order: [[col('package.product_name'), 'ASC']],
                raw: true,
                useMaster: true
            });

            const formatted = result.map(f => ({
                package_id: f.package_id,
                product_name: f.product_name.replace('上合黄金', ''),
                package_count: parseInt(f.package_count)
            }));

            await this.redisHelper.setValue(fragmentKey, JSON.stringify(formatted));

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', { fragments: formatted });
        } catch (error) {
            errLogger(`[GOLD_APPRECIATION_PACKAGE_FRAGMENTS][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    EXCHANGE_GOLD_APPRECIATION_PACKAGE_FRAGMENT = async (req, res) => {
        const lockKey = `lock:gold-appreciation-package-fragments-exchange:${req.ip}`;
        let redisLocked = false;
        const userId = req.user_id;
        try {

            return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '兑换功能暂未开放', {});
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 2);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            const fragmentKey = `gold_appreciation_package_fragments_${userId}`;
            let fragments = await this.redisHelper.getValue(fragmentKey);
            if (fragments) {
                fragments = JSON.parse(fragments);
            } else {
                fragments = await GoldAppreciationPackageFragment.findAll({
                    attributes: [
                        'package_id',
                        [col('package.product_name'), 'product_name'],
                        [fn('COUNT', col('GoldAppreciationPackageFragment.package_id')), 'package_count'],
                    ],
                    include: [
                        {
                            model: GoldAppreciationPackage,
                            as: 'package',
                            attributes: [],
                            required: false,
                        },
                    ],
                    where: { user_id: userId, is_used: 0 },
                    group: [
                        'GoldAppreciationPackageFragment.package_id',
                        'package.product_name',
                    ],
                    order: [[col('package.product_name'), 'ASC']],
                    raw: true,
                    useMaster: true
                });
                const formatted = fragments.map(f => ({
                    package_id: f.package_id,
                    product_name: f.product_name.replace('上合黄金', ''),
                    package_count: parseInt(f.package_count)
                }));
                
                await this.redisHelper.setValue(fragmentKey, JSON.stringify(formatted));
            }
            if (!fragments || fragments.length === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '没有可兑换的碎片', {});
            }
            // each fragment must have count >= 1 and total fragment is 4
            if (!fragments.every(f => f.package_count >= 1) || fragments.length < 4) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '碎片不足，无法兑换', {});
            }

            const packageIds = fragments.map(f => f.package_id);
            const exchangePackage = await GoldAppreciationPackage.findOne({
                where: { can_exchange_fragment: 1 },
                order: [['id', 'ASC']],
                useMaster: true
            });
            if (!exchangePackage) {
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '兑换礼包不存在! 请稍后再试', {});
            }

            const goldPrice = await GoldPrice.findOne({
                order: [['createdAt', 'DESC']],
            });

            const t = await db.transaction();
            try {
                // update the oldest fragment of each package to is_used = 1
                for (const packageId of packageIds) {
                    const fragment = await GoldAppreciationPackageFragment.findOne({
                        where: { user_id: userId, package_id: packageId, is_used: 0 },
                        order: [['createdAt', 'ASC']],
                        transaction: t,
                    });
                    if (!fragment) {
                        await t.rollback();
                        return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '碎片不足，无法兑换', {});
                    }
                    await fragment.update({ is_used: 1 }, { transaction: t });
                }

                // create a new GoldAppreciationPackageHistory for the first package in the list
                const user = await User.findByPk(userId, { attributes: ['id', 'relation', 'balance'], useMaster: true });
                const pkgHistory = await GoldAppreciationPackageHistory.create({
                    relation: user.relation,
                    user_id: user.id,
                    package_id: exchangePackage.id,
                    price: 0,
                    reserve_earn: exchangePackage.reserve_earn,
                    gold_appreciation_earn: exchangePackage.gold_appreciation_earn,
                    period: exchangePackage.period,
                    return_date: moment().add(exchangePackage.release_reserve_earn_at, 'days').toDate(),
                    gold_appreciation_earn_count_remain: exchangePackage.period - 1, // because of release 黄金增值金 -1
                    is_returned_earn: 1, // because of release 战略储备金
                    return_earn_date: new Date(), // because of release 战略储备金
                    description: '兑换碎片',
                }, { transaction: t });

                const goldGram = Number(exchangePackage.gold_appreciation_earn) / Number(goldPrice.reserve_price);
                const earns = [
                    {
                        user_id: user.id,
                        relation: user.relation,
                        package_id: exchangePackage.id,
                        package_history_id: pkgHistory.id,
                        amount: exchangePackage.gold_appreciation_earn,
                        type: 0, // 0-黄金增值金
                        description: `转换${goldGram.toFixed(4)}克黄金`,
                    },
                    {
                        user_id: user.id,
                        relation: user.relation,
                        package_id: exchangePackage.id,
                        package_history_id: pkgHistory.id,
                        amount: exchangePackage.reserve_earn,
                        type: 1, // 1-战略储备金
                    },
                ];
                const earnCashflows = [
                    {
                        user_id: user.id,
                        relation: user.relation,
                        wallet_type: 2,
                        model: 'GoldAppreciationPackageEarn',
                        type: '黄金增值金返还',
                        amount: exchangePackage.gold_appreciation_earn,
                        before_amount: user.balance,
                        after_amount: Number(user.balance) + Number(exchangePackage.gold_appreciation_earn),
                        flow_status: 'IN',
                    },
                    {
                        user_id: user.id,
                        relation: user.relation,
                        wallet_type: 2,
                        model: 'GoldAppreciationPackageEarn',
                        type: '黄金增值计划战略储备金返还',
                        amount: exchangePackage.reserve_earn,
                        before_amount: Number(user.balance) + Number(exchangePackage.gold_appreciation_earn),
                        after_amount: Number(user.balance) + Number(exchangePackage.gold_appreciation_earn) + Number(exchangePackage.reserve_earn),
                        flow_status: 'IN',
                        description: `黄金增值计划战略储备金返还${exchangePackage.reserve_earn}`,
                    }
                ];
                await GoldAppreciationPackageEarn.bulkCreate(earns, { transaction: t });
                await CashFlow.bulkCreate(earnCashflows, { transaction: t });

                if (exchangePackage.is_release_authorize_letter) {
                    await AuthorizeLetterHistory.create({
                        user_id: user.id,
                        relation: user.relation,
                        letter_id: 5,
                        price: 0,
                        gold_count: 1000,
                        gold_owner_id: user.id,
                        product_type: 7, // 黄金增值
                        description: `PKG-${pkgHistory.id} | 兑换碎片`,
                        is_moved_to_total_gold_count: 1
                    }, { transaction: t });
                }

                const incrementObj = {
                    balance: Number(exchangePackage.gold_appreciation_earn) + Number(exchangePackage.reserve_earn)
                };
                if (exchangePackage.is_release_authorize_letter) {
                    incrementObj.total_gold_count_in_letter = 1000 - goldGram; 
                }
                await user.increment(incrementObj, { transaction: t });
                await this.redisHelper.deleteKey(fragmentKey);
                
                await t.commit();
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '兑换碎片成功', {});

            } catch (error) {
                await t.rollback();
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '兑换碎片失败', {});
            }

        } catch (error) {
            errLogger(`[EXCHANGE_GOLD_APPRECIATION_PACKAGE_FRAGMENTS][${userId}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    PERSONAL_RESERVE_PACKAGE = async (req, res) => {
        try {
            let packages = await this.redisHelper.getValue('personal_reserve_packages');
            if (packages) {
                packages = JSON.parse(packages);
            } else {
                packages = await PersonalReservePackage.findAll({
                    where: {
                        status: {
                            [Op.ne]: 2
                        }
                    },
                    useMaster: true
                });
                await this.redisHelper.setValue('personal_reserve_packages', JSON.stringify(packages));
            }

            let package_description = await this.redisHelper.getValue('personal_reserve_package_description');
            if (!package_description) {
                const conf = await Config.findOne({ where: { type: 'personal_reserve_package_description' } });
                package_description = conf ? conf.val : '';
                await this.redisHelper.setValue('personal_reserve_package_description', package_description);
            }
            let package_period = await this.redisHelper.getValue('personal_reserve_package_period');
            if (!package_period) {
                const conf = await Config.findOne({ where: { type: 'personal_reserve_package_period' } });
                package_period = conf ? conf.val : '';
                await this.redisHelper.setValue('personal_reserve_package_period', package_period);
            }
            let release_qty = await this.redisHelper.getValue('personal_reserve_package_daily_release_qty');
            if (!release_qty) {
                const conf = await Config.findOne({ where: { type: 'personal_reserve_package_daily_release_qty' } });
                release_qty = conf ? conf.val : '';
                await this.redisHelper.setValue('personal_reserve_package_daily_release_qty', release_qty);
            }

            const data = {
                package_description: package_description,
                package_period: package_period,
                release_qty: release_qty,
                packages: packages
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[PERSONAL_RESERVE_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    BUY_PERSONAL_RESERVE_PACKAGE = async (req, res) => {

        const lockKey = `lock:buy-personal-reserve-package:${req.ip}`;
        let redisLocked = false;
        const PROCESSING_KEY = `personal_reserve_package_processing_${req.user_id}`
        try {
            let buyOnOff = await this.redisHelper.getValue('buy_product_on_off');
            if (!buyOnOff) {
                const conf = await Config.findOne({ where: { type: 'buy_product_on_off' }, attributes: ['val'] });
                buyOnOff = conf ? Number(conf.val) : 0;
            }
            if (Number(buyOnOff) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂不可用', {});
            }
            
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 120); // 2 minutes

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            let openPeriod = await this.redisHelper.getValue('personal_reserve_package_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'personal_reserve_package_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('personal_reserve_package_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `上合个人储备计划购买时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }                 
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `上合个人储备计划购买时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }
            
            const gPackage = await PersonalReservePackage.findByPk(req.params.id, { useMaster: true });
            if (!gPackage) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '礼包不存在', {});
            }

            if (gPackage.status === 2) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '礼包已下架', {});
            }

            if (gPackage.status === 3) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '礼包已售罄', {});
            }

            if (gPackage.purchase_limit === 'DAILY' && gPackage.quantity_limit > 0) {
                const historyCount = await PersonalReservePackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        createdAt: {
                            [Op.between]: [moment().startOf('day').toDate(), moment().endOf('day').toDate()]
                        },
                        price: { [Op.gt]: 0 },
                        description: { [Op.ne]: '新注册用户福利' }
                    },
                    useMaster: true
                });
                if (historyCount >= gPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '今日已购买过该礼包', {});
                }
            }

            if (gPackage.purchase_limit === 'TOTAL' && gPackage.quantity_limit > 0) {
                const historyCount = await PersonalReservePackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        package_id: gPackage.id,
                        price: { [Op.gt]: 0 },
                        description: { [Op.ne]: '新注册用户福利' }
                    },
                    useMaster: true
                });
                console.log(historyCount, gPackage.quantity_limit);
                if (historyCount >= gPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已经购买了该礼包', {});
                }
            }

            const userId = req.user_id;
            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'have_reward_6', 'payment_password', 'initial_buy_product_date', 'total_gold_count_in_letter', 'total_gold_count_in_coupon', 'total_gold_count', 'total_assets', 'daily_product_earn'],
                useMaster: true
            });
            if (!user.kyc) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            let reserveAmount = Number(gPackage.price);
            let balanceAmount = 0;
            if (Number(user.reserve_fund) < Number(gPackage.price)) {
                // balanceAmount = Number(gPackage.price) - Number(user.reserve_fund);
                // reserveAmount = Number(user.reserve_fund);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }
            // if (balanceAmount > 0 && Number(user.balance) < balanceAmount) {
            //     await this.redisHelper.deleteKey(PROCESSING_KEY);
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '合并支付-余额不足!', {});
            // }

            const isAssetActive = await this.is_asset_treasure_active();
            const walletType = isAssetActive ? 3 : 2; // 3:资产宝, 2:余额
            const walletColumn = isAssetActive ? 'total_assets' : 'balance';

            const t = await db.transaction();
            try {
                if (reserveAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 1,
                        model: 'PersonalReservePackageHistory',
                        type: `购买联储黄金礼包`,
                        amount: reserveAmount,
                        before_amount: Number(user.reserve_fund),
                        after_amount: Number(user.reserve_fund) - reserveAmount,
                        flow_status: 'OUT',
                        description: `${gPackage.product_name}${balanceAmount > 0 ? ' - 合并支付' : ''}`,
                    }, { transaction: t });
                }

                if (balanceAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 2,
                        model: 'PersonalReservePackageHistory',
                        type: `购买上合个人储备计划`,
                        amount: balanceAmount,
                        before_amount: Number(user.balance),
                        after_amount: Number(user.balance) - balanceAmount,
                        flow_status: 'OUT',
                        description: `${gPackage.product_name} - 合并支付`,
                    }, { transaction: t });
                }

                const userUpdates = {
                    reserve_fund: Number(user.reserve_fund) - reserveAmount,
                    balance: Number(user.balance) - balanceAmount
                };
                if (!user.initial_buy_product_date) {
                    userUpdates.initial_buy_product_date = new Date();
                }
                // await user.update(userUpdates, { transaction: t });

                const pkgHistory = [];
                const isMonday = moment().isoWeekday() === 1; // Monday is 1
                const isTuesday = moment().isoWeekday() === 2; // Tuesday is
                const isWednesday = moment().isoWeekday() === 3; // Wednesday is 3
                const isThursday = moment().isoWeekday() === 4; // Thursday is 4
                const isFriday = moment().isoWeekday() === 5; // Friday is 5
                const isSaturday = moment().isoWeekday() === 6; // Saturday is 6
                const isSunday = moment().isoWeekday() === 7; // Sunday is 7

                let return_start_date;
                const dateFormat = 'YYYY-MM-DD';
                if (isMonday) {
                    // next thursday
                    return_start_date = moment().add(3, 'days').format(dateFormat);
                } else if (isTuesday) {
                    // next friday
                    return_start_date = moment().add(3, 'days').format(dateFormat);
                } else if (isWednesday) {
                    // next monday
                    return_start_date = moment().add(5, 'days').format(dateFormat);
                } else if (isThursday) {
                    // next tuesday
                    return_start_date = moment().add(5, 'days').format(dateFormat);
                } else if (isFriday) {
                    // next wednesday
                    return_start_date = moment().add(5, 'days').format(dateFormat);
                } else if (isSaturday) {
                    // next wednesday
                    return_start_date = moment().add(4, 'days').format(dateFormat);
                } else if (isSunday) {
                    // next wednesday
                    return_start_date = moment().add(3, 'days').format(dateFormat);
                }

                const goldPrice = await GoldPrice.findOne({
                    order: [['createdAt', 'DESC']],
                });

                let totalEarn = 0;
                let totalGoldGram = 0;
                if (gPackage.buy_one_get_quantity > 0) {
                    const randomNumber = this.commonHelper.randomNumber(6);

                    let beforeAmount = Number(user[walletColumn]);

                    for (let index = 0; index <= gPackage.buy_one_get_quantity; index++) {
                        const obj = {
                            relation: user.relation,
                            user_id: user.id,
                            package_id: gPackage.id,
                            price: index == 0 ? gPackage.price : 0,
                            reserve_earn: gPackage.reserve_earn,
                            release_earn_count: gPackage.release_earn_count,
                            release_personal_gold_rate: index == 0 ? gPackage.release_personal_gold_rate * (gPackage.buy_one_get_quantity + 1) : 0,
                            return_start_date: return_start_date + ' 00:00:00',
                            description: `Group[${userId}-${randomNumber}]: ${index + 1}`
                        }

                        // Release earn immediately
                        obj.return_start_date = new Date();
                        obj.is_returned_earn = 1;
                        obj.return_earn_date = new Date();

                        let goldGram = 0;
                        let goldInAmount = 0;

                        if (index == 0) {
                            obj.is_returned_price = 1;
                            obj.return_price_date = new Date();
                            obj.is_returned_personal_gold = 1;
                            obj.return_personal_gold_date = new Date();

                            const qty = gPackage.buy_one_get_quantity + 1; // 1 + 1 = 2
                            const ownGoldGram = Number(user.total_gold_count_in_coupon) + Number(user.total_gold_count_in_letter) + (1000 * qty); // 1000 is the authorize letter gold count (prepaid)
                            totalGoldGram = new Decimal(ownGoldGram * Number(gPackage.release_personal_gold_rate) * qty).times(0.01).toNumber();
                            goldInAmount = totalGoldGram * goldPrice.reserve_price;
                            obj.return_personal_gold_in_amount = goldInAmount;
                        }

                        const pkgHistoryItem = await PersonalReservePackageHistory.create(obj, { transaction: t });
                        pkgHistory.push(pkgHistoryItem);

                        const earns = [
                            {
                                user_id: user.id,
                                relation: user.relation,
                                package_id: gPackage.id,
                                package_history_id: pkgHistoryItem.id,
                                amount: gPackage.reserve_earn,
                                type: 0, // 0-储备现金
                            }
                        ];
                        const earnCashFlows = [
                            {
                                user_id: user.id,
                                relation: user.relation,
                                wallet_type: walletType,
                                model: 'PersonalReservePackageEarn',
                                type: '上合个人储备计划收益返还',
                                amount: gPackage.reserve_earn,
                                before_amount: beforeAmount,
                                after_amount: Number(beforeAmount) + Number(gPackage.reserve_earn),
                                flow_status: 'IN',
                                description: `储备现金返还`,
                            }
                        ];
                        beforeAmount += Number(gPackage.reserve_earn);
                        totalEarn += Number(gPackage.reserve_earn);

                        if (index == 0) {
                            earns.push({
                                user_id: user.id,
                                relation: user.relation,
                                package_id: gPackage.id,
                                package_history_id: pkgHistoryItem.id,
                                amount: gPackage.price,
                                type: 2, // 2-储备费(本金)
                            });
                            earnCashFlows.push({
                                user_id: user.id,
                                relation: user.relation,
                                wallet_type: walletType,
                                model: 'PersonalReservePackageEarn',
                                type: '上合个人储备计划收益返还',
                                amount: gPackage.price,
                                before_amount: Number(beforeAmount),
                                after_amount: Number(beforeAmount) + Number(gPackage.price),
                                flow_status: 'IN',
                                description: `储备费返还`,
                            });

                            beforeAmount += Number(gPackage.price);
                            totalEarn += Number(gPackage.price);

                            let subCouponCount = 0;
                            if (Number(user.total_gold_count_in_coupon) >= totalGoldGram) {
                                subCouponCount = totalGoldGram;
                            } else {
                                subCouponCount = Number(user.total_gold_count_in_coupon);
                            }
                            let subLetterCount = totalGoldGram - subCouponCount;
                            let usedGoldCount = Number(user.total_gold_count) + totalGoldGram;
                            userUpdates.total_gold_count_in_coupon = Number(user.total_gold_count_in_coupon) - subCouponCount;
                            userUpdates.total_gold_count_in_letter = Number(user.total_gold_count_in_letter) - subLetterCount;
                            userUpdates.total_gold_count = usedGoldCount;

                            earns.push({
                                user_id: user.id,
                                relation: user.relation,
                                package_id: gPackage.id,
                                package_history_id: pkgHistoryItem.id,
                                amount: goldInAmount,
                                type: 1, // 1-个人黄金(ex-rate)
                            });
                            earnCashFlows.push({
                                user_id: user.id,
                                relation: user.relation,
                                wallet_type: walletType,
                                model: 'PersonalReservePackageEarn',
                                type: '上合个人储备计划收益返还',
                                amount: goldInAmount,
                                before_amount: beforeAmount,
                                after_amount: Number(beforeAmount) + Number(goldInAmount),
                                flow_status: 'IN',
                                description: `个人黄金返还`,
                            });

                            beforeAmount += Number(goldInAmount);
                            totalEarn += Number(goldInAmount);
                        }

                        await PersonalReservePackageEarn.bulkCreate(earns, { transaction: t });
                        await CashFlow.bulkCreate(earnCashFlows, { transaction: t });
                    }
                } else {
                    const obj = {
                        relation: user.relation,
                        user_id: user.id,
                        package_id: gPackage.id,
                        price: gPackage.price,
                        reserve_earn: gPackage.reserve_earn,
                        release_earn_count: gPackage.release_earn_count,
                        release_personal_gold_rate: gPackage.release_personal_gold_rate,
                        return_start_date: return_start_date + ' 00:00:00',
                        is_returned_earn: 1,
                        return_earn_date: new Date(),
                        is_returned_price: 1,
                        return_price_date: new Date(),
                        is_returned_personal_gold: 1,
                        return_personal_gold_date: new Date(),
                    }

                    const ownGoldGram = Number(user.total_gold_count_in_coupon) + Number(user.total_gold_count_in_letter) + 1000; // 1000 is the authorize letter gold count (prepaid)
                    totalGoldGram = new Decimal(ownGoldGram * Number(gPackage.release_personal_gold_rate)).times(0.01).toNumber();
                    const goldInAmount = totalGoldGram * goldPrice.reserve_price;
                    obj.return_personal_gold_in_amount = goldInAmount;

                    const pkgHistoryItem = await PersonalReservePackageHistory.create(obj, { transaction: t });
                    pkgHistory.push(pkgHistoryItem);

                    let subCouponCount = 0;
                    if (Number(user.total_gold_count_in_coupon) >= totalGoldGram) {
                        subCouponCount = totalGoldGram;
                    } else {
                        subCouponCount = Number(user.total_gold_count_in_coupon);
                    }
                    let subLetterCount = totalGoldGram - subCouponCount;
                    let usedGoldCount = Number(user.total_gold_count) + totalGoldGram;
                    userUpdates.total_gold_count_in_coupon = Number(user.total_gold_count_in_coupon) - subCouponCount;
                    userUpdates.total_gold_count_in_letter = Number(user.total_gold_count_in_letter) - subLetterCount;
                    userUpdates.total_gold_count = usedGoldCount;

                    const earns = [
                        {
                            user_id: user.id,
                            relation: user.relation,
                            package_id: gPackage.id,
                            package_history_id: pkgHistoryItem.id,
                            amount: gPackage.reserve_earn,
                            type: 0, // 0-储备现金
                        },
                        {
                            user_id: user.id,
                            relation: user.relation,
                            package_id: gPackage.id,
                            package_history_id: pkgHistoryItem.id,
                            amount: gPackage.price,
                            type: 2, // 2-储备费(本金)
                        },
                        {
                            user_id: user.id,
                            relation: user.relation,
                            package_id: gPackage.id,
                            package_history_id: pkgHistoryItem.id,
                            amount: goldInAmount,
                            type: 1, // 1-个人黄金(ex-rate)
                        }
                    ];
                    const earnCashFlows = [
                        {
                            user_id: user.id,
                            relation: user.relation,
                            wallet_type: walletType,
                            model: 'PersonalReservePackageEarn',
                            type: '上合个人储备计划收益返还',
                            amount: gPackage.reserve_earn,
                            before_amount: Number(user[walletColumn]),
                            after_amount: Number(user[walletColumn]) + Number(gPackage.reserve_earn),
                            flow_status: 'IN',
                            description: `储备现金返还`,
                        },
                        {
                            user_id: user.id,
                            relation: user.relation,
                            wallet_type: walletType,
                            model: 'PersonalReservePackageEarn',
                            type: '上合个人储备计划收益返还',
                            amount: gPackage.price,
                            before_amount: Number(user[walletColumn]) + Number(gPackage.reserve_earn),
                            after_amount: Number(user[walletColumn]) + Number(gPackage.reserve_earn) + Number(gPackage.price),
                            flow_status: 'IN',
                            description: `储备费返还`,
                        },
                        {
                            user_id: user.id,
                            relation: user.relation,
                            wallet_type: walletType,
                            model: 'PersonalReservePackageEarn',
                            type: '上合个人储备计划收益返还',
                            amount: goldInAmount,
                            before_amount: Number(user[walletColumn]) + Number(gPackage.reserve_earn) + Number(gPackage.price),
                            after_amount: Number(user[walletColumn]) + Number(gPackage.reserve_earn) + Number(gPackage.price) + Number(goldInAmount),
                            flow_status: 'IN',
                            description: `个人黄金返还`,
                        }
                    ];
                    await PersonalReservePackageEarn.bulkCreate(earns, { transaction: t });
                    await CashFlow.bulkCreate(earnCashFlows, { transaction: t });

                    totalEarn += Number(gPackage.reserve_earn) + Number(gPackage.price) + Number(goldInAmount);
                }

                await gPackage.increment({ total_quantity: -1 }, { transaction: t });
                if (gPackage.total_quantity - 1 <= 0) {
                    await gPackage.update({ status: 3, total_quantity: 0 }, { transaction: t }); // sold out
                }

                let letterGoldCount = 0;
                if (gPackage.is_release_authorize_letter) {
                    for (const pkg of pkgHistory) {
                        await AuthorizeLetterHistory.create({
                            user_id: user.id,
                            relation: user.relation,
                            letter_id: 6,
                            price: 0,
                            gold_count: 1000,
                            gold_owner_id: user.id,
                            product_type: 8, // 个人储备计划
                            description: `PKG-${pkg.id}`,
                            is_moved_to_total_gold_count: 1
                        }, { transaction: t });
                    }
                    letterGoldCount = 1000 * pkgHistory.length;
                }
                userUpdates[walletColumn] = Number(user[walletColumn]) + Number(totalEarn);
                if (isAssetActive) {
                    userUpdates.daily_product_earn = Number(user.daily_product_earn) + Number(totalEarn);
                }
                userUpdates.total_gold_count_in_letter = Number(user.total_gold_count_in_letter) + letterGoldCount - totalGoldGram;
                await user.update(userUpdates, { transaction: t });

                const bonusArr = [15, 7, 3];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3);
                commonLogger(`[BUY_PERSONAL_RESERVE_PACKAGE] Bonus Settings: LV1=${15}%, LV2=${7}%, LV3=${3}%`);
                commonLogger(`[BUY_PERSONAL_RESERVE_PACKAGE] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(gPackage.price)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }

                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[BUY_PERSONAL_RESERVE_PACKAGE] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);

                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'PersonalReservePackageBonuses',
                        type: `下级购买个人储备计划奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                        description: `${gPackage.product_name}`
                    });

                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus,
                        package_history_id: pkgHistory[0].id
                    });
                }
                if (bonuses.length > 0) {
                    await PersonalReservePackageBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '购买成功', {});

            } catch (error) {
                console.log(error);
                await t.rollback();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '购买个人储备计划失败', {}); 
            }
        } catch (error) {
            errLogger(`[BUY_PERSONAL_RESERVE_PACKAGE][${req.user_id}]: ${error.stack}`);
            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    PERSONAL_RESERVE_PACKAGE_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            const { rows, count } = await PersonalReservePackageHistory.findAndCountAll({
                include: {
                    model: PersonalReservePackage,
                    as: 'package',
                    attributes: ['id', 'product_name']
                },
                where: { 
                    user_id: userId,
                },
                attributes: ['id', 'price', 'description', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[PERSONAL_RESERVE_PACKAGE_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    PERSONAL_RESERVE_PACKAGE_EARN_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await PersonalReservePackageEarn.findAndCountAll({
                include: [
                    {
                        model: PersonalReservePackageHistory,
                        as: 'package_history',
                        attributes: ['id', 'price'],
                    },
                    {
                        model: PersonalReservePackage,
                        as: 'package',
                        attributes: ['id', 'product_name']
                    }
                ],
                where: { user_id: userId },
                attributes: ['id', 'amount', 'type', 'description', 'createdAt'],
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[PERSONAL_RESERVE_PACKAGE_EARN_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    PERSONAL_RESERVE_PACKAGE_BONUS_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await PersonalReservePackageBonuses.findAndCountAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['id', 'name', 'phone_number']
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[PERSONAL_RESERVE_PACKAGE_BONUS_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ASSET_SUMMARY = async (req, res) => {
        try {
            const userId = req.user_id;

            const summary = await this.redisHelper.getValue(`ASSET_SUMMARY_${userId}`);
            if (summary) {
                const parsedSummary = JSON.parse(summary);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', parsedSummary);
            }

            const user = await User.findByPk(userId, {
                attributes: ['id', 'total_assets', 'total_assets_earn', 'distributed_assets'],
                useMaster: true
            });

            let dailyEarn = Number(user.total_assets) > 0 ? Number(user.total_assets) * 0.0518 / 365 : 0; // 5.18% annualized rate
            
            const sumDisburmentAmount = await ExecutionConfirmationHistory.sum('disburment_amount', {
                where: {
                    user_id: userId,
                },
                useMaster: true
            });
            
            const data = {
                total_assets: Number(user.total_assets),
                total_assets_earn: Number(user.total_assets_earn),
                distributed_assets: Number(user.distributed_assets),
                daily_earn: Number(dailyEarn),
                disburment_amount: Number(sumDisburmentAmount || 0)
            }
            await this.redisHelper.setValue(`ASSET_SUMMARY_${userId}`, JSON.stringify(data), 120); // cache for 2 minutes

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[ASSET_SUMMARY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    DISTRIBUTED_ASSET_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await CashFlow.findAndCountAll({
                where: {
                    user_id: userId,
                    wallet_type: 4, // 分发释放金额
                },
                attributes: ['id', 'type', 'amount', 'flow_status', 'description', 'createdAt'],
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[DISTRIBUTED_ASSET_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ASSET_EARN_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await AssetEarnHistory.findAndCountAll({
                where: { user_id: userId },
                attributes: ['id', 'total_assets', 'daily_earn', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[ASSET_EARN_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ASSET_DISTRIBUTION_PACKAGE = async (req, res) => {
        try {
            let packages = await this.redisHelper.getValue('asset_distribution_packages');
            if (packages) {
                packages = JSON.parse(packages);
            } else {
                packages = await AssetDistributionPackage.findAll({
                    where: {
                        status: {
                            [Op.ne]: 2
                        }
                    },
                    useMaster: true
                });
                await this.redisHelper.setValue('asset_distribution_packages', JSON.stringify(packages));
            }

            let package_period = await this.redisHelper.getValue('asset_distribution_package_period');
            if (!package_period) {
                const conf = await Config.findOne({ where: { type: 'asset_distribution_package_period' } });
                package_period = conf ? conf.val : '';
                await this.redisHelper.setValue('asset_distribution_package_period', package_period);
            }

            let release_qty = await this.redisHelper.getValue('asset_distribution_package_daily_release_qty');
            if (!release_qty) {
                const conf = await Config.findOne({ where: { type: 'asset_distribution_package_daily_release_qty' } });
                release_qty = conf ? conf.val : '';
                await this.redisHelper.setValue('asset_distribution_package_daily_release_qty', release_qty);
            }

            const totalGroupDistributionAmount = await AssetDistributionGroupHistory.sum('amount', { 
                where: {
                    user_id: req.user_id,
                    released_at: {
                        [Op.eq]: null
                    }
                },
                useMaster: true 
            });

            const data = {
                package_period: package_period,
                packages: packages,
                release_qty: release_qty,
                extra_distribution_amount: totalGroupDistributionAmount || 0
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[ASSET_DISTRIBUTION_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    BUY_ASSET_DISTRIBUTION_PACKAGE = async (req, res) => {

        const lockKey = `lock:buy-asset-distribution-package:${req.ip}`;
        let redisLocked = false;
        const PROCESSING_KEY = `asset_distribution_package_processing_${req.user_id}`
        try {
            let buyOnOff = await this.redisHelper.getValue('buy_product_on_off');
            if (!buyOnOff) {
                const conf = await Config.findOne({ where: { type: 'buy_product_on_off' }, attributes: ['val'] });
                buyOnOff = conf ? Number(conf.val) : 0;
            }
            if (Number(buyOnOff) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂不可用', {});
            }
            
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 120); // 2 minutes

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            let openPeriod = await this.redisHelper.getValue('asset_distribution_package_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'asset_distribution_package_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('asset_distribution_package_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `上合资产分发方案购买时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }             
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `上合资产分发方案购买时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }
            
            const aPackage = await AssetDistributionPackage.findByPk(req.params.id, { useMaster: true });
            if (!aPackage) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '礼包不存在', {});
            }

            if (aPackage.status === 2) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '礼包已下架', {});
            }

            if (aPackage.status === 3) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '本时段配额已售罄，请在下一时段开放后参与。', {});
            }

            if (aPackage.purchase_limit === 'DAILY' && aPackage.quantity_limit > 0) {
                const historyCount = await AssetDistributionPackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        package_id: aPackage.id,
                        createdAt: {
                            [Op.between]: [moment().startOf('day').toDate(), moment().endOf('day').toDate()]
                        },
                        price: { [Op.gt]: 0 }
                    },
                    useMaster: true
                });
                if (historyCount >= aPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '今日已购买三份该方案！', {});
                }
            }

            if (aPackage.purchase_limit === 'TOTAL' && aPackage.quantity_limit > 0) {
                const historyCount = await AssetDistributionPackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        package_id: aPackage.id,
                        price: { [Op.gt]: 0 }
                    },
                    useMaster: true
                });
                console.log(historyCount, aPackage.quantity_limit);
                if (historyCount >= aPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已经购买了该方案', {});
                }
            }

            const userId = req.user_id;
            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'have_reward_6', 'payment_password', 'initial_buy_product_date', 'total_assets', 'daily_product_earn'],
                useMaster: true
            });
            if (!user.kyc) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            let reserveAmount = Number(aPackage.price);
            let balanceAmount = 0;
            if (Number(user.reserve_fund) < Number(aPackage.price)) {
                // balanceAmount = Number(aPackage.price) - Number(user.reserve_fund);
                // reserveAmount = Number(user.reserve_fund);
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }
            // if (balanceAmount > 0 && Number(user.balance) < balanceAmount) {
            //     await this.redisHelper.deleteKey(PROCESSING_KEY);
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '合并支付-余额不足!', {});
            // }

            const t = await db.transaction();
            try {
                if (reserveAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 1,
                        model: 'AssetDistributionPackageHistory',
                        type: `购买资产宝分发方案`,
                        amount: reserveAmount,
                        before_amount: Number(user.reserve_fund),
                        after_amount: Number(user.reserve_fund) - reserveAmount,
                        flow_status: 'OUT',
                        description: `${aPackage.product_name} - 合并支付`,
                    }, { transaction: t });
                }
                if (balanceAmount > 0) {
                     await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 2,
                        model: 'AssetDistributionPackageHistory',
                        type: `购买资产宝分发方案`,
                        amount: balanceAmount,
                        before_amount: Number(user.balance),
                        after_amount: Number(user.balance) - balanceAmount,
                        flow_status: 'OUT',
                        description: `${aPackage.product_name} - 合并支付`,
                    }, { transaction: t });
                }

                const userUpdates = {
                    reserve_fund: Number(user.reserve_fund) - reserveAmount,
                    balance: Number(user.balance) - balanceAmount,
                };
                if (!user.initial_buy_product_date) {
                    userUpdates.initial_buy_product_date = new Date();
                }
                await user.update(userUpdates, { transaction: t });

                const pkgHistory = [];
                if (aPackage.buy_one_get_quantity > 0) {
                    const randomNumber = this.commonHelper.randomNumber(6);

                    for (let index = 0; index <= aPackage.buy_one_get_quantity; index++) {
                        const obj = {
                            relation: user.relation,
                            user_id: user.id,
                            package_id: aPackage.id,
                            price: index == 0 ? aPackage.price : 0,
                            asset_fund: aPackage.asset_fund,
                            period: aPackage.period,
                            group_identifier_number: aPackage.group_identifier_number,
                            return_date: moment().add(aPackage.period, 'days').format('YYYY-MM-DD HH:mm:ss'),
                            description: `Group[${userId}-${randomNumber}]: ${index + 1}`
                        }

                        const pkgHistoryItem = await AssetDistributionPackageHistory.create(obj, { transaction: t });
                        pkgHistory.push(pkgHistoryItem);
                    }
                } else {
                    const obj = {
                        relation: user.relation,
                        user_id: user.id,
                        package_id: aPackage.id,
                        price: aPackage.price,
                        asset_fund: aPackage.asset_fund,
                        period: aPackage.period,
                        group_identifier_number: aPackage.group_identifier_number,
                        return_date: moment().add(aPackage.period, 'days').format('YYYY-MM-DD HH:mm:ss'),
                    }

                    const pkgHistoryItem = await AssetDistributionPackageHistory.create(obj, { transaction: t });
                    pkgHistory.push(pkgHistoryItem);
                }

                await aPackage.increment({ total_quantity: -1 }, { transaction: t });
                if (aPackage.total_quantity - 1 <= 0) {
                    await aPackage.update({ status: 3, total_quantity: 0 }, { transaction: t }); // sold out
                }

                // START: GROUP DISTRIBUTION LOGIC
                if (aPackage.group_identifier_number > 0) {
                    const groupPackages = await AssetDistributionPackage.findAll({
                        where: {
                            group_identifier_number: aPackage.group_identifier_number
                        },
                        transaction: t
                    });
                    if (groupPackages.length > 0) {
                        const packageHistory = await AssetDistributionPackageHistory.findAll({
                            attributes: [
                                'package_id', 
                                [Sequelize.fn('COUNT', Sequelize.col('package_id')), 'package_count']
                            ],
                            where: {
                                user_id: user.id,
                                group_identifier_number: aPackage.group_identifier_number,
                                is_group_finished: 0,
                                price: { [Op.gt]: 0 }
                            },
                            group: ['package_id'],
                            transaction: t
                        });
                        if (packageHistory.length >= groupPackages.length) {
                            
                            // for buy one get one
                            const groupArr = [];
                            const groupRandomNumber = this.commonHelper.randomNumber(6);
                            for (let index = 0; index <= aPackage.buy_one_get_quantity; index++) {
                                groupArr.push({
                                    relation: user.relation,
                                    user_id: user.id,
                                    amount: 80000,
                                    release_date: moment().add(aPackage.release_extra_distribution_period, 'days').format('YYYY-MM-DD HH:mm:ss'),
                                    description: aPackage.buy_one_get_quantity == 0 ? null : `Group[${userId}-${groupRandomNumber}]: ${index + 1}`,
                                    group_identifier_number: aPackage.group_identifier_number
                                });
                            }

                            await AssetDistributionGroupHistory.bulkCreate(groupArr, { transaction: t });

                            // update package history to mark group finished, if have count 2 of the same package, only mark 1 of them to finished
                            for (const pkgGroup of packageHistory) {
                                const pkgHistory = await AssetDistributionPackageHistory.findOne({
                                    where: {
                                        user_id: user.id,
                                        package_id: pkgGroup.package_id,
                                        group_identifier_number: aPackage.group_identifier_number,
                                        is_group_finished: 0
                                    },
                                    attributes: ['id'],
                                    order: [['id', 'ASC']],
                                    transaction: t
                                });
                                if (pkgHistory) {
                                    await pkgHistory.update({ is_group_finished: 1 }, { transaction: t });
                                }
                            }
                        }
                    }
                }
                // END: GROUP DISTRIBUTION LOGIC

                const bonusArr = [15, 7, 3];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3);
                commonLogger(`[BUY_ASSET_DISTRIBUTION_PACKAGE] Bonus Settings: LV1=${15}%, LV2=${7}%, LV3=${3}%`);
                commonLogger(`[BUY_ASSET_DISTRIBUTION_PACKAGE] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(aPackage.price)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }

                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[BUY_ASSET_DISTRIBUTION_PACKAGE] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);

                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'AssetDistributionPackageBonuses',
                        type: `下级购买资产宝分发方案奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                        description: `${aPackage.product_name}`
                    });

                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus,
                        package_history_id: pkgHistory[0].id
                    });
                }
                if (bonuses.length > 0) {
                    await AssetDistributionPackageBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                await this.redisHelper.deleteKey(`ASSET_SUMMARY_${userId}`);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '购买成功', {});

            } catch (error) {
                console.log(error);
                await t.rollback();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '购买资产宝分发方案失败', {}); 
            }
        } catch (error) {
            errLogger(`[BUY_ASSET_DISTRIBUTION_PACKAGE][${req.user_id}]: ${error.stack}`);
            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    ASSET_DISTRIBUTION_PACKAGE_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            const { rows, count } = await AssetDistributionPackageHistory.findAndCountAll({
                include: {
                    model: AssetDistributionPackage,
                    as: 'package',
                    attributes: ['id', 'product_name']
                },
                where: { 
                    user_id: userId,
                },
                attributes: ['id', 'price', 'description', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[ASSET_DISTRIBUTION_PACKAGE_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ASSET_DISTRIBUTION_PACKAGE_EARN_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await AssetDistributionPackageEarn.findAndCountAll({
                include: [
                    {
                        model: AssetDistributionPackageHistory,
                        as: 'package_history',
                        attributes: ['id', 'price'],
                    },
                    {
                        model: AssetDistributionPackage,
                        as: 'package',
                        attributes: ['id', 'product_name']
                    }
                ],
                where: { user_id: userId },
                attributes: ['id', 'amount', 'description', 'createdAt'],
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[ASSET_DISTRIBUTION_PACKAGE_EARN_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ASSET_DISTRIBUTION_PACKAGE_BONUS_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await AssetDistributionPackageBonuses.findAndCountAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['id', 'name', 'phone_number']
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[ASSET_DISTRIBUTION_PACKAGE_BONUS_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ASSET_EARN_PACKAGE = async (req, res) => {
        try {
            let packages = await this.redisHelper.getValue('asset_earn_packages');
            if (packages) {
                packages = JSON.parse(packages);
            } else {
                packages = await AssetEarnPackage.findAll({
                    where: {
                        status: {
                            [Op.ne]: 2
                        }
                    },
                    useMaster: true
                });
                await this.redisHelper.setValue('asset_earn_packages', JSON.stringify(packages));
            }

            const data = {
                packages: packages
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[ASSET_EARN_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    BUY_ASSET_EARN_PACKAGE = async (req, res) => {

        const lockKey = `lock:buy-asset-earn-package:${req.ip}`;
        let redisLocked = false;
        const PROCESSING_KEY = `asset_earn_package_processing_${req.user_id}`
        try {
            let buyOnOff = await this.redisHelper.getValue('buy_product_on_off');
            if (!buyOnOff) {
                const conf = await Config.findOne({ where: { type: 'buy_product_on_off' }, attributes: ['val'] });
                buyOnOff = conf ? Number(conf.val) : 0;
            }
            if (Number(buyOnOff) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂不可用', {});
            }
            
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 120); // 2 minutes

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            // let openPeriod = await this.redisHelper.getValue('asset_earn_package_period');
            // if (!openPeriod) {
            //     const conf = await Config.findOne({ where: { type: 'asset_earn_package_period' } });
            //     if (conf) {
            //         openPeriod = conf.val;
            //         await this.redisHelper.setValue('asset_earn_package_period', openPeriod);
            //     }
            // }
            // if (openPeriod) {
            //     const [start, end] = openPeriod.split('|');
            //     const now = moment();
            //     if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
            //         await this.redisHelper.deleteKey(PROCESSING_KEY);
            //         return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `资产宝收益购买时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
            //     }             
            //     if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
            //         await this.redisHelper.deleteKey(PROCESSING_KEY);
            //         return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `资产宝收益购买时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
            //     }
            // }
            
            const aPackage = await AssetEarnPackage.findByPk(req.params.id, { useMaster: true });
            if (!aPackage) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '礼包不存在', {});
            }

            if (aPackage.status === 2) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '礼包已下架', {});
            }

            if (aPackage.status === 3) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '礼包已售罄', {});
            }

            if (aPackage.purchase_limit === 'DAILY' && aPackage.quantity_limit > 0) {
                const historyCount = await AssetEarnPackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        createdAt: {
                            [Op.between]: [moment().startOf('day').toDate(), moment().endOf('day').toDate()]
                        },
                        price: { [Op.gt]: 0 }
                    },
                    useMaster: true
                });
                if (historyCount >= aPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '今日已购买过该方案', {});
                }
            }

            if (aPackage.purchase_limit === 'TOTAL' && aPackage.quantity_limit > 0) {
                const historyCount = await AssetEarnPackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        package_id: aPackage.id,
                        price: { [Op.gt]: 0 }
                    },
                    useMaster: true
                });
                console.log(historyCount, aPackage.quantity_limit);
                if (historyCount >= aPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已经购买了该方案', {});
                }
            }

            const userId = req.user_id;
            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'payment_password', 'initial_buy_product_date', 'total_assets', 'distributed_assets'],
                useMaster: true
            });
            if (!user.kyc) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            let reserveAmount = Number(aPackage.price);
            let balanceAmount = 0;
            if (Number(user.reserve_fund) < Number(aPackage.price)) {
                // balanceAmount = Number(aPackage.price) - Number(user.reserve_fund);
                // reserveAmount = Number(user.reserve_fund);
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }
            // if (balanceAmount > 0 && Number(user.balance) < balanceAmount) {
            //     await this.redisHelper.deleteKey(PROCESSING_KEY);
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '合并支付-余额不足!', {});
            // }

            const t = await db.transaction();
            try {
                if (reserveAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 1,
                        model: 'AssetEarnPackageHistory',
                        type: `购买资产宝收益`,
                        amount: reserveAmount,
                        before_amount: Number(user.reserve_fund),
                        after_amount: Number(user.reserve_fund) - reserveAmount,
                        flow_status: 'OUT',
                        description: `${aPackage.product_name}${balanceAmount > 0 ? ' - 合并支付' : ''}`,
                    }, { transaction: t });
                }
                if (balanceAmount > 0) {
                     await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 2,
                        model: 'AssetEarnPackageHistory',
                        type: `购买资产宝收益`,
                        amount: balanceAmount,
                        before_amount: Number(user.balance),
                        after_amount: Number(user.balance) - balanceAmount,
                        flow_status: 'OUT',
                        description: `${aPackage.product_name} - 合并支付`,
                    }, { transaction: t });
                }

                const userUpdates = {
                    reserve_fund: Number(user.reserve_fund) - reserveAmount,
                    balance: Number(user.balance) - balanceAmount,
                };
                if (!user.initial_buy_product_date) {
                    userUpdates.initial_buy_product_date = new Date();
                }

                const pkgHistory = [];
                let totalAssets = 0;
                let assetCashflows = [];
                if (aPackage.buy_one_get_quantity > 0) {
                    const randomNumber = this.commonHelper.randomNumber(6);

                    for (let index = 0; index <= aPackage.buy_one_get_quantity; index++) {
                        const obj = {
                            relation: user.relation,
                            user_id: user.id,
                            package_id: aPackage.id,
                            price: index == 0 ? aPackage.price : 0,
                            asset_fund: aPackage.asset_fund,
                            daily_earn: aPackage.daily_earn,
                            period: aPackage.period,
                            will_finish_on: moment().add(aPackage.period, 'days').format('YYYY-MM-DD HH:mm:ss'),
                            description: `Group[${userId}-${randomNumber}]: ${index + 1}`
                        }

                        const pkgHistoryItem = await AssetEarnPackageHistory.create(obj, { transaction: t });
                        pkgHistory.push(pkgHistoryItem);

                        // 立即发放资产宝资产
                        totalAssets += Number(aPackage.asset_fund);
                        assetCashflows.push({
                            relation: user.relation,
                            user_id: user.id,
                            wallet_type: 3, // 资产宝
                            model: 'AssetEarnPackageHistory',
                            type: `购买资产宝收益`,
                            amount: aPackage.asset_fund,
                            before_amount: Number(user.total_assets) + totalAssets - Number(aPackage.asset_fund),
                            after_amount: Number(user.total_assets) + totalAssets,
                            flow_status: 'IN',
                            description: `发放资产宝资产`,
                        });
                    }
                } else {
                    const obj = {
                        relation: user.relation,
                        user_id: user.id,
                        package_id: aPackage.id,
                        price: aPackage.price,
                        asset_fund: aPackage.asset_fund,
                        daily_earn: aPackage.daily_earn,
                        period: aPackage.period,
                        will_finish_on: moment().add(aPackage.period, 'days').format('YYYY-MM-DD HH:mm:ss'),
                    }

                    const pkgHistoryItem = await AssetEarnPackageHistory.create(obj, { transaction: t });
                    pkgHistory.push(pkgHistoryItem);

                    // 立即发放资产宝资产
                    totalAssets += Number(aPackage.asset_fund);
                    assetCashflows.push({
                        relation: user.relation,
                        user_id: user.id,
                        wallet_type: 3, // 资产宝
                        model: 'AssetEarnPackageHistory',
                        type: `购买资产宝收益`,
                        amount: aPackage.asset_fund,
                        before_amount: Number(user.total_assets),
                        after_amount: Number(user.total_assets) + totalAssets,
                        flow_status: 'IN',
                        description: `发放资产宝资产`,
                    });
                }

                if (totalAssets > 0) {
                    userUpdates.total_assets = Number(user.total_assets) + totalAssets;
                    userUpdates.distributed_assets = Number(user.distributed_assets) + totalAssets;
                    await CashFlow.bulkCreate(assetCashflows, { transaction: t });
                }
                await user.update(userUpdates, { transaction: t });
                await aPackage.increment({ total_quantity: -1 }, { transaction: t });
                if (aPackage.total_quantity - 1 <= 0) {
                    await aPackage.update({ status: 3, total_quantity: 0 }, { transaction: t }); // sold out
                }

                const bonusArr = [15, 7, 3];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3);
                commonLogger(`[BUY_ASSET_EARN_PACKAGE] Bonus Settings: LV1=${15}%, LV2=${7}%, LV3=${3}%`);
                commonLogger(`[BUY_ASSET_EARN_PACKAGE] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(aPackage.price)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }

                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[BUY_ASSET_EARN_PACKAGE] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);

                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'AssetEarnPackageBonuses',
                        type: `下级购买资产宝收益奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                    });

                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus,
                        package_history_id: pkgHistory[0].id
                    });
                }
                if (bonuses.length > 0) {
                    await AssetEarnPackageBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                await this.redisHelper.deleteKey(`ASSET_SUMMARY_${userId}`);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '购买成功', {});

            } catch (error) {
                console.log(error);
                await t.rollback();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '购买资产宝收益失败', {}); 
            }
        } catch (error) {
            errLogger(`[BUY_ASSET_EARN_PACKAGE][${req.user_id}]: ${error.stack}`);
            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    ASSET_EARN_PACKAGE_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            const { rows, count } = await AssetEarnPackageHistory.findAndCountAll({
                include: {
                    model: AssetEarnPackage,
                    as: 'package',
                    attributes: ['id', 'product_name']
                },
                where: { 
                    user_id: userId,
                },
                attributes: ['id', 'price', 'is_finished', 'description', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[ASSET_EARN_PACKAGE_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ASSET_EARN_PACKAGE_EARN_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await AssetEarnPackageEarn.findAndCountAll({
                include: [
                    {
                        model: AssetEarnPackageHistory,
                        as: 'package_history',
                        attributes: ['id', 'price'],
                    },
                    {
                        model: AssetEarnPackage,
                        as: 'package',
                        attributes: ['id', 'product_name']
                    }
                ],
                where: { user_id: userId },
                attributes: ['id', 'amount', 'description', 'createdAt'],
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[ASSET_EARN_PACKAGE_EARN_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ASSET_EARN_PACKAGE_BONUS_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await AssetEarnPackageBonuses.findAndCountAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['id', 'name', 'phone_number']
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[ASSET_EARN_PACKAGE_BONUS_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ASSET_DAILY_RELEASE_PACKAGE = async (req, res) => {
        try {
            const userId = req.user_id;
            let packages = await this.redisHelper.getValue('asset_daily_release_packages');
            if (packages) {
                packages = JSON.parse(packages);
            } else {
                packages = await AssetDailyReleasePackage.findAll({
                    where: {
                        status: {
                            [Op.ne]: 2
                        }
                    },
                    useMaster: true
                });
                await this.redisHelper.setValue('asset_daily_release_packages', JSON.stringify(packages));
            }

            let package_period = await this.redisHelper.getValue('asset_daily_release_package_period');
            if (!package_period) {
                const conf = await Config.findOne({ where: { type: 'asset_daily_release_package_period' } });
                package_period = conf ? conf.val : '';
                await this.redisHelper.setValue('asset_daily_release_package_period', package_period);
            }

            let release_qty = await this.redisHelper.getValue('asset_daily_release_package_daily_release_qty');
            if (!release_qty) {
                const conf = await Config.findOne({ where: { type: 'asset_daily_release_package_daily_release_qty' } });
                release_qty = conf ? conf.val : '';
                await this.redisHelper.setValue('asset_daily_release_package_daily_release_qty', release_qty);
            }

            // START: get progress for each package
            const progress = Object.fromEntries(
                ['A', 'B', 'C', 'D'].map(k => [k, { id: 0, active: false, count: 0 }])
            );

            const max_identifier_number = await this.redisHelper.getValue('MAX_GROUP_IDENTIFIER_NUMBER');
            const packs = await AssetDailyReleasePackage.findAll({
                where: { group_identifier_number:  max_identifier_number ? Number(max_identifier_number) : 1 },
                attributes: ['id', 'product_name'],
                useMaster: true
            });

            const packNames = ['A', 'B', 'C'];
            const packageIdToKey = {};
            const packIds = []; // exclude G

            for (const key of packNames) {
                const pack = packs.find(p => p.product_name.includes(key));
                if (pack) {
                    progress[key].id = Number(pack.id);
                    packIds.push(pack.id);
                    packageIdToKey[pack.id] = key;
                }
            }
            
            const historyCounts = await AssetDailyReleasePackageHistory.findAll({
                where: {
                    user_id: userId,
                    package_id: { [Op.in]: packIds },
                    group_identifier_number: max_identifier_number ? Number(max_identifier_number) : 1,
                    is_group_finished: false
                },
                attributes: [
                    'package_id', 
                    [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']
                ],
                group: ['package_id'],
                useMaster: true
            });

            for (const h of historyCounts) {
                const key = packageIdToKey[h.package_id];
                if (key) {
                    const count = Number(h.get('count'));
                    progress[key].count = count;
                    progress[key].active = count > 0;
                }
            }

            const DCount = await AssetDailyReleaseExtraPackageTemp.count({
                where: { 
                    user_id: userId, 
                    group_identifier_number: max_identifier_number ? Number(max_identifier_number) : 1 
                },
                paranoid: false,
                useMaster: true
            });
            progress['D'].count = DCount;
            progress['D'].active = DCount > 0;
            // console.log(progress);
            // END: get progress for each package

            const data = {
                package_period: package_period,
                packages: packages,
                release_qty: release_qty,
                progress: progress
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[ASSET_DAILY_RELEASE_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    BUY_ASSET_DAILY_RELEASE_PACKAGE = async (req, res) => {

        const lockKey = `lock:buy-asset-daily-release-package:${req.ip}`;
        let redisLocked = false;
        const PROCESSING_KEY = `asset_daily_release_package_processing_${req.user_id}`
        try {
            let buyOnOff = await this.redisHelper.getValue('buy_product_on_off');
            if (!buyOnOff) {
                const conf = await Config.findOne({ where: { type: 'buy_product_on_off' }, attributes: ['val'] });
                buyOnOff = conf ? Number(conf.val) : 0;
            }
            if (Number(buyOnOff) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂不可用', {});
            }
            
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 120); // 2 minutes

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            let openPeriod = await this.redisHelper.getValue('asset_daily_release_package_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'asset_daily_release_package_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('asset_daily_release_package_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `资产宝日释放购买时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }             
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `资产宝日释放购买时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }
            
            const aPackage = await AssetDailyReleasePackage.findByPk(req.params.id, { useMaster: true });
            if (!aPackage) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '产品不存在', {});
            }

            if (aPackage.status === 2) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '产品已下架', {});
            }

            if (aPackage.status === 3) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '产品已售罄', {});
            }

            if (aPackage.purchase_limit === 'DAILY' && aPackage.quantity_limit > 0) {
                const historyCount = await AssetDailyReleasePackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        package_id: aPackage.id,
                        createdAt: {
                            [Op.between]: [moment().startOf('day').toDate(), moment().endOf('day').toDate()]
                        },
                        price: { [Op.gt]: 0 }
                    },
                    useMaster: true
                });
                if (historyCount >= aPackage.quantity_limit) {
                    const chineseNumbers = {
                        1: '一',
                        2: '二',
                        3: '三',
                        4: '四',
                        5: '五',
                        6: '六',
                    }
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `今日已购买${chineseNumbers[aPackage.quantity_limit]}份该方案`, {});
                }
            }

            if (aPackage.purchase_limit === 'TOTAL' && aPackage.quantity_limit > 0) {
                const historyCount = await AssetDailyReleasePackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        package_id: aPackage.id,
                        price: { [Op.gt]: 0 }
                    },
                    useMaster: true
                });
                console.log(historyCount, aPackage.quantity_limit);
                if (historyCount >= aPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已经购买了该方案', {});
                }
            }

            const userId = req.user_id;
            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'payment_password', 'initial_buy_product_date', 'total_assets'],
                useMaster: true
            });
            if (!user.kyc) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            let reserveAmount = Number(aPackage.price);
            let balanceAmount = 0;
            if (Number(user.reserve_fund) < Number(aPackage.price)) {
                // balanceAmount = Number(aPackage.price) - Number(user.reserve_fund);
                // reserveAmount = Number(user.reserve_fund);
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }
            // if (balanceAmount > 0 && Number(user.balance) < balanceAmount) {
            //     await this.redisHelper.deleteKey(PROCESSING_KEY);
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '合并支付-余额不足!', {});
            // }

            const t = await db.transaction();
            try {
                if (reserveAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 1,
                        model: 'AssetDailyReleasePackageHistory',
                        type: `购买资产宝日释放计划`,
                        amount: reserveAmount,
                        before_amount: Number(user.reserve_fund),
                        after_amount: Number(user.reserve_fund) - reserveAmount,
                        flow_status: 'OUT',
                        description: `${aPackage.product_name}${balanceAmount > 0 ? ' - 合并支付' : ''}`,
                    }, { transaction: t });
                }
                if (balanceAmount > 0) {
                     await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 2,
                        model: 'AssetDailyReleasePackageHistory',
                        type: `购买资产宝日释放计划`,
                        amount: balanceAmount,
                        before_amount: Number(user.balance),
                        after_amount: Number(user.balance) - balanceAmount,
                        flow_status: 'OUT',
                        description: `${aPackage.product_name} - 合并支付`,
                    }, { transaction: t });
                }

                const userUpdates = {
                    reserve_fund: Number(user.reserve_fund) - reserveAmount,
                    balance: Number(user.balance) - balanceAmount,
                };
                if (!user.initial_buy_product_date) {
                    userUpdates.initial_buy_product_date = new Date();
                }

                const pkgHistory = [];
                let totalAssets = 0;
                if (aPackage.buy_one_get_quantity > 0) {
                    const randomNumber = this.commonHelper.randomNumber(6);

                    for (let index = 0; index <= aPackage.buy_one_get_quantity; index++) {
                        const obj = {
                            relation: user.relation,
                            user_id: user.id,
                            package_id: aPackage.id,
                            price: index == 0 ? aPackage.price : 0,
                            daily_earn: aPackage.daily_earn,
                            period: aPackage.period,
                            group_identifier_number: aPackage.group_identifier_number,
                            will_finish_on: moment().add(aPackage.period, 'days').format('YYYY-MM-DD HH:mm:ss'),
                            target_return_price_date: moment().add(aPackage.release_price_after_day, 'days').format('YYYY-MM-DD HH:mm:ss'),
                            description: `Group[${userId}-${randomNumber}]: ${index + 1}`
                        }

                        const pkgHistoryItem = await AssetDailyReleasePackageHistory.create(obj, { transaction: t });
                        pkgHistory.push(pkgHistoryItem);
                    }
                } else {
                    const obj = {
                        relation: user.relation,
                        user_id: user.id,
                        package_id: aPackage.id,
                        price: aPackage.price,
                        daily_earn: aPackage.daily_earn,
                        period: aPackage.period,
                        group_identifier_number: aPackage.group_identifier_number,
                        will_finish_on: moment().add(aPackage.period, 'days').format('YYYY-MM-DD HH:mm:ss'),
                        target_return_price_date: moment().add(aPackage.release_price_after_day, 'days').format('YYYY-MM-DD HH:mm:ss'),
                    }

                    const pkgHistoryItem = await AssetDailyReleasePackageHistory.create(obj, { transaction: t });
                    pkgHistory.push(pkgHistoryItem);
                }

                await user.update(userUpdates, { transaction: t });
                await aPackage.increment({ total_quantity: -1 }, { transaction: t });
                if (aPackage.total_quantity - 1 <= 0) {
                    await aPackage.update({ status: 3, total_quantity: 0 }, { transaction: t }); // sold out
                }

                // START: RELEASE FREE PACKAGE LOGIC
                if (aPackage.group_identifier_number > 0) {
                    const groupPackages = await AssetDailyReleasePackage.findAll({
                        where: {
                            group_identifier_number: aPackage.group_identifier_number
                        },
                        attributes: ['id'],
                        transaction: t
                    });
                    if (groupPackages.length > 0) {
                        const groupHistory = await AssetDailyReleasePackageHistory.findAll({
                            attributes: [
                                'package_id', 'description', 
                                [Sequelize.fn('COUNT', Sequelize.col('package_id')), 'package_count']
                            ],
                            where: {
                                user_id: user.id,
                                group_identifier_number: aPackage.group_identifier_number,
                                is_group_finished: 0,
                                price: { [Op.gt]: 0 }
                            },
                            group: ['package_id'],
                            transaction: t
                        });
                        if (groupHistory.length >= groupPackages.length) {
                            const getFreePackage = await AssetDailyReleasePackage.findOne({
                                where: {
                                    is_free_release_package: 1,
                                    status: 1,
                                },
                                transaction: t
                            });
                            // await AssetDailyReleasePackageHistory.create({
                            //     relation: user.relation,
                            //     user_id: user.id,
                            //     package_id: getFreePackage.id,
                            //     // price: getFreePackage.price,
                            //     price: 0,
                            //     daily_earn: getFreePackage.daily_earn,
                            //     period: getFreePackage.period,
                            //     will_finish_on: moment().add(getFreePackage.period, 'days').format('YYYY-MM-DD HH:mm:ss'),
                            //     target_return_price_date: moment().add(getFreePackage.release_price_after_day, 'days').format('YYYY-MM-DD HH:mm:ss'),
                            // }, { transaction: t });

                            // will release on the next day, so create a temp table to store the free package info, and will release on the next day
                            // buy one get quantity
                            const tempArr = [];
                            for (let index = 0; index <= getFreePackage.buy_one_get_quantity; index++) {
                                tempArr.push({
                                    relation: user.relation,
                                    user_id: user.id,
                                    package_id: getFreePackage.id,
                                    price: 0,
                                    daily_earn: getFreePackage.daily_earn,
                                    period: getFreePackage.period,
                                    will_finish_on: moment().add(getFreePackage.period, 'days').format('YYYY-MM-DD HH:mm:ss'),
                                    target_return_price_date: moment().add(getFreePackage.release_price_after_day, 'days').format('YYYY-MM-DD HH:mm:ss'),
                                    group_identifier_number: aPackage.group_identifier_number,
                                });
                            }
                            await AssetDailyReleaseExtraPackageTemp.bulkCreate(tempArr, { transaction: t });

                            // update package history to mark group finished, if have count 2 of the same package, only mark 1 of them to finished
                            for (const pkgGroup of groupHistory) {
                                // const pkgHistory = await AssetDailyReleasePackageHistory.findOne({
                                //     where: {
                                //         user_id: user.id,
                                //         package_id: pkgGroup.package_id,
                                //         group_identifier_number: aPackage.group_identifier_number,
                                //         is_group_finished: 0
                                //     },
                                //     attributes: ['id'],
                                //     order: [['id', 'ASC']],
                                //     transaction: t
                                // });
                                // if (pkgHistory) {
                                //     await pkgHistory.update({ is_group_finished: 1 }, { transaction: t });
                                // }
                                await AssetDailyReleasePackageHistory.update(
                                    { is_group_finished: 1 },
                                    {
                                        where: {
                                            user_id: user.id,
                                            package_id: pkgGroup.package_id,
                                            group_identifier_number: aPackage.group_identifier_number,
                                            is_group_finished: 0,
                                            description: pkgGroup.description ? {
                                                [Op.like]: `${pkgGroup.description.split(':')[0]}%`
                                            } : null
                                        },
                                        transaction: t
                                    }
                                );
                            }
                        }
                    }
                }
                // END: RELEASE FREE PACKAGE LOGIC

                const bonusArr = [15, 7, 3];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3);
                commonLogger(`[BUY_ASSET_DAILY_RELEASE_PACKAGE] Bonus Settings: LV1=${15}%, LV2=${7}%, LV3=${3}%`);
                commonLogger(`[BUY_ASSET_DAILY_RELEASE_PACKAGE] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(aPackage.price)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }

                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[BUY_ASSET_DAILY_RELEASE_PACKAGE] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);

                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'AssetDailyReleasePackageBonuses',
                        type: `下级资产宝日释放计划奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                    });

                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus,
                        package_history_id: pkgHistory[0].id
                    });
                }
                if (bonuses.length > 0) {
                    await AssetDailyReleasePackageBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '购买成功', {});

            } catch (error) {
                console.log(error);
                await t.rollback();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '购买资产宝日释放计划失败', {}); 
            }
        } catch (error) {
            errLogger(`[BUY_ASSET_DAILY_RELEASE_PACKAGE][${req.user_id}]: ${error.stack}`);
            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    ASSET_DAILY_RELEASE_PACKAGE_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            const { rows, count } = await AssetDailyReleasePackageHistory.findAndCountAll({
                include: {
                    model: AssetDailyReleasePackage,
                    as: 'package',
                    attributes: ['id', 'product_name']
                },
                where: { 
                    user_id: userId,
                },
                attributes: ['id', 'price', 'is_finished', 'description', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[ASSET_DAILY_RELEASE_PACKAGE_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ASSET_DAILY_RELEASE_PACKAGE_EARN_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await AssetDailyReleasePackageEarn.findAndCountAll({
                include: [
                    {
                        model: AssetDailyReleasePackageHistory,
                        as: 'package_history',
                        attributes: ['id', 'price'],
                    },
                    {
                        model: AssetDailyReleasePackage,
                        as: 'package',
                        attributes: ['id', 'product_name']
                    }
                ],
                where: { user_id: userId },
                attributes: ['id', 'amount', 'type', 'description', 'createdAt'],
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[ASSET_DAILY_RELEASE_PACKAGE_EARN_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ASSET_DAILY_RELEASE_PACKAGE_BONUS_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await AssetDailyReleasePackageBonuses.findAndCountAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['id', 'name', 'phone_number']
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[ASSET_DAILY_RELEASE_PACKAGE_BONUS_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    SCO_INTERBANK_PACKAGE = async (req, res) => {
        try {
            const userId = req.user_id;
            let packages = await this.redisHelper.getValue('sco_interbank_packages');
            if (packages) {
                packages = JSON.parse(packages);
            } else {
                packages = await SCOInterbankPackage.findAll({
                    where: {
                        status: {
                            [Op.ne]: 2
                        }
                    },
                    useMaster: true
                });
                await this.redisHelper.setValue('sco_interbank_packages', JSON.stringify(packages));
            }

            let package_period = await this.redisHelper.getValue('sco_interbank_package_period');
            if (!package_period) {
                const conf = await Config.findOne({ where: { type: 'sco_interbank_package_period' } });
                package_period = conf ? conf.val : '';
                await this.redisHelper.setValue('sco_interbank_package_period', package_period);
            }

            let package_description = await this.redisHelper.getValue('sco_interbank_package_description');
            if (!package_description) {
                const conf = await Config.findOne({ where: { type: 'sco_interbank_package_description' } });
                package_description = conf ? conf.val : '';
                await this.redisHelper.setValue('sco_interbank_package_description', package_description);
            }

            let can_transfer = await this.redisHelper.getValue('sco_interbank_package_can_transfer_to_balance');
            if (!package_description) {
                const conf = await Config.findOne({ where: { type: 'sco_interbank_package_can_transfer_to_balance' } });
                package_description = conf ? conf.val : '';
                await this.redisHelper.setValue('sco_interbank_package_can_transfer_to_balance', package_description);
            }

            const user = await User.findByPk(userId, { attributes: ['sco_verified_assets'], useMaster: true });
            const sumVerifiedAssets = await SCOInterbankPackageHistory.sum('verified_price', {
                where: {
                    user_id: userId,
                    is_finished: 0
                }
            });
            let verified_assets = 0;
            if (Number(user.sco_verified_assets) > 0) {
                verified_assets = Number(user.sco_verified_assets) + Number(sumVerifiedAssets || 0)
            } else {
                verified_assets = Number(sumVerifiedAssets || 0);
            }

            const data = {
                verified_assets: verified_assets,
                package_description: package_description,
                package_period: package_period,
                packages: packages,
                can_transfer: Number(can_transfer) == 1,
                dialog_message: Number(can_transfer) == 1 ? '' : '资金清验完成10个自然日内，方可统一转出。'
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[SCO_INTERBANK_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    BUY_SCO_INTERBANK_PACKAGE = async (req, res) => {

        const lockKey = `lock:buy-sco-interbank-package:${req.ip}`;
        let redisLocked = false;
        const PROCESSING_KEY = `sco_interbank_package_processing_${req.user_id}`
        try {
            let buyOnOff = await this.redisHelper.getValue('buy_product_on_off');
            if (!buyOnOff) {
                const conf = await Config.findOne({ where: { type: 'buy_product_on_off' }, attributes: ['val'] });
                buyOnOff = conf ? Number(conf.val) : 0;
            }
            if (Number(buyOnOff) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂不可用', {});
            }
            
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 120); // 2 minutes

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            let openPeriod = await this.redisHelper.getValue('sco_interbank_package_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'sco_interbank_package_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('sco_interbank_package_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `上合组织银联体购买时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }             
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `上合组织银联体购买时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }
            
            const aPackage = await SCOInterbankPackage.findByPk(req.params.id, { useMaster: true });
            if (!aPackage) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '产品不存在', {});
            }

            if (aPackage.status === 2) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '产品已下架', {});
            }

            if (aPackage.status === 3) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '产品已售罄', {});
            }

            if (aPackage.purchase_limit === 'DAILY' && aPackage.quantity_limit > 0) {
                const historyCount = await SCOInterbankPackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        package_id: aPackage.id,
                        createdAt: {
                            [Op.between]: [moment().startOf('day').toDate(), moment().endOf('day').toDate()]
                        },
                        price: { [Op.gt]: 0 }
                    },
                    useMaster: true
                });
                if (historyCount >= aPackage.quantity_limit) {
                    const chineseNumbers = {
                        1: '一',
                        2: '二',
                        3: '三',
                        4: '四',
                        5: '五',
                        6: '六',
                    }
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `今日已购买${chineseNumbers[aPackage.quantity_limit]}份该方案`, {});
                }
            }

            if (aPackage.purchase_limit === 'TOTAL' && aPackage.quantity_limit > 0) {
                const historyCount = await SCOInterbankPackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        package_id: aPackage.id,
                        price: { [Op.gt]: 0 }
                    },
                    useMaster: true
                });
                console.log(historyCount, aPackage.quantity_limit);
                if (historyCount >= aPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已经购买了该方案', {});
                }
            }

            const userId = req.user_id;
            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'payment_password', 'initial_buy_product_date', 'total_assets', 'distributed_assets', 'sco_verified_assets'],
                useMaster: true
            });
            if (!user.kyc) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            let reserveAmount = Number(aPackage.price);
            let balanceAmount = 0;
            if (Number(user.reserve_fund) < Number(aPackage.price)) {
                // balanceAmount = Number(aPackage.price) - Number(user.reserve_fund);
                // reserveAmount = Number(user.reserve_fund);
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }
            // if (balanceAmount > 0 && Number(user.balance) < balanceAmount) {
            //     await this.redisHelper.deleteKey(PROCESSING_KEY);
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '合并支付-余额不足!', {});
            // }

            const t = await db.transaction();
            try {
                if (reserveAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 1,
                        model: 'SCOInterbankPackageHistory',
                        type: `购买上合组织银联体`,
                        amount: reserveAmount,
                        before_amount: Number(user.reserve_fund),
                        after_amount: Number(user.reserve_fund) - reserveAmount,
                        flow_status: 'OUT',
                        description: `${aPackage.product_name}${balanceAmount > 0 ? ' - 合并支付' : ''}`,
                    }, { transaction: t });
                }
                if (balanceAmount > 0) {
                     await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 2,
                        model: 'SCOInterbankPackageHistory',
                        type: `购买上合组织银联体`,
                        amount: balanceAmount,
                        before_amount: Number(user.balance),
                        after_amount: Number(user.balance) - balanceAmount,
                        flow_status: 'OUT',
                        description: `${aPackage.product_name} - 合并支付`,
                    }, { transaction: t });
                }

                const userUpdates = {
                    reserve_fund: Number(user.reserve_fund) - reserveAmount,
                    balance: Number(user.balance) - balanceAmount,
                };
                if (!user.initial_buy_product_date) {
                    userUpdates.initial_buy_product_date = new Date();
                }

                const pkgHistory = [];

                // eg. total_assets = 100, distributed_assets = 30, transfer_out_assets_rate = 50%
                // const verifiedPrice = Number((Number(user.total_assets) * Number(aPackage.transfer_out_assets_rate) * 0.01).toFixed(8)); // 50
                const verifiedPrice = new Decimal(Number(user.total_assets))
                                    .times(Number(aPackage.transfer_out_assets_rate))
                                    .times(0.01)
                                    .toNumber();
                const obj = {
                    relation: user.relation,
                    user_id: user.id,
                    package_id: aPackage.id,
                    price: aPackage.price,
                    period: aPackage.period,
                    verified_price: verifiedPrice,
                    will_finish_at: moment().add(aPackage.period, 'days').format('YYYY-MM-DD HH:mm:ss'),
                    is_finished: 1
                }
                const pkgHistoryItem = await SCOInterbankPackageHistory.create(obj, { transaction: t });

                const scoCashFlow = [];
                if (Number(user.distributed_assets) > verifiedPrice) {
                    // if distributed_assets is 60
                    const remainTotalAssets = Number(user.total_assets) - verifiedPrice;
                    scoCashFlow.push({
                        relation: user.relation,
                        user_id: user.id,
                        wallet_type: 3, // 资产宝
                        model: 'SCOInterbankPackageHistory',
                        type: `购买上合组织银联体`,
                        amount: verifiedPrice,
                        before_amount: Number(user.total_assets),
                        after_amount: remainTotalAssets,
                        flow_status: 'OUT',
                        description: `清验资金`,
                    });

                    const remainDistributedAssets = Number(user.distributed_assets) - verifiedPrice; // 10
                    scoCashFlow.push({
                        relation: user.relation,
                        user_id: user.id,
                        wallet_type: 4, // 分发释放金额
                        model: 'SCOInterbankPackageHistory',
                        type: `购买上合组织银联体`,
                        amount: verifiedPrice,
                        before_amount: Number(user.distributed_assets),
                        after_amount: remainDistributedAssets,
                        flow_status: 'OUT',
                        description: `清验资金`,
                    });
                    userUpdates.distributed_assets = remainDistributedAssets;
                    userUpdates.total_assets = remainTotalAssets
                } else {
                    const toSubstractTotalAssets = verifiedPrice - Number(user.distributed_assets); // 50 - 30 = 20
                    const remainTotalAssets = Number(user.total_assets) - verifiedPrice; // 100 - 50 = 50

                    if (Number(user.distributed_assets) > 0) {
                        scoCashFlow.push({
                            relation: user.relation,
                            user_id: user.id,
                            wallet_type: 4, // 分发释放金额
                            model: 'SCOInterbankPackageHistory',
                            type: `购买上合组织银联体`,
                            amount: user.distributed_assets,
                            before_amount: Number(user.distributed_assets),
                            after_amount: 0,
                            flow_status: 'OUT',
                            description: `清验资金`,
                        });
                    }
                    
                    scoCashFlow.push({
                        relation: user.relation,
                        user_id: user.id,
                        wallet_type: 3, // 资产宝
                        model: 'SCOInterbankPackageHistory',
                        type: `购买上合组织银联体`,
                        amount: verifiedPrice,
                        before_amount: Number(user.total_assets),
                        after_amount: remainTotalAssets,
                        flow_status: 'OUT',
                        description: `清验资金`,
                    });

                    userUpdates.distributed_assets = 0;
                    userUpdates.total_assets = remainTotalAssets;
                }

                userUpdates.sco_verified_assets = Number(user.sco_verified_assets) + verifiedPrice + Number(aPackage.price);
                await CashFlow.bulkCreate(scoCashFlow, { transaction: t });
                await user.update(userUpdates, { transaction: t });

                await aPackage.increment({ total_quantity: -1 }, { transaction: t });
                if (aPackage.total_quantity - 1 <= 0) {
                    await aPackage.update({ status: 3, total_quantity: 0 }, { transaction: t }); // sold out
                }

                const bonusArr = [15, 7, 3];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3);
                commonLogger(`[BUY_SCO_INTERBANK_PACKAGE] Bonus Settings: LV1=${15}%, LV2=${7}%, LV3=${3}%`);
                commonLogger(`[BUY_SCO_INTERBANK_PACKAGE] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(aPackage.price)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }

                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[BUY_SCO_INTERBANK_PACKAGE] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);

                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'SCOInterbankPackageBonuses',
                        type: `下级上合组织银联体奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                    });

                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus,
                        package_history_id: pkgHistoryItem.id
                    });
                }
                if (bonuses.length > 0) {
                    await SCOInterbankPackageBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                await this.redisHelper.deleteKey(`ASSET_SUMMARY_${userId}`);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '购买成功', {});

            } catch (error) {
                console.log(error);
                await t.rollback();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '购买上合组织银联体失败', {}); 
            }
        } catch (error) {
            errLogger(`[BUY_SCO_INTERBANK_PACKAGE][${req.user_id}]: ${error.stack}`);
            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    SCO_INTERBANK_PACKAGE_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            const { rows, count } = await SCOInterbankPackageHistory.findAndCountAll({
                include: {
                    model: SCOInterbankPackage,
                    as: 'package',
                    attributes: ['id', 'product_name']
                },
                where: { 
                    user_id: userId,
                },
                attributes: ['id', 'price', 'is_finished', 'description', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[SCO_INTERBANK_PACKAGE_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    SCO_INTERBANK_PACKAGE_EARN_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await SCOInterbankPackageEarn.findAndCountAll({
                include: [
                    {
                        model: SCOInterbankPackageHistory,
                        as: 'package_history',
                        attributes: ['id', 'price'],
                    },
                    {
                        model: SCOInterbankPackage,
                        as: 'package',
                        attributes: ['id', 'product_name']
                    }
                ],
                where: { user_id: userId },
                attributes: ['id', 'amount', 'description', 'createdAt'],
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[SCO_INTERBANK_PACKAGE_EARN_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    SCO_INTERBANK_PACKAGE_BONUS_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await SCOInterbankPackageBonuses.findAndCountAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['id', 'name', 'phone_number']
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[SCO_INTERBANK_PACKAGE_BONUS_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    TRANSFER_SCO_VERIFIED_ASSETS_TO_BALANCE = async (req, res) => {
        const lockKey = `lock:transfer-sco-verified-assets-to-balance:${req.user_id}`;
        let redisLocked = false;
        try {
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            let canTransfer = await this.redisHelper.getValue(`sco_interbank_package_can_transfer_to_balance`);
            if (!canTransfer) {
                const conf = await Config.findOne({ where: { type: 'sco_interbank_package_can_transfer_to_balance' }, attributes: ['val'] });
                if (conf) {
                    canTransfer = conf.val;
                    await this.redisHelper.setValue(`sco_interbank_package_can_transfer_to_balance`, conf.val);
                }
            }
            if (Number(canTransfer) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '资金清验完成 10 个自然日后，方可转出', {});
            }

            const user = await User.findByPk(req.user_id, { attributes: ['id', 'relation', 'sco_verified_assets', 'approval_fund', 'payment_password'] });

            const { payment_password } = req.body;
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }
            
            const amountToTransfer = Number(user.sco_verified_assets);
            if (amountToTransfer <= 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '没有可转出的资金', {});
            }

            const t = await db.transaction();
            try {
                let cashFlows = [
                    {
                        relation: user.relation,
                        user_id: user.id,
                        wallet_type: 5, // 审批资金 
                        model: 'SCOInterbankPackageHistory',
                        type: `转出上合组织银联体已清验资金`,
                        amount: amountToTransfer,
                        before_amount: Number(user.approval_fund),
                        after_amount: Number(user.approval_fund) + amountToTransfer,
                        flow_status: 'IN',
                        description: `包含本金`,
                    },
                ];

                let beforeApprovalFund = Number(user.approval_fund) + amountToTransfer;
                let remainApprovalFund = beforeApprovalFund;
                const histories = await ApprovalFundPackageHistory.findAll({
                    where: {
                        user_id: user.id,
                        actual_approval_fund: 0,
                        is_finished: 0
                    },
                    attributes: ['id', 'approval_fund'],
                    order: [['id', 'ASC']],
                    transaction: t
                });

                for (const history of histories) {
                    let actualApprovalFund = 0;
                    let approvalFund = Number(history.approval_fund);
                    if (approvalFund === 0 || approvalFund > beforeApprovalFund) {
                        actualApprovalFund = beforeApprovalFund;
                    } else {
                        actualApprovalFund = approvalFund;
                    }
                    if (actualApprovalFund > 0) {

                        remainApprovalFund -= actualApprovalFund; // after amount

                        cashFlows.push({
                            user_id: user.id,
                            relation: user.relation,
                            wallet_type: 5, // 审批资金 
                            model: 'ApprovalFundPackageHistory',
                            type: '银联体审批',
                            amount: actualApprovalFund,
                            before_amount: beforeApprovalFund,
                            after_amount: remainApprovalFund,
                            flow_status: 'OUT',
                        });

                        
                        beforeApprovalFund = remainApprovalFund;
                        history.update({ 
                            actual_approval_fund: actualApprovalFund,
                            remark: '购买后转入审批资金',
                        }, { transaction: t });
                    }
                }

                await CashFlow.bulkCreate(cashFlows, { transaction: t });
                await user.update({
                    sco_verified_assets: 0,
                    approval_fund: remainApprovalFund
                }, { transaction: t });

                await t.commit();
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '转出成功', {});
            } catch (error) {
                await t.rollback();
                errLogger(`[TRANSFER_SCO_VERIFIED_ASSETS_TO_BALANCE][${req.user_id}]: ${error.stack}`);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '转出失败', {});
            }
        } catch (error) {
            errLogger(`[TRANSFER_SCO_VERIFIED_ASSETS_TO_BALANCE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    APPROVAL_FUND_PACKAGE = async (req, res) => {
        try {
            const userId = req.user_id;
            let packages = await this.redisHelper.getValue('approval_fund_packages');
            if (packages) {
                packages = JSON.parse(packages);
            } else {
                packages = await ApprovalFundPackage.findAll({
                    where: {
                        status: {
                            [Op.ne]: 2
                        }
                    },
                    useMaster: true
                });
                await this.redisHelper.setValue('approval_fund_packages', JSON.stringify(packages));
            }

            let package_period = await this.redisHelper.getValue('approval_fund_package_period');
            if (!package_period) {
                const conf = await Config.findOne({ where: { type: 'approval_fund_package_period' } });
                package_period = conf ? conf.val : '';
                await this.redisHelper.setValue('approval_fund_package_period', package_period);
            }

            let package_description = await this.redisHelper.getValue('approval_fund_package_description');
            if (!package_description) {
                const conf = await Config.findOne({ where: { type: 'approval_fund_package_description' } });
                package_description = conf ? conf.val : '';
                await this.redisHelper.setValue('approval_fund_package_description', package_description);
            }

            const user = await User.findByPk(userId, { attributes: ['balance', 'approval_fund', 'actual_approval_fund'], useMaster: true });
            const actualApprovalFundSum = await ApprovalFundPackageHistory.sum('actual_approval_fund', {
                where: {
                    user_id: userId,
                    is_finished: 0
                },
                useMaster: true
            });
            const data = {
                balance: Number(user.approval_fund || 0),
                approval_fund: Number(actualApprovalFundSum || 0) + Number(user.actual_approval_fund),
                package_description: package_description,
                package_period: package_period,
                packages: packages,
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[SCO_INTERBANK_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    BUY_APPROVAL_FUND_PACKAGE = async (req, res) => {

        const lockKey = `lock:buy-approval-fund-package:${req.ip}`;
        let redisLocked = false;
        const PROCESSING_KEY = `approval_fund_package_processing_${req.user_id}`
        try {
            let buyOnOff = await this.redisHelper.getValue('buy_product_on_off');
            if (!buyOnOff) {
                const conf = await Config.findOne({ where: { type: 'buy_product_on_off' }, attributes: ['val'] });
                buyOnOff = conf ? Number(conf.val) : 0;
            }
            if (Number(buyOnOff) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂不可用', {});
            }
            
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 120); // 2 minutes

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            let openPeriod = await this.redisHelper.getValue('approval_fund_package_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'approval_fund_package_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('approval_fund_package_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `上合组织银联体购买时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }             
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `上合组织银联体购买时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }
            
            const aPackage = await ApprovalFundPackage.findByPk(req.params.id, { useMaster: true });
            if (!aPackage) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '产品不存在', {});
            }

            if (aPackage.status === 2) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '产品已下架', {});
            }

            if (aPackage.status === 3) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '产品已售罄', {});
            }

            if (aPackage.purchase_limit === 'DAILY' && aPackage.quantity_limit > 0) {
                const historyCount = await ApprovalFundPackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        package_id: aPackage.id,
                        createdAt: {
                            [Op.between]: [moment().startOf('day').toDate(), moment().endOf('day').toDate()]
                        },
                        price: { [Op.gt]: 0 }
                    },
                    useMaster: true
                });
                if (historyCount >= aPackage.quantity_limit) {
                    const chineseNumbers = {
                        1: '一',
                        2: '二',
                        3: '三',
                        4: '四',
                        5: '五',
                        6: '六',
                    }
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `今日已购买${chineseNumbers[aPackage.quantity_limit]}份该方案`, {});
                }
            }

            if (aPackage.purchase_limit === 'TOTAL' && aPackage.quantity_limit > 0) {
                const historyCount = await ApprovalFundPackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        package_id: aPackage.id,
                        price: { [Op.gt]: 0 }
                    },
                    useMaster: true
                });
                console.log(historyCount, aPackage.quantity_limit);
                if (historyCount >= aPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已经购买了该方案', {});
                }
            }

            const userId = req.user_id;
            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'approval_fund', 'actual_approval_fund', 'payment_password', 'initial_buy_product_date', 'total_assets', 'distributed_assets'],
                useMaster: true
            });
            if (!user.kyc) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            if (Number(user.approval_fund) <= 0) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您好，请先转入清验资金，再参与审批方案！', {});
            }

            let reserveAmount = Number(aPackage.price);
            let balanceAmount = 0;
            if (Number(user.reserve_fund) < Number(aPackage.price)) {
                // balanceAmount = Number(aPackage.price) - Number(user.reserve_fund);
                // reserveAmount = Number(user.reserve_fund);
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }
            // if (balanceAmount > 0 && Number(user.balance) < balanceAmount) {
            //     await this.redisHelper.deleteKey(PROCESSING_KEY);
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '合并支付-余额不足!', {});
            // }

            const t = await db.transaction();
            try {
                if (reserveAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 1,
                        model: 'ApprovalFundPackageHistory',
                        type: `银联体审批`,
                        amount: reserveAmount,
                        before_amount: Number(user.reserve_fund),
                        after_amount: Number(user.reserve_fund) - reserveAmount,
                        flow_status: 'OUT',
                        description: `${aPackage.product_name}${balanceAmount > 0 ? ' - 合并支付' : ''}`,
                    }, { transaction: t });
                }
                if (balanceAmount > 0) {
                     await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 2,
                        model: 'ApprovalFundPackageHistory',
                        type: `银联体审批`,
                        amount: balanceAmount,
                        before_amount: Number(user.balance),
                        after_amount: Number(user.balance) - balanceAmount,
                        flow_status: 'OUT',
                        description: `${aPackage.product_name} - 合并支付`,
                    }, { transaction: t });
                }

                const userUpdates = {
                    reserve_fund: Number(user.reserve_fund) - reserveAmount,
                    balance: Number(user.balance) - balanceAmount,
                };
                if (!user.initial_buy_product_date) {
                    userUpdates.initial_buy_product_date = new Date();
                }

                let actualApprovalFund = 0;
                if (Number(aPackage.approval_fund) === 0 || Number(aPackage.approval_fund) > Number(user.approval_fund)) {
                    // move all
                    actualApprovalFund = Number(user.approval_fund);
                } else {
                    actualApprovalFund = Number(aPackage.approval_fund);
                }
                if (actualApprovalFund > 0) {
                    const actualCashFlow = [
                        {
                            user_id: user.id,
                            relation: user.relation,
                            wallet_type: 5, // 审批资金 
                            model: 'ApprovalFundPackageHistory',
                            type: '银联体审批',
                            amount: actualApprovalFund,
                            before_amount: user.approval_fund,
                            after_amount: Number(user.approval_fund) - actualApprovalFund,
                            flow_status: 'OUT',
                        },
                        {
                            user_id: user.id,
                            relation: user.relation,
                            wallet_type: 6, // 实际审批资金
                            model: 'ApprovalFundPackageHistory',
                            type: '审批资金释放',
                            amount: actualApprovalFund,
                            before_amount: user.actual_approval_fund,
                            after_amount: Number(user.actual_approval_fund) + actualApprovalFund,
                            flow_status: 'IN',
                            description: `${aPackage.product_name}`,
                        }
                    ]
                    await CashFlow.bulkCreate(actualCashFlow, { transaction: t });
                    userUpdates.approval_fund = Number(user.approval_fund) - actualApprovalFund;
                    userUpdates.actual_approval_fund = Number(user.actual_approval_fund) + actualApprovalFund;
                }

                // will_finish_at not include sat and sun, only count mon-fri
                let finishDate = moment();
                let daysToAdd = Number(aPackage.period);

                while (daysToAdd > 0) {
                    finishDate = finishDate.add(1, 'days');
                    if (finishDate.isoWeekday() <= 5) {
                        daysToAdd--;
                    }
                }

                const pkgHistoryItem = await ApprovalFundPackageHistory.create({
                    relation: user.relation,
                    user_id: user.id,
                    package_id: aPackage.id,
                    price: aPackage.price,
                    approval_fund: aPackage.approval_fund,
                    actual_approval_fund: actualApprovalFund,
                    period: aPackage.period,
                    will_finish_at: finishDate.format('YYYY-MM-DD HH:mm:ss'),
                    is_finished: actualApprovalFund > 0 ? 1 : 0
                }, { transaction: t });

                await user.update(userUpdates, { transaction: t });

                await aPackage.increment({ total_quantity: -1 }, { transaction: t });
                if (aPackage.total_quantity - 1 <= 0) {
                    await aPackage.update({ status: 3, total_quantity: 0 }, { transaction: t }); // sold out
                }

                const bonusArr = [15, 7, 3];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3);
                commonLogger(`[BUY_APPROVAL_FUND_PACKAGE] Bonus Settings: LV1=${15}%, LV2=${7}%, LV3=${3}%`);
                commonLogger(`[BUY_APPROVAL_FUND_PACKAGE] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(aPackage.price)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }

                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[BUY_APPROVAL_FUND_PACKAGE] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);

                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'ApprovalFundPackageBonuses',
                        type: `下级银联体审批奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                    });

                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus,
                        package_history_id: pkgHistoryItem.id
                    });
                }
                if (bonuses.length > 0) {
                    await ApprovalFundPackageBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '审批成功', {});

            } catch (error) {
                console.log(error);
                await t.rollback();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '审批失败', {}); 
            }
        } catch (error) {
            errLogger(`[BUY_APPROVAL_FUND_PACKAGE][${req.user_id}]: ${error.stack}`);
            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    APPROVAL_FUND_PACKAGE_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            const { rows, count } = await ApprovalFundPackageHistory.findAndCountAll({
                include: {
                    model: ApprovalFundPackage,
                    as: 'package',
                    attributes: ['id', 'product_name']
                },
                where: { 
                    user_id: userId,
                },
                attributes: ['id', 'price', 'is_finished', 'approval_fund', 'description', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[APPROVAL_FUND_PACKAGE_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    APPROVAL_FUND_PACKAGE_BONUS_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await ApprovalFundPackageBonuses.findAndCountAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['id', 'name', 'phone_number']
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[APPROVAL_FUND_PACKAGE_BONUS_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ALLOCATION_AUTH_PACKAGE = async (req, res) => {
        try {
            const userId = req.user_id;
            let packages = await this.redisHelper.getValue('allocation_auth_packages');
            if (packages) {
                packages = JSON.parse(packages);
            } else {
                packages = await AllocationAuthPackage.findAll({
                    where: {
                        status: {
                            [Op.ne]: 2
                        }
                    },
                    useMaster: true
                });
                await this.redisHelper.setValue('allocation_auth_packages', JSON.stringify(packages));
            }

            let package_period = await this.redisHelper.getValue('allocation_auth_package_period');
            if (!package_period) {
                const conf = await Config.findOne({ where: { type: 'allocation_auth_package_period' } });
                package_period = conf ? conf.val : '';
                await this.redisHelper.setValue('allocation_auth_package_period', package_period);
            }

            let package_description = await this.redisHelper.getValue('allocation_auth_package_description');
            if (!package_description) {
                const conf = await Config.findOne({ where: { type: 'allocation_auth_package_description' } });
                package_description = conf ? conf.val : '';
                await this.redisHelper.setValue('allocation_auth_package_description', package_description);
            }

            const actualAuthAmountSum = await AllocationAuthPackageHistory.sum('actual_auth_amount', {
                where: {
                    user_id: userId,
                    // is_finished: 0
                },
                useMaster: true
            });

            const bankInfo = await AllocationAuthBankInfo.findOne({
                where: { user_id: userId },
                attributes: ['id', 'card_name', 'card_number', 'bank_name'],
                useMaster: true
            });

            const data = {
                actual_auth_amount: Number(Number(actualAuthAmountSum || 0).toFixed(2)),
                has_bank_info: bankInfo ? true : false,
                bank_info: bankInfo,
                package_description: package_description,
                package_period: package_period,
                packages: packages,
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[ALLOCATION_AUTH_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    BUY_ALLOCATION_AUTH_PACKAGE = async (req, res) => {

        const lockKey = `lock:buy-allocation-auth-package:${req.ip}`;
        let redisLocked = false;
        const PROCESSING_KEY = `allocation_auth_package_processing_${req.user_id}`
        try {
            let buyOnOff = await this.redisHelper.getValue('buy_product_on_off');
            if (!buyOnOff) {
                const conf = await Config.findOne({ where: { type: 'buy_product_on_off' }, attributes: ['val'] });
                buyOnOff = conf ? Number(conf.val) : 0;
            }
            if (Number(buyOnOff) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂不可用', {});
            }
            
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 120); // 2 minutes

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            let openPeriod = await this.redisHelper.getValue('allocation_auth_package_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'allocation_auth_package_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('allocation_auth_package_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `购买时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }             
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `购买时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }
            
            const aPackage = await AllocationAuthPackage.findByPk(req.params.id, { useMaster: true });
            if (!aPackage) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '产品不存在', {});
            }

            if (aPackage.status === 2) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '产品已下架', {});
            }

            if (aPackage.status === 3) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '产品已售罄', {});
            }

            if (aPackage.purchase_limit === 'DAILY' && aPackage.quantity_limit > 0) {
                const historyCount = await AllocationAuthPackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        package_id: aPackage.id,
                        createdAt: {
                            [Op.between]: [moment().startOf('day').toDate(), moment().endOf('day').toDate()]
                        },
                        price: { [Op.gt]: 0 }
                    },
                    useMaster: true
                });
                if (historyCount >= aPackage.quantity_limit) {
                    const chineseNumbers = {
                        1: '一',
                        2: '二',
                        3: '三',
                        4: '四',
                        5: '五',
                        6: '六',
                        7: '七',
                        8: '八',
                        9: '九',
                        10: '十'
                    }
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `今日已购买${chineseNumbers[aPackage.quantity_limit]}份该方案`, {});
                }
            }

            if (aPackage.purchase_limit === 'TOTAL' && aPackage.quantity_limit > 0) {
                const historyCount = await AllocationAuthPackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        package_id: aPackage.id,
                        price: { [Op.gt]: 0 }
                    },
                    useMaster: true
                });
                console.log(historyCount, aPackage.quantity_limit);
                if (historyCount >= aPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已经购买了该方案', {});
                }
            }

            const userId = req.user_id;
            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'actual_approval_fund', 'payment_password', 'initial_buy_product_date', 'total_assets', 'distributed_assets'],
                useMaster: true
            });
            if (!user.kyc) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }
            if (Number(user.actual_approval_fund) <= 0) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您好，请先参与银联体审批！', {});
            }

            let reserveAmount = Number(aPackage.price);
            let balanceAmount = 0;
            if (Number(user.reserve_fund) < Number(aPackage.price)) {
                // balanceAmount = Number(aPackage.price) - Number(user.reserve_fund);
                // reserveAmount = Number(user.reserve_fund);
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }
            // if (balanceAmount > 0 && Number(user.balance) < balanceAmount) {
            //     await this.redisHelper.deleteKey(PROCESSING_KEY);
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '合并支付-余额不足!', {});
            // }

            const t = await db.transaction();
            try {
                if (reserveAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 1,
                        model: 'AllocationAuthPackageHistory',
                        type: `划拨授权`,
                        amount: reserveAmount,
                        before_amount: Number(user.reserve_fund),
                        after_amount: Number(user.reserve_fund) - reserveAmount,
                        flow_status: 'OUT',
                        description: `${aPackage.product_name}${balanceAmount > 0 ? ' - 合并支付' : ''}`,
                    }, { transaction: t });
                }
                if (balanceAmount > 0) {
                     await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 2,
                        model: 'AllocationAuthPackageHistory',
                        type: `划拨授权`,
                        amount: balanceAmount,
                        before_amount: Number(user.balance),
                        after_amount: Number(user.balance) - balanceAmount,
                        flow_status: 'OUT',
                        description: `${aPackage.product_name} - 合并支付`,
                    }, { transaction: t });
                }

                const userUpdates = {
                    reserve_fund: Number(user.reserve_fund) - reserveAmount,
                    balance: Number(user.balance) - balanceAmount,
                };
                if (!user.initial_buy_product_date) {
                    userUpdates.initial_buy_product_date = new Date();
                }

                let actualAuthAmount = 0;
                if (Number(aPackage.auth_amount) === 0 || Number(aPackage.auth_amount) > Number(user.actual_approval_fund)) {
                    // move all
                    actualAuthAmount = Number(user.actual_approval_fund);
                } else {
                    actualAuthAmount = Number(aPackage.auth_amount);
                }
                if (actualAuthAmount > 0) {
                    await CashFlow.create({
                        user_id: user.id,
                        relation: user.relation,
                        wallet_type: 6, // 实际审批资金
                        model: 'AllocationAuthPackageHistory',
                        type: '划拨授权',
                        amount: actualAuthAmount,
                        before_amount: user.actual_approval_fund,
                        after_amount: Number(user.actual_approval_fund) - actualAuthAmount,
                        flow_status: 'OUT',
                    }, { transaction: t });
                    userUpdates.actual_approval_fund = Number(user.actual_approval_fund) - actualAuthAmount;
                }

                // will_finish_at not include sat and sun, only count mon-fri
                let finishDate = moment();
                let daysToAdd = Number(aPackage.period);

                while (daysToAdd > 0) {
                    finishDate = finishDate.add(1, 'days');
                    if (finishDate.isoWeekday() <= 5) {
                        daysToAdd--;
                    }
                }

                const pkgHistoryItem = await AllocationAuthPackageHistory.create({
                    relation: user.relation,
                    user_id: user.id,
                    package_id: aPackage.id,
                    price: aPackage.price,
                    auth_amount: aPackage.auth_amount,
                    actual_auth_amount: actualAuthAmount,
                    period: aPackage.period,
                    will_finish_at: finishDate.format('YYYY-MM-DD HH:mm:ss'),
                }, { transaction: t });

                await user.update(userUpdates, { transaction: t });

                await aPackage.increment({ total_quantity: -1 }, { transaction: t });
                if (aPackage.total_quantity - 1 <= 0) {
                    await aPackage.update({ status: 3, total_quantity: 0 }, { transaction: t }); // sold out
                }

                const bonusArr = [15, 7, 3];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3);
                commonLogger(`[BUY_ALLOCATION_AUTH_PACKAGE] Bonus Settings: LV1=${15}%, LV2=${7}%, LV3=${3}%`);
                commonLogger(`[BUY_ALLOCATION_AUTH_PACKAGE] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(aPackage.price)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }

                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[BUY_ALLOCATION_AUTH_PACKAGE] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);

                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'AllocationAuthPackageBonuses',
                        type: `下级购买划拨授权方案奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                    });

                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus,
                        package_history_id: pkgHistoryItem.id
                    });
                }
                if (bonuses.length > 0) {
                    await AllocationAuthPackageBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '审批成功', {});

            } catch (error) {
                console.log(error);
                await t.rollback();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '审批失败', {}); 
            }
        } catch (error) {
            errLogger(`[BUY_ALLOCATION_AUTH_PACKAGE][${req.user_id}]: ${error.stack}`);
            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    ALLOCATION_AUTH_PACKAGE_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            const { rows, count } = await AllocationAuthPackageHistory.findAndCountAll({
                include: {
                    model: AllocationAuthPackage,
                    as: 'package',
                    attributes: ['id', 'product_name']
                },
                where: { 
                    user_id: userId,
                },
                attributes: ['id', 'price', 'is_finished', 'auth_amount', 'description', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[ALLOCATION_AUTH_PACKAGE_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ALLOCATION_AUTH_PACKAGE_BONUS_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await AllocationAuthPackageBonuses.findAndCountAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['id', 'name', 'phone_number']
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[ALLOCATION_AUTH_PACKAGE_BONUS_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    BIND_ALLOCATION_AUTH_BANK = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const userId = req.user_id;

            const packageHistory = await AllocationAuthPackageHistory.findOne({
                where: {
                    user_id: userId,
                },
                attributes: ['id']
            });
            if (!packageHistory) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您还未进行划拨授权，请完成划拨授权后重试', {});
            }

            const bank = await AllocationAuthBankInfo.findOne({
                where: { user_id: userId },
                attributes: ['id']
            });
            if (bank) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '银行卡已绑定', {});
            }
            await AllocationAuthBankInfo.create({
                user_id: userId,
                card_name: req.body.card_name,
                card_number: req.body.card_number,
                bank_name: req.body.bank_name,
            });

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '绑定成功', {});

        } catch (error) {
            errLogger(`[BIND_ALLOCATION_AUTH_BANK][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    PRIORITY_QUEUEING_PACKAGE = async (req, res) => {
        try {
            const userId = req.user_id;
            let packages = await this.redisHelper.getValue('priority_queueing_packages');
            if (packages) {
                packages = JSON.parse(packages);
            } else {
                packages = await PriorityQueueingPackage.findAll({
                    where: {
                        status: {
                            [Op.ne]: 2
                        }
                    },
                    useMaster: true
                });
                await this.redisHelper.setValue('priority_queueing_packages', JSON.stringify(packages));
            }

            let package_period = await this.redisHelper.getValue('priority_queueing_package_period');
            if (!package_period) {
                const conf = await Config.findOne({ where: { type: 'priority_queueing_package_period' } });
                package_period = conf ? conf.val : '';
                await this.redisHelper.setValue('priority_queueing_package_period', package_period);
            }

            let package_description = await this.redisHelper.getValue('priority_queueing_package_description');
            if (!package_description) {
                const conf = await Config.findOne({ where: { type: 'priority_queueing_package_description' } });
                package_description = conf ? conf.val : '';
                await this.redisHelper.setValue('priority_queueing_package_description', package_description);
            }

            let firstAllocationAuthPackage = await this.redisHelper.getValue(`first_allocation_auth_package_${userId}`);
            if (!firstAllocationAuthPackage) {
                const allocationAuthPackageHistory = await AllocationAuthPackageHistory.findOne({
                    where: {
                        user_id: userId,
                    },
                    attributes: ['id', 'will_finish_at', 'is_finished', 'createdAt'],
                    order: [['id', 'ASC']],
                });
                if (allocationAuthPackageHistory) {
                    firstAllocationAuthPackage = JSON.stringify(allocationAuthPackageHistory);
                    await this.redisHelper.setValue(`first_allocation_auth_package_${userId}`, firstAllocationAuthPackage, allocationAuthPackageHistory.is_finished ? 0 : 600); // Cache for 10 minutes (600 seconds) if not finished
                }
            }

            // let firstPriorityQueueingPackage = await this.redisHelper.getValue(`first_priority_queueing_package_${userId}`);
            // if (!firstPriorityQueueingPackage) {
            //     const priorityQueueingPackageHistory = await PriorityQueueingPackageHistory.findOne({
            //         where: {
            //             user_id: userId,
            //         },
            //         attributes: ['id', 'createdAt'],
            //         order: [['id', 'ASC']],
            //     });
            //     if (priorityQueueingPackageHistory) {
            //         firstPriorityQueueingPackage = JSON.stringify(priorityQueueingPackageHistory);
            //         await this.redisHelper.setValue(`first_priority_queueing_package_${userId}`, firstPriorityQueueingPackage);
            //     }
            // }

            // let launchTime = await this.redisHelper.getValue('priority_queueing_package_launch_time');
            // if (!launchTime) {
            //     const conf = await Config.findOne({ where: { type: 'priority_queueing_package_launch_time' } });    
            //     launchTime = conf ? conf.val : '';
            //     await this.redisHelper.setValue('priority_queueing_package_launch_time', launchTime);
            // }
            
            // launchTime = launchTime ? moment(launchTime).toDate() : null;
            // let priority_bought_time = null;
            // firstAllocationAuthPackage = firstAllocationAuthPackage ? JSON.parse(firstAllocationAuthPackage) : null;
            // if (firstAllocationAuthPackage && launchTime && firstAllocationAuthPackage.is_finished === 1) {
            //     if (moment(firstAllocationAuthPackage.will_finish_at).isBefore(moment(launchTime))) {
            //         priority_bought_time = launchTime;
            //     } else {
            //         priority_bought_time = firstAllocationAuthPackage.will_finish_at;
            //     }
            // }

            let priority_bought_time = null;
            firstAllocationAuthPackage = firstAllocationAuthPackage ? JSON.parse(firstAllocationAuthPackage) : null;
            if (firstAllocationAuthPackage && firstAllocationAuthPackage.is_finished) {
                priority_bought_time = firstAllocationAuthPackage.will_finish_at;
            }

            const sumPriorityQueueingAmount = await PriorityQueueingPackageHistory.sum('queue_amount', {
                where: {
                    user_id: userId,
                },
                useMaster: true
            }) || 0;

            const initialQueue = 288500;
            let queueNumber = 0;
            if (firstAllocationAuthPackage) {
                queueNumber = initialQueue + Number(firstAllocationAuthPackage.id);
            }
            if (queueNumber > 0) {
                queueNumber -= Number(sumPriorityQueueingAmount);
            }

            const user = await User.findOne({ where: { id: userId }, attributes: ['priority_queue_number'], useMaster: true });
            if (Number(user.priority_queue_number) > 0) {
                queueNumber = Number(user.priority_queue_number);
            }

            let processing_number = await this.redisHelper.getValue('priority_queueing_processing_number');
            if (!processing_number) {
                const conf = await Config.findOne({ where: { type: 'priority_queueing_processing_number' } });
                processing_number = conf ? Number(conf.val) : 0;
                await this.redisHelper.setValue('priority_queueing_processing_number', processing_number);
            }

            const data = {
                allocation_bought_time: firstAllocationAuthPackage ? firstAllocationAuthPackage.createdAt : null,
                priority_bought_time: priority_bought_time,
                queue_number: queueNumber == 0 ? '******' : queueNumber,
                processing_number: processing_number,
                package_description: package_description,
                package_period: package_period,
                packages: packages,
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[ALLOCATION_AUTH_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    BUY_PRIORITY_QUEUEING_PACKAGE = async (req, res) => {

        const lockKey = `lock:buy-priority-queueing-package:${req.ip}`;
        let redisLocked = false;
        const PROCESSING_KEY = `priority_queueing_package_processing_${req.user_id}`
        try {
            let buyOnOff = await this.redisHelper.getValue('buy_product_on_off');
            if (!buyOnOff) {
                const conf = await Config.findOne({ where: { type: 'buy_product_on_off' }, attributes: ['val'] });
                buyOnOff = conf ? Number(conf.val) : 0;
            }
            if (Number(buyOnOff) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂不可用', {});
            }
            
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 120); // 2 minutes

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            let openPeriod = await this.redisHelper.getValue('priority_queueing_package_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'priority_queueing_package_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('priority_queueing_package_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `购买时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }             
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `购买时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }
            
            const aPackage = await PriorityQueueingPackage.findByPk(req.params.id, { useMaster: true });
            if (!aPackage) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '产品不存在', {});
            }

            if (aPackage.status === 2) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '产品已下架', {});
            }

            if (aPackage.status === 3) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '产品已售罄', {});
            }

            const userId = req.user_id;
            const history = await PriorityQueueingPackageHistory.findOne({
                where: {
                    user_id: userId,
                    package_id: aPackage.id,
                },
                attributes: ['id'],
            });
            if (history) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '该方案已申请过，仅可提交一次!', {});
            }

            // const checkBindBank = await AllocationAuthBankInfo.findOne({
            //     where: { user_id: userId },
            //     attributes: ['id'],
            // });
            // if (!checkBindBank) {
            //     await this.redisHelper.deleteKey(PROCESSING_KEY);
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请先绑定授权绑卡', {});
            // }
            
            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'actual_approval_fund', 'payment_password', 'initial_buy_product_date', 'total_assets', 'distributed_assets'],
                useMaster: true
            });
            if (!user.kyc) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            let reserveAmount = Number(aPackage.price);
            let balanceAmount = 0;
            if (Number(user.reserve_fund) < Number(aPackage.price)) {
                // balanceAmount = Number(aPackage.price) - Number(user.reserve_fund);
                // reserveAmount = Number(user.reserve_fund);
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }
            // if (balanceAmount > 0 && Number(user.balance) < balanceAmount) {
            //     await this.redisHelper.deleteKey(PROCESSING_KEY);
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '合并支付-余额不足!', {});
            // }

            const t = await db.transaction();
            try {
                if (reserveAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 1,
                        model: 'PriorityQueueingPackageHistory',
                        type: `优先排列`,
                        amount: reserveAmount,
                        before_amount: Number(user.reserve_fund),
                        after_amount: Number(user.reserve_fund) - reserveAmount,
                        flow_status: 'OUT',
                        description: `${aPackage.product_name}${balanceAmount > 0 ? ' - 合并支付' : ''}`,
                    }, { transaction: t });
                }
                if (balanceAmount > 0) {
                     await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 2,
                        model: 'PriorityQueueingPackageHistory',
                        type: `优先排列`,
                        amount: balanceAmount,
                        before_amount: Number(user.balance),
                        after_amount: Number(user.balance) - balanceAmount,
                        flow_status: 'OUT',
                        description: `${aPackage.product_name} - 合并支付`,
                    }, { transaction: t });
                }

                const userUpdates = {
                    reserve_fund: Number(user.reserve_fund) - reserveAmount,
                    balance: Number(user.balance) - balanceAmount,
                };
                if (!user.initial_buy_product_date) {
                    userUpdates.initial_buy_product_date = new Date();
                }

                const pkgHistoryItem = await PriorityQueueingPackageHistory.create({
                    relation: user.relation,
                    user_id: user.id,
                    package_id: aPackage.id,
                    price: aPackage.price,
                    queue_amount: aPackage.queue_amount,
                }, { transaction: t });

                await user.update(userUpdates, { transaction: t });

                const bonusArr = [15, 7, 3];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3);
                commonLogger(`[BUY_PRIORITY_QUEUEING_PACKAGE] Bonus Settings: LV1=${15}%, LV2=${7}%, LV3=${3}%`);
                commonLogger(`[BUY_PRIORITY_QUEUEING_PACKAGE] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(aPackage.price)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }

                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[BUY_PRIORITY_QUEUEING_PACKAGE] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);

                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'PriorityQueueingPackageBonuses',
                        type: `下级购买优先排列方案奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                    });

                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus,
                        package_history_id: pkgHistoryItem.id
                    });
                }
                if (bonuses.length > 0) {
                    await PriorityQueueingPackageBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '申请成功', {});

            } catch (error) {
                console.log(error);
                await t.rollback();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '申请失败', {}); 
            }
        } catch (error) {
            errLogger(`[BUY_PRIORITY_QUEUEING_PACKAGE][${req.user_id}]: ${error.stack}`);
            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    PRIORITY_QUEUEING_PACKAGE_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            const { rows, count } = await PriorityQueueingPackageHistory.findAndCountAll({
                include: {
                    model: PriorityQueueingPackage,
                    as: 'package',
                    attributes: ['id', 'product_name']
                },
                where: { 
                    user_id: userId,
                },
                attributes: ['id', 'price', 'queue_amount', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[PRIORITY_QUEUEING_PACKAGE_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    PRIORITY_QUEUEING_PACKAGE_BONUS_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await PriorityQueueingPackageBonuses.findAndCountAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['id', 'name', 'phone_number']
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[PRIORITY_QUEUEING_PACKAGE_BONUS_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    SHARING_PLAN_PACKAGE = async (req, res) => {
        try {
            let packages = await this.redisHelper.getValue('sharing_plan_packages');
            if (packages) {
                packages = JSON.parse(packages);
            } else {
                packages = await SharingPlanPackage.findAll({
                    where: {
                        status: {
                            [Op.ne]: 2
                        }
                    },
                    useMaster: true
                });
                await this.redisHelper.setValue('sharing_plan_packages', JSON.stringify(packages));
            }

            let package_description = await this.redisHelper.getValue('sharing_plan_package_description');
            if (!package_description) {
                const conf = await Config.findOne({ where: { type: 'sharing_plan_package_description' } });
                package_description = conf ? conf.val : '';
                await this.redisHelper.setValue('sharing_plan_package_description', package_description);
            }
            let package_period = await this.redisHelper.getValue('sharing_plan_package_period');
            if (!package_period) {
                const conf = await Config.findOne({ where: { type: 'sharing_plan_package_period' } });
                package_period = conf ? conf.val : '';
                await this.redisHelper.setValue('sharing_plan_package_period', package_period);
            }
            let release_qty = await this.redisHelper.getValue('sharing_plan_package_daily_release_qty');
            if (!release_qty) {
                const conf = await Config.findOne({ where: { type: 'sharing_plan_package_daily_release_qty' } });
                release_qty = conf ? conf.val : '';
                await this.redisHelper.setValue('sharing_plan_package_daily_release_qty', release_qty);
            }

            const data = {
                package_description: package_description,
                package_period: package_period,
                release_qty: release_qty,
                packages: packages
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[SHARING_PLAN_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    BUY_SHARING_PLAN_PACKAGE = async (req, res) => {

        const lockKey = `lock:buy-sharing-plan-package:${req.ip}`;
        let redisLocked = false;
        const PROCESSING_KEY = `sharing_plan_package_processing_${req.user_id}`
        try {
            let buyOnOff = await this.redisHelper.getValue('buy_product_on_off');
            if (!buyOnOff) {
                const conf = await Config.findOne({ where: { type: 'buy_product_on_off' }, attributes: ['val'] });
                buyOnOff = conf ? Number(conf.val) : 0;
            }
            if (Number(buyOnOff) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂不可用', {});
            }
            
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 120); // 2 minutes

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            let openPeriod = await this.redisHelper.getValue('sharing_plan_package_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'sharing_plan_package_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('sharing_plan_package_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `上合共享计划购买时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }                 
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `上合共享计划购买时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }
            
            const gPackage = await SharingPlanPackage.findByPk(req.params.id, { useMaster: true });
            if (!gPackage) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '礼包不存在', {});
            }

            if (gPackage.status === 2) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '礼包已下架', {});
            }

            if (gPackage.status === 3) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '礼包已售罄', {});
            }

            if (gPackage.purchase_limit === 'DAILY' && gPackage.quantity_limit > 0) {
                const historyCount = await SharingPlanPackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        createdAt: {
                            [Op.between]: [moment().startOf('day').toDate(), moment().endOf('day').toDate()]
                        },
                        price: { [Op.gt]: 0 },
                    },
                    useMaster: true
                });
                if (historyCount >= gPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '今日已购买过该方案', {});
                }
            }

            if (gPackage.purchase_limit === 'TOTAL' && gPackage.quantity_limit > 0) {
                const historyCount = await SharingPlanPackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        package_id: gPackage.id,
                        price: { [Op.gt]: 0 },
                    },
                    useMaster: true
                });
                console.log(historyCount, gPackage.quantity_limit);
                if (historyCount >= gPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已经购买了该方案', {});
                }
            }

            const userId = req.user_id;
            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'have_reward_6', 'payment_password', 'initial_buy_product_date', 'total_gold_count_in_letter', 'total_gold_count_in_coupon', 'total_gold_count', 'total_assets', 'daily_product_earn'],
                useMaster: true
            });
            if (!user.kyc) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            let reserveAmount = Number(gPackage.price);
            let balanceAmount = 0;
            if (Number(user.reserve_fund) < Number(gPackage.price)) {
                // balanceAmount = Number(gPackage.price) - Number(user.reserve_fund);
                // reserveAmount = Number(user.reserve_fund);
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }
            // if (balanceAmount > 0 && Number(user.balance) < balanceAmount) {
            //     await this.redisHelper.deleteKey(PROCESSING_KEY);
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '合并支付-余额不足!', {});
            // }

            const t = await db.transaction();
            try {
                if (reserveAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 1,
                        model: 'SharingPlanPackageHistory',
                        type: `购买上合共享方案`,
                        amount: reserveAmount,
                        before_amount: Number(user.reserve_fund),
                        after_amount: Number(user.reserve_fund) - reserveAmount,
                        flow_status: 'OUT',
                        description: `${gPackage.product_name}${balanceAmount > 0 ? ' - 合并支付' : ''}`,
                    }, { transaction: t });
                }

                if (balanceAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 2,
                        model: 'SharingPlanPackageHistory',
                        type: `购买上合共享方案`,
                        amount: balanceAmount,
                        before_amount: Number(user.balance),
                        after_amount: Number(user.balance) - balanceAmount,
                        flow_status: 'OUT',
                        description: `${gPackage.product_name} - 合并支付`,
                    }, { transaction: t });
                }

                const userUpdates = {
                    reserve_fund: Number(user.reserve_fund) - reserveAmount,
                    balance: Number(user.balance) - balanceAmount
                };
                if (!user.initial_buy_product_date) {
                    userUpdates.initial_buy_product_date = new Date();
                }
                await User.update(userUpdates, { where: { id: userId }, transaction: t });

                const pkgHistory = [];
                if (gPackage.buy_one_get_quantity > 0) {
                    const randomNumber = this.commonHelper.randomNumber(6);

                    for (let index = 0; index <= gPackage.buy_one_get_quantity; index++) {
                        const obj = {
                            relation: user.relation,
                            user_id: user.id,
                            price: index === 0 ? gPackage.price : 0,
                            package_id: gPackage.id,
                            period: gPackage.period,
                            daily_earn: gPackage.daily_earn,
                            share_amount: gPackage.share_amount,
                            return_date: moment().add(gPackage.period, 'days').toDate(),
                            description: `Group[${userId}-${randomNumber}]: ${index + 1}`
                        }

                        const pkgHistoryItem = await SharingPlanPackageHistory.create(obj, { transaction: t });
                        pkgHistory.push(pkgHistoryItem);
                    }
                } else {
                    const obj = {
                        relation: user.relation,
                        user_id: user.id,
                        price: gPackage.price,
                        package_id: gPackage.id,
                        period: gPackage.period,
                        daily_earn: gPackage.daily_earn,
                        share_amount: gPackage.share_amount,
                        return_date: moment().add(gPackage.period, 'days').toDate(),
                    }

                    const pkgHistoryItem = await SharingPlanPackageHistory.create(obj, { transaction: t });
                    pkgHistory.push(pkgHistoryItem);
                }

                await gPackage.increment({ total_quantity: -1 }, { transaction: t });
                if (gPackage.total_quantity - 1 <= 0) {
                    await gPackage.update({ status: 3, total_quantity: 0 }, { transaction: t }); // sold out
                }

                const bonusArr = [15, 7, 3];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3);
                commonLogger(`[BUY_SHARING_PLAN_PACKAGE] Bonus Settings: LV1=${15}%, LV2=${7}%, LV3=${3}%`);
                commonLogger(`[BUY_SHARING_PLAN_PACKAGE] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(gPackage.price)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }

                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[BUY_SHARING_PLAN_PACKAGE] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);

                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'SharingPlanPackageBonuses',
                        type: `下级购买上合共享方案奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                        description: `${gPackage.product_name}`
                    });

                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus,
                        package_history_id: pkgHistory[0].id
                    });
                }
                if (bonuses.length > 0) {
                    await SharingPlanPackageBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '购买成功', {});

            } catch (error) {
                console.log(error);
                await t.rollback();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '购买上合共享方案失败', {}); 
            }
        } catch (error) {
            errLogger(`[BUY_SHARING_PLAN_PACKAGE][${req.user_id}]: ${error.stack}`);
            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    SHARING_PLAN_PACKAGE_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            const { rows, count } = await SharingPlanPackageHistory.findAndCountAll({
                include: {
                    model: SharingPlanPackage,
                    as: 'package',
                    attributes: ['id', 'product_name']
                },
                where: { 
                    user_id: userId,
                },
                attributes: ['id', 'price', 'description', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[SHARING_PLAN_PACKAGE_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    SHARING_PLAN_PACKAGE_EARN_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await SharingPlanPackageEarn.findAndCountAll({
                include: [
                    {
                        model: SharingPlanPackageHistory,
                        as: 'package_history',
                        attributes: ['id', 'price'],
                    },
                    {
                        model: SharingPlanPackage,
                        as: 'package',
                        attributes: ['id', 'product_name']
                    }
                ],
                where: { user_id: userId },
                attributes: ['id', 'amount', 'description', 'createdAt'],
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[SHARING_PLAN_PACKAGE_EARN_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    SHARING_PLAN_PACKAGE_BONUS_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await SharingPlanPackageBonuses.findAndCountAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['id', 'name', 'phone_number']
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[SHARING_PLAN_PACKAGE_BONUS_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    NEW_CHAPTER_PACKAGE = async (req, res) => {
        try {
            let packages = await this.redisHelper.getValue('new_chapter_packages');
            if (packages) {
                packages = JSON.parse(packages);
            } else {
                packages = await NewChapterPackage.findAll({
                    where: {
                        status: {
                            [Op.ne]: 2
                        }
                    },
                    useMaster: true
                });
                await this.redisHelper.setValue('new_chapter_packages', JSON.stringify(packages));
            }

            let package_description = await this.redisHelper.getValue('new_chapter_package_description');
            if (!package_description) {
                const conf = await Config.findOne({ where: { type: 'new_chapter_package_description' } });
                package_description = conf ? conf.val : '';
                await this.redisHelper.setValue('new_chapter_package_description', package_description);
            }
            let package_period = await this.redisHelper.getValue('new_chapter_package_period');
            if (!package_period) {
                const conf = await Config.findOne({ where: { type: 'new_chapter_package_period' } });
                package_period = conf ? conf.val : '';
                await this.redisHelper.setValue('new_chapter_package_period', package_period);
            }
            let release_qty = await this.redisHelper.getValue('new_chapter_package_daily_release_qty');
            if (!release_qty) {
                const conf = await Config.findOne({ where: { type: 'new_chapter_package_daily_release_qty' } });
                release_qty = conf ? conf.val : '';
                await this.redisHelper.setValue('new_chapter_package_daily_release_qty', release_qty);
            }

            const data = {
                package_description: package_description,
                package_period: package_period,
                release_qty: release_qty,
                packages: packages
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[NEW_CHAPTER_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    BUY_NEW_CHAPTER_PACKAGE = async (req, res) => {

        const lockKey = `lock:buy-new-chapter-package:${req.ip}`;
        let redisLocked = false;
        const PROCESSING_KEY = `new_chapter_package_processing_${req.user_id}`
        try {
            let buyOnOff = await this.redisHelper.getValue('buy_product_on_off');
            if (!buyOnOff) {
                const conf = await Config.findOne({ where: { type: 'buy_product_on_off' }, attributes: ['val'] });
                buyOnOff = conf ? Number(conf.val) : 0;
            }
            if (Number(buyOnOff) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂不可用', {});
            }
            
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 120); // 2 minutes

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            let openPeriod = await this.redisHelper.getValue('new_chapter_package_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'new_chapter_package_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('new_chapter_package_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `上合组织发展新篇章购买时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }                 
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `上合组织发展新篇章购买时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }
            
            const gPackage = await NewChapterPackage.findByPk(req.params.id, { useMaster: true });
            if (!gPackage) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '方案不存在', {});
            }

            if (gPackage.status === 2) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '方案已下架', {});
            }

            if (gPackage.status === 3) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '方案已售罄', {});
            }

            if (gPackage.purchase_limit === 'DAILY' && gPackage.quantity_limit > 0) {
                const historyCount = await NewChapterPackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        createdAt: {
                            [Op.between]: [moment().startOf('day').toDate(), moment().endOf('day').toDate()]
                        },
                        price: { [Op.gt]: 0 },
                    },
                    useMaster: true
                });
                if (historyCount >= gPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '今日已购买过该方案', {});
                }
            }

            if (gPackage.purchase_limit === 'TOTAL' && gPackage.quantity_limit > 0) {
                const historyCount = await NewChapterPackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        package_id: gPackage.id,
                        price: { [Op.gt]: 0 },
                    },
                    useMaster: true
                });
                console.log(historyCount, gPackage.quantity_limit);
                if (historyCount >= gPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已经购买了该方案', {});
                }
            }

            const userId = req.user_id;
            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'have_reward_6', 'payment_password', 'initial_buy_product_date', 'total_gold_count_in_letter', 'total_gold_count_in_coupon', 'total_gold_count', 'total_assets', 'daily_product_earn'],
                useMaster: true
            });
            if (!user.kyc) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            let reserveAmount = Number(gPackage.price);
            let balanceAmount = 0;
            if (Number(user.reserve_fund) < Number(gPackage.price)) {
                // balanceAmount = Number(gPackage.price) - Number(user.reserve_fund);
                // reserveAmount = Number(user.reserve_fund);
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }
            // if (balanceAmount > 0 && Number(user.balance) < balanceAmount) {
            //     await this.redisHelper.deleteKey(PROCESSING_KEY);
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '合并支付-余额不足!', {});
            // }

            const t = await db.transaction();
            try {
                if (reserveAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 1,
                        model: 'NewChapterPackageHistory',
                        type: `购买上合组织发展新篇章`,
                        amount: reserveAmount,
                        before_amount: Number(user.reserve_fund),
                        after_amount: Number(user.reserve_fund) - reserveAmount,
                        flow_status: 'OUT',
                        description: `${gPackage.product_name}${balanceAmount > 0 ? ' - 合并支付' : ''}`,
                    }, { transaction: t });
                }

                if (balanceAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 2,
                        model: 'NewChapterPackageHistory',
                        type: `购买上合组织发展新篇章`,
                        amount: balanceAmount,
                        before_amount: Number(user.balance),
                        after_amount: Number(user.balance) - balanceAmount,
                        flow_status: 'OUT',
                        description: `${gPackage.product_name} - 合并支付`,
                    }, { transaction: t });
                }

                const userUpdates = {
                    reserve_fund: Number(user.reserve_fund) - reserveAmount,
                    balance: Number(user.balance) - balanceAmount
                };
                if (!user.initial_buy_product_date) {
                    userUpdates.initial_buy_product_date = new Date();
                }
                await User.update(userUpdates, { where: { id: userId }, transaction: t });

                const pkgHistory = [];
                if (gPackage.buy_one_get_quantity > 0) {
                    const randomNumber = this.commonHelper.randomNumber(6);

                    for (let index = 0; index <= gPackage.buy_one_get_quantity; index++) {
                        const obj = {
                            relation: user.relation,
                            user_id: user.id,
                            price: index === 0 ? gPackage.price : 0,
                            package_id: gPackage.id,
                            period: gPackage.period,
                            share_dev_fund: gPackage.share_dev_fund,
                            share_amount: gPackage.share_amount,
                            return_date: moment().add(gPackage.period, 'days').toDate(),
                            description: `Group[${userId}-${randomNumber}]: ${index + 1}`
                        }

                        const pkgHistoryItem = await NewChapterPackageHistory.create(obj, { transaction: t });
                        pkgHistory.push(pkgHistoryItem);
                    }
                } else {
                    const obj = {
                        relation: user.relation,
                        user_id: user.id,
                        price: gPackage.price,
                        package_id: gPackage.id,
                        period: gPackage.period,
                        share_dev_fund: gPackage.share_dev_fund,
                        share_amount: gPackage.share_amount,
                        return_date: moment().add(gPackage.period, 'days').toDate(),
                    }

                    const pkgHistoryItem = await NewChapterPackageHistory.create(obj, { transaction: t });
                    pkgHistory.push(pkgHistoryItem);
                }

                await gPackage.increment({ total_quantity: -1 }, { transaction: t });
                if (gPackage.total_quantity - 1 <= 0) {
                    await gPackage.update({ status: 3, total_quantity: 0 }, { transaction: t }); // sold out
                }

                const bonusArr = [15, 7, 3];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3);
                commonLogger(`[BUY_NEW_CHAPTER_PACKAGE] Bonus Settings: LV1=${15}%, LV2=${7}%, LV3=${3}%`);
                commonLogger(`[BUY_NEW_CHAPTER_PACKAGE] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(gPackage.price)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }

                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[BUY_NEW_CHAPTER_PACKAGE] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);

                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'NewChapterPackageBonuses',
                        type: `下级购买上合组织发展新篇章奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                        description: `${gPackage.product_name}`
                    });

                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus,
                        package_history_id: pkgHistory[0].id
                    });
                }
                if (bonuses.length > 0) {
                    await NewChapterPackageBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '购买成功', {});

            } catch (error) {
                console.log(error);
                await t.rollback();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '购买上合组织发展新篇章失败', {}); 
            }
        } catch (error) {
            errLogger(`[BUY_NEW_CHAPTER_PACKAGE][${req.user_id}]: ${error.stack}`);
            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    NEW_CHAPTER_PACKAGE_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            const { rows, count } = await NewChapterPackageHistory.findAndCountAll({
                include: {
                    model: NewChapterPackage,
                    as: 'package',
                    attributes: ['id', 'product_name']
                },
                where: { 
                    user_id: userId,
                },
                attributes: ['id', 'price', 'description', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[NEW_CHAPTER_PACKAGE_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    NEW_CHAPTER_PACKAGE_EARN_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await NewChapterPackageEarn.findAndCountAll({
                include: [
                    {
                        model: NewChapterPackageHistory,
                        as: 'package_history',
                        attributes: ['id', 'price'],
                    },
                    {
                        model: NewChapterPackage,
                        as: 'package',
                        attributes: ['id', 'product_name']
                    }
                ],
                where: { user_id: userId },
                attributes: ['id', 'type', 'amount', 'description', 'createdAt'],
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[NEW_CHAPTER_PACKAGE_EARN_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    NEW_CHAPTER_PACKAGE_BONUS_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await NewChapterPackageBonuses.findAndCountAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['id', 'name', 'phone_number']
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[NEW_CHAPTER_PACKAGE_BONUS_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    SHARED_HOME_PACKAGE = async (req, res) => {
        try {
            let packages = await this.redisHelper.getValue('shared_home_packages');
            if (packages) {
                packages = JSON.parse(packages);
            } else {
                packages = await SharedHomePackage.findAll({
                    where: {
                        status: {
                            [Op.ne]: 2
                        }
                    },
                    useMaster: true
                });
                await this.redisHelper.setValue('shared_home_packages', JSON.stringify(packages));
            }

            let package_description = await this.redisHelper.getValue('shared_home_package_description');
            if (!package_description) {
                const conf = await Config.findOne({ where: { type: 'shared_home_package_description' } });
                package_description = conf ? conf.val : '';
                await this.redisHelper.setValue('shared_home_package_description', package_description);
            }
            let package_period = await this.redisHelper.getValue('shared_home_package_period');
            if (!package_period) {
                const conf = await Config.findOne({ where: { type: 'shared_home_package_period' } });
                package_period = conf ? conf.val : '';
                await this.redisHelper.setValue('shared_home_package_period', package_period);
            }
            let release_qty = await this.redisHelper.getValue('shared_home_package_daily_release_qty');
            if (!release_qty) {
                const conf = await Config.findOne({ where: { type: 'shared_home_package_daily_release_qty' } });
                release_qty = conf ? conf.val : '';
                await this.redisHelper.setValue('shared_home_package_daily_release_qty', release_qty);
            }

            const data = {
                package_description: package_description,
                package_period: package_period,
                release_qty: release_qty,
                packages: packages
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[SHARED_HOME_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    BUY_SHARED_HOME_PACKAGE = async (req, res) => {

        const lockKey = `lock:buy-shared-home-package:${req.ip}`;
        let redisLocked = false;
        const PROCESSING_KEY = `shared_home_package_processing_${req.user_id}`
        try {
            let buyOnOff = await this.redisHelper.getValue('buy_product_on_off');
            if (!buyOnOff) {
                const conf = await Config.findOne({ where: { type: 'buy_product_on_off' }, attributes: ['val'] });
                buyOnOff = conf ? Number(conf.val) : 0;
            }
            if (Number(buyOnOff) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂不可用', {});
            }
            
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 120); // 2 minutes

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            let openPeriod = await this.redisHelper.getValue('shared_home_package_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'shared_home_package_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('shared_home_package_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `共建共同家园计划购买时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }                 
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `共建共同家园计划购买时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }
            
            const gPackage = await SharedHomePackage.findByPk(req.params.id, { useMaster: true });
            if (!gPackage) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '方案不存在', {});
            }

            if (gPackage.status === 2) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '方案已下架', {});
            }

            if (gPackage.status === 3) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '方案已售罄', {});
            }

            if (gPackage.purchase_limit === 'DAILY' && gPackage.quantity_limit > 0) {
                const historyCount = await SharedHomePackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        createdAt: {
                            [Op.between]: [moment().startOf('day').toDate(), moment().endOf('day').toDate()]
                        },
                        price: { [Op.gt]: 0 },
                    },
                    useMaster: true
                });
                if (historyCount >= gPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '今日已购买过该方案', {});
                }
            }

            if (gPackage.purchase_limit === 'TOTAL' && gPackage.quantity_limit > 0) {
                const historyCount = await SharedHomePackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        package_id: gPackage.id,
                        price: { [Op.gt]: 0 },
                    },
                    useMaster: true
                });
                console.log(historyCount, gPackage.quantity_limit);
                if (historyCount >= gPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已经购买了该方案', {});
                }
            }

            const userId = req.user_id;
            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'have_reward_6', 'payment_password', 'initial_buy_product_date', 'total_assets', 'daily_product_earn'],
                useMaster: true
            });
            if (!user.kyc) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            let reserveAmount = Number(gPackage.price);
            let balanceAmount = 0;
            if (Number(user.reserve_fund) < Number(gPackage.price)) {
                // balanceAmount = Number(gPackage.price) - Number(user.reserve_fund);
                // reserveAmount = Number(user.reserve_fund);
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }
            // if (balanceAmount > 0 && Number(user.balance) < balanceAmount) {
            //     await this.redisHelper.deleteKey(PROCESSING_KEY);
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '合并支付-余额不足!', {});
            // }

            const t = await db.transaction();
            try {
                if (reserveAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 1,
                        model: 'SharedHomePackageHistory',
                        type: `购买共建共同家园计划`,
                        amount: reserveAmount,
                        before_amount: Number(user.reserve_fund),
                        after_amount: Number(user.reserve_fund) - reserveAmount,
                        flow_status: 'OUT',
                        description: `${gPackage.product_name}${balanceAmount > 0 ? ' - 合并支付' : ''}`,
                    }, { transaction: t });
                }

                if (balanceAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 2,
                        model: 'SharedHomePackageHistory',
                        type: `购买共建共同家园计划`,
                        amount: balanceAmount,
                        before_amount: Number(user.balance),
                        after_amount: Number(user.balance) - balanceAmount,
                        flow_status: 'OUT',
                        description: `${gPackage.product_name} - 合并支付`,
                    }, { transaction: t });
                }

                const userUpdates = {
                    reserve_fund: Number(user.reserve_fund) - reserveAmount,
                    balance: Number(user.balance) - balanceAmount
                };
                if (!user.initial_buy_product_date) {
                    userUpdates.initial_buy_product_date = new Date();
                }
                await User.update(userUpdates, { where: { id: userId }, transaction: t });

                const pkgHistory = [];
                if (gPackage.buy_one_get_quantity > 0) {
                    const randomNumber = this.commonHelper.randomNumber(6);

                    for (let index = 0; index <= gPackage.buy_one_get_quantity; index++) {
                        const obj = {
                            relation: user.relation,
                            user_id: user.id,
                            price: index === 0 ? gPackage.price : 0,
                            package_id: gPackage.id,
                            total_month: gPackage.total_month,
                            earn_count_per_month: gPackage.earn_count_per_month,
                            earn_amount_per_count: gPackage.earn_amount_per_count,
                            share_amount: gPackage.share_amount,
                            release_earn_count_at: gPackage.release_earn_count_at,
                            month: 1,
                            start_release_at: moment().add(6, 'days').toDate(),
                            description: `Group[${userId}-${randomNumber}]: ${index + 1}`
                        }

                        const pkgHistoryItem = await SharedHomePackageHistory.create(obj, { transaction: t });
                        pkgHistory.push(pkgHistoryItem);
                    }
                } else {
                    const obj = {
                        relation: user.relation,
                        user_id: user.id,
                        price: gPackage.price,
                        package_id: gPackage.id,
                        total_month: gPackage.total_month,
                        earn_count_per_month: gPackage.earn_count_per_month,
                        earn_amount_per_count: gPackage.earn_amount_per_count,
                        share_amount: gPackage.share_amount,
                        month: 1,
                        start_release_at: moment().add(6, 'days').toDate(),
                        release_earn_count_at: gPackage.release_earn_count_at,
                    }

                    const pkgHistoryItem = await SharedHomePackageHistory.create(obj, { transaction: t });
                    pkgHistory.push(pkgHistoryItem);
                }

                await gPackage.increment({ total_quantity: -1 }, { transaction: t });
                if (gPackage.total_quantity - 1 <= 0) {
                    await gPackage.update({ status: 3, total_quantity: 0 }, { transaction: t }); // sold out
                }

                const bonusArr = [15, 7, 3];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3);
                commonLogger(`[BUY_SHARED_HOME_PACKAGE] Bonus Settings: LV1=${15}%, LV2=${7}%, LV3=${3}%`);
                commonLogger(`[BUY_SHARED_HOME_PACKAGE] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(gPackage.price)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }

                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[BUY_SHARED_HOME_PACKAGE] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);

                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'SharedHomePackageBonuses',
                        type: `下级购买共建共同家园计划奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                        description: `${gPackage.product_name}`
                    });

                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus,
                        package_history_id: pkgHistory[0].id
                    });
                }
                if (bonuses.length > 0) {
                    await SharedHomePackageBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '购买成功', {});

            } catch (error) {
                console.log(error);
                await t.rollback();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '购买共建共同家园计划失败', {}); 
            }
        } catch (error) {
            errLogger(`[BUY_SHARED_HOME_PACKAGE][${req.user_id}]: ${error.stack}`);
            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    SHARED_HOME_PACKAGE_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const isFree = parseInt(req.query.isFree || 0);

            const where = { user_id: userId };
            if (isFree) {
                where.price = 0;
            }
            const { rows, count } = await SharedHomePackageHistory.findAndCountAll({
                include: {
                    model: SharedHomePackage,
                    as: 'package',
                    attributes: ['id', 'product_name']
                },
                where: where,
                attributes: ['id', 'price', 'description', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[SHARED_HOME_PACKAGE_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    SHARED_HOME_PACKAGE_EARN_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;
            const packageId = req.params.id;

            const { rows, count } = await SharedHomePackageEarn.findAndCountAll({
                include: [
                    {
                        model: SharedHomePackageHistory,
                        as: 'package_history',
                        attributes: ['id', 'price']
                    }
                ],
                where: { user_id: userId, package_id: packageId, type: 0 },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
            });
            const sum = await SharedHomePackageEarn.sum('amount', {
                where: { user_id: userId, package_id: packageId, type: 0 }
            });

            const data = {
                earns: rows,
                sum: Number(sum || 0),
                meta: {
                    page: page,
                    perPage: perPage,
                    totalPage: count > 0 ? Math.ceil(count / perPage) : count,
                    total: count
                }
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[SHARED_HOME_PACKAGE_EARN_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    SHARED_HOME_PACKAGE_BONUS_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await SharedHomePackageBonuses.findAndCountAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['id', 'name', 'phone_number']
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[SHARED_HOME_PACKAGE_BONUS_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    CONNECTIVITY_THEME_PACKAGE = async (req, res) => {
        try {
            let packages = await this.redisHelper.getValue('connectivity_theme_packages');
            if (packages) {
                packages = JSON.parse(packages);
            } else {
                packages = await ConnectivityThemePackage.findAll({
                    where: {
                        status: {
                            [Op.ne]: 2
                        }
                    },
                    useMaster: true
                });
                await this.redisHelper.setValue('connectivity_theme_packages', JSON.stringify(packages));
            }

            let package_description = await this.redisHelper.getValue('connectivity_theme_package_description');
            if (!package_description) {
                const conf = await Config.findOne({ where: { type: 'connectivity_theme_package_description' } });
                package_description = conf ? conf.val : '';
                await this.redisHelper.setValue('connectivity_theme_package_description', package_description);
            }
            let package_period = await this.redisHelper.getValue('connectivity_theme_package_period');
            if (!package_period) {
                const conf = await Config.findOne({ where: { type: 'connectivity_theme_package_period' } });
                package_period = conf ? conf.val : '';
                await this.redisHelper.setValue('connectivity_theme_package_period', package_period);
            }
            let release_qty = await this.redisHelper.getValue('connectivity_theme_package_daily_release_qty');
            if (!release_qty) {
                const conf = await Config.findOne({ where: { type: 'connectivity_theme_package_daily_release_qty' } });
                release_qty = conf ? conf.val : '';
                await this.redisHelper.setValue('connectivity_theme_package_daily_release_qty', release_qty);
            }

            const data = {
                package_description: package_description,
                package_period: package_period,
                release_qty: release_qty,
                packages: packages
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[CONNECTIVITY_THEME_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    BUY_CONNECTIVITY_THEME_PACKAGE = async (req, res) => {

        const lockKey = `lock:buy-connectivity-theme-package:${req.ip}`;
        let redisLocked = false;
        const PROCESSING_KEY = `connectivity_theme_package_processing_${req.user_id}`
        try {
            let buyOnOff = await this.redisHelper.getValue('buy_product_on_off');
            if (!buyOnOff) {
                const conf = await Config.findOne({ where: { type: 'buy_product_on_off' }, attributes: ['val'] });
                buyOnOff = conf ? Number(conf.val) : 0;
            }
            if (Number(buyOnOff) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂不可用', {});
            }
            
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 120); // 2 minutes

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            let openPeriod = await this.redisHelper.getValue('connectivity_theme_package_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'connectivity_theme_package_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('connectivity_theme_package_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `上合互联互通计划购买时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }                 
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `上合互联互通计划购买时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }
            
            const gPackage = await ConnectivityThemePackage.findByPk(req.params.id, { useMaster: true });
            if (!gPackage) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '方案不存在', {});
            }

            if (gPackage.status === 2) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '方案已下架', {});
            }

            if (gPackage.status === 3) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '方案已售罄', {});
            }

            if (gPackage.purchase_limit === 'DAILY' && gPackage.quantity_limit > 0) {
                const historyCount = await ConnectivityThemePackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        createdAt: {
                            [Op.between]: [moment().startOf('day').toDate(), moment().endOf('day').toDate()]
                        },
                        price: { [Op.gt]: 0 },
                    },
                    useMaster: true
                });
                if (historyCount >= gPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '今日已购买过该方案', {});
                }
            }

            if (gPackage.purchase_limit === 'TOTAL' && gPackage.quantity_limit > 0) {
                const historyCount = await ConnectivityThemePackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        package_id: gPackage.id,
                        price: { [Op.gt]: 0 },
                    },
                    useMaster: true
                });
                console.log(historyCount, gPackage.quantity_limit);
                if (historyCount >= gPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已经购买了该方案', {});
                }
            }

            const userId = req.user_id;
            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'payment_password', 'initial_buy_product_date', 'total_assets', 'daily_product_earn'],
                useMaster: true
            });
            if (!user.kyc) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            let reserveAmount = Number(gPackage.price);
            let balanceAmount = 0;
            if (Number(user.reserve_fund) < Number(gPackage.price)) {
                // balanceAmount = Number(gPackage.price) - Number(user.reserve_fund);
                // reserveAmount = Number(user.reserve_fund);
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }
            // if (balanceAmount > 0 && Number(user.balance) < balanceAmount) {
            //     await this.redisHelper.deleteKey(PROCESSING_KEY);
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '合并支付-余额不足!', {});
            // }

            let giftConfig1 = await this.redisHelper.getValue('connectivity_theme_package_gift_1');
            if (!giftConfig1) {
                giftConfig1 = await Config.findOne({ where: { type: 'connectivity_theme_package_gift_1' } });
                if (!giftConfig1) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '未配置上合互联互通计划获赠规则', {});
                }
                giftConfig1 = giftConfig1.val;
                await this.redisHelper.setValue('connectivity_theme_package_gift_1', giftConfig1);
            }

            let giftConfig2 = await this.redisHelper.getValue('connectivity_theme_package_gift_2');
            if (!giftConfig2) {
                giftConfig2 = await Config.findOne({ where: { type: 'connectivity_theme_package_gift_2' } });
                if (!giftConfig2) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '未配置上合互联互通计划获赠规则', {});
                }
                giftConfig2 = giftConfig2.val;
                await this.redisHelper.setValue('connectivity_theme_package_gift_2', giftConfig2);
            }

            const t = await db.transaction();
            try {
                if (reserveAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 1,
                        model: 'ConnectivityThemePackageHistory',
                        type: `购买上合互联互通计划`,
                        amount: reserveAmount,
                        before_amount: Number(user.reserve_fund),
                        after_amount: Number(user.reserve_fund) - reserveAmount,
                        flow_status: 'OUT',
                        description: `${gPackage.product_name}${balanceAmount > 0 ? ' - 合并支付' : ''}`,
                    }, { transaction: t });
                }

                if (balanceAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 2,
                        model: 'ConnectivityThemePackageHistory',
                        type: `购买上合互联互通计划`,
                        amount: balanceAmount,
                        before_amount: Number(user.balance),
                        after_amount: Number(user.balance) - balanceAmount,
                        flow_status: 'OUT',
                        description: `${gPackage.product_name} - 合并支付`,
                    }, { transaction: t });
                }

                const userUpdates = {
                    reserve_fund: Number(user.reserve_fund) - reserveAmount,
                    balance: Number(user.balance) - balanceAmount
                };
                if (!user.initial_buy_product_date) {
                    userUpdates.initial_buy_product_date = new Date();
                }
                // await User.update(userUpdates, { where: { id: userId }, transaction: t });

                // 购买即发放优质投资金
                const immediateGiveEarn = [];

                const pkgHistory = [];
                if (gPackage.buy_one_get_quantity > 0) {
                    const randomNumber = this.commonHelper.randomNumber(6);

                    for (let index = 0; index <= gPackage.buy_one_get_quantity; index++) {
                        const obj = {
                            relation: user.relation,
                            user_id: user.id,
                            price: index === 0 ? gPackage.price : 0,
                            period: gPackage.period,
                            connectivity_amount: gPackage.connectivity_amount,
                            request_investment_period: gPackage.request_investment_period,
                            investment_amount: gPackage.investment_amount,
                            returned_investment_amount_date: gPackage.request_investment_period > 0 ? moment().add(gPackage.request_investment_period + 1, 'days').toDate() : null,
                            package_id: gPackage.id,
                            description: `Group[${userId}-${randomNumber}]: ${index + 1}`,
                            remark: 'BUY_ONE_GET'
                        }

                        const pkgHistoryItem = await ConnectivityThemePackageHistory.create(obj, { transaction: t });
                        pkgHistory.push(pkgHistoryItem);
                        immediateGiveEarn.push({
                            package_id: pkgHistoryItem.package_id,
                            package_history_id: pkgHistoryItem.id,
                            package_name: gPackage.product_name,
                            amount: pkgHistoryItem.connectivity_amount,
                        });
                    }
                } else {
                    const obj = {
                        relation: user.relation,
                        user_id: user.id,
                        price: gPackage.price,
                        period: gPackage.period,
                        connectivity_amount: gPackage.connectivity_amount,
                        request_investment_period: gPackage.request_investment_period,
                        investment_amount: gPackage.investment_amount,
                        returned_investment_amount_date: gPackage.request_investment_period > 0 ? moment().add(gPackage.request_investment_period + 1, 'days').toDate() : null,
                        package_id: gPackage.id,
                    }

                    const pkgHistoryItem = await ConnectivityThemePackageHistory.create(obj, { transaction: t });
                    pkgHistory.push(pkgHistoryItem);

                    immediateGiveEarn.push({
                        package_id: pkgHistoryItem.package_id,
                        package_history_id: pkgHistoryItem.id,
                        package_name: gPackage.product_name,
                        amount: pkgHistoryItem.connectivity_amount,
                    });
                }

                await gPackage.increment({ total_quantity: -1 }, { transaction: t });
                if (gPackage.total_quantity - 1 <= 0) {
                    await gPackage.update({ status: 3, total_quantity: 0 }, { transaction: t }); // sold out
                }

                const eligiblePurchase = {
                    [Op.or]: [
                        { price: { [Op.gt]: 0 } },
                        { remark: 'BUY_ONE_GET' }
                    ]
                };
                const grantGift = async (giftId) => {
                    const giftPackage = await ConnectivityThemePackage.findByPk(giftId, { transaction: t });
                    const giftHis = await ConnectivityThemePackageHistory.create({
                        relation: user.relation,
                        user_id: user.id,
                        price: 0,
                        period: giftPackage.period,
                        connectivity_amount: giftPackage.connectivity_amount,
                        request_investment_period: giftPackage.request_investment_period,
                        investment_amount: giftPackage.investment_amount,
                        returned_investment_amount_date: giftPackage.request_investment_period > 0 ? moment().add(giftPackage.request_investment_period + 1, 'days').toDate() : null,
                        package_id: giftPackage.id,
                    }, { transaction: t });
                    immediateGiveEarn.push({
                        package_id: giftHis.package_id,
                        package_history_id: giftHis.id,
                        package_name: giftPackage.product_name,
                        amount: giftHis.connectivity_amount,
                    });
                }

                // Rule1: 完成计划一，计划二，计划三，立即获赠计划五一份。
                const [requiredIds, rewardId] = giftConfig1.split('=');
                const requiredIdsArr = requiredIds.split('-').map(Number);

                if (!requiredIdsArr.every(id => Number.isInteger(id) && id > 0)) {
                    throw new Error('Invalid giftConfig1');
                }

                const giftHistory = await ConnectivityThemePackageHistory.findAll({
                    where: {
                        user_id: user.id,
                        ...eligiblePurchase,
                        package_id: { [Op.in]: requiredIdsArr },
                        is_applied: false
                    },
                    order: [['id', 'ASC']],
                    transaction: t
                });

                const available = new Map();
                for (const history of giftHistory) {
                    const packageId = Number(history.package_id);
                    if (!available.has(packageId)) available.set(packageId, []);
                    available.get(packageId).push(history);
                }

                const requiredCounts = new Map();
                for (const packageId of requiredIdsArr) {
                    requiredCounts.set(
                        packageId,
                        (requiredCounts.get(packageId) || 0) + 1
                    );
                }

                while ([...requiredCounts].every(
                    ([packageId, needed]) => (available.get(packageId)?.length || 0) >= needed
                )) {
                    await grantGift(rewardId);

                    for (const packageId of requiredIdsArr) {
                        const history = available.get(packageId).shift();
                        await history.update({ is_applied: true }, { transaction: t });
                    }
                }
                
                // Rule2: 完成任意3份计划，立即获赠计划四一份。
                const [countRequired, rewardId2] = giftConfig2.split('=');
                const count = Number(countRequired);

                if (!Number.isInteger(count) || count <= 0) {
                    throw new Error('Invalid giftConfig2');
                }

                const histories = await ConnectivityThemePackageHistory.findAll({
                    where: {
                        user_id: user.id,
                        ...eligiblePurchase,
                        is_applied: false,
                        createdAt: { [Op.gte]: '2026-11-25 00:00:00' }
                    },
                    order: [['id', 'ASC']],
                    transaction: t,
                    lock: t.LOCK.UPDATE
                });

                const groups = new Map();

                for (const history of histories) {
                    let key;

                    if (history.remark === 'BUY_ONE_GET') {
                        const match = history.description?.match(/^(Group\[[^\]]+\]): \d+$/);
                        if (!match) {
                            throw new Error(`Invalid BOGO group for history ${history.id}`);
                        }
                        key = match[1];
                    } else {
                        key = `purchase:${history.id}`;
                    }

                    if (!groups.has(key)) {
                        groups.set(key, { paid: null, records: [] });
                    }

                    const group = groups.get(key);
                    group.records.push(history);

                    if (Number(history.price) > 0) {
                        if (group.paid) {
                            throw new Error(`Duplicate paid purchase in group ${key}`);
                        }
                        group.paid = history;
                    }
                }

                // Ignore free records whose paid purchase was already consumed by Rule 1.
                const purchases = [...groups.values()].filter(group => group.paid);

                while (purchases.length >= count) {
                    const set = purchases.splice(0, count);
                    const hasBogo = set.some(group =>
                        group.records.some(history =>
                            Number(history.price) === 0 && history.remark === 'BUY_ONE_GET'
                        )
                    );

                    await grantGift(rewardId2);
                    if (hasBogo) {
                        await grantGift(rewardId2);
                    }

                    for (const group of set) {
                        for (const history of group.records) {
                            await history.update({ is_applied: true }, { transaction: t });
                        }
                    }
                }

                let beforeAmount = Number(userUpdates.balance);
                let afterAmount = beforeAmount;
                if (immediateGiveEarn.length > 0) {
                    for (const pay of immediateGiveEarn) {
                        afterAmount += Number(pay.amount);

                        await ConnectivityThemePackageEarn.create({
                            relation: user.relation,
                            user_id: user.id,
                            package_id: pay.package_id,
                            package_history_id: pay.package_history_id,
                            amount: pay.amount,
                            type: 1, // 互联互通金
                        }, { transaction: t });

                        await CashFlow.create({
                            user_id: user.id,
                            relation: user.relation,
                            wallet_type: 2, // 余额
                            model: 'ConnectivityThemePackageHistory',
                            type: '上合互联互通计划收益',
                            amount: pay.amount,
                            before_amount: beforeAmount,
                            after_amount: afterAmount,
                            flow_status: 'IN',
                            description: `互联互通金: ${pay.package_name}`,
                        }, { transaction: t });

                        beforeAmount = afterAmount;
                        await ConnectivityThemePackageHistory.update(
                            { total_released_count: 1 },
                            { where: { id: pay.package_history_id }, transaction: t }
                        );
                    }
                }

                // 返还申购费
                beforeAmount = afterAmount;
                afterAmount = beforeAmount + Number(gPackage.price);
                await CashFlow.create({
                    user_id: user.id,
                    relation: user.relation,
                    wallet_type: 2, // 余额
                    model: 'ConnectivityThemePackageHistory',
                    type: '上合互联互通计划收益',
                    amount: gPackage.price,
                    before_amount: beforeAmount,
                    after_amount: afterAmount,
                    flow_status: 'IN',
                    description: `返还申购费: ${gPackage.product_name}`,
                }, { transaction: t });

                userUpdates.balance = afterAmount;
                await User.update(userUpdates, { where: { id: userId }, transaction: t });

                const bonusArr = [15, 7, 3];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3);
                commonLogger(`[BUY_CONNECTIVITY_THEME_PACKAGE] Bonus Settings: LV1=${15}%, LV2=${7}%, LV3=${3}%`);
                commonLogger(`[BUY_CONNECTIVITY_THEME_PACKAGE] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(gPackage.price)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }

                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[BUY_CONNECTIVITY_THEME_PACKAGE] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);

                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'ConnectivityThemePackageBonuses',
                        type: `下级购买上合互联互通计划奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                        description: `${gPackage.product_name}`
                    });

                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus,
                        package_history_id: pkgHistory[0].id
                    });
                }
                if (bonuses.length > 0) {
                    await ConnectivityThemePackageBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '购买成功', {});

            } catch (error) {
                console.log(error);
                await t.rollback();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '购买上合互联互通计划失败', {}); 
            }
        } catch (error) {
            errLogger(`[BUY_CONNECTIVITY_THEME_PACKAGE][${req.user_id}]: ${error.stack}`);
            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    CONNECTIVITY_THEME_PACKAGE_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const isFree = parseInt(req.query.isFree || 0);

            const where = { user_id: userId };
            if (isFree) {
                where.price = 0;
            }
            const { rows, count } = await ConnectivityThemePackageHistory.findAndCountAll({
                include: {
                    model: ConnectivityThemePackage,
                    as: 'package',
                    attributes: ['id', 'product_name']
                },
                where: where,
                attributes: ['id', 'price', 'description', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[CONNECTIVITY_THEME_PACKAGE_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    CONNECTIVITY_THEME_PACKAGE_EARN_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await ConnectivityThemePackageEarn.findAndCountAll({
                include: [
                    {
                        model: ConnectivityThemePackageHistory,
                        as: 'package_history',
                        attributes: ['id', 'price']
                    }
                ],
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
            });

            const data = {
                earns: rows,
                meta: {
                    page: page,
                    perPage: perPage,
                    totalPage: count > 0 ? Math.ceil(count / perPage) : count,
                    total: count
                }
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[CONNECTIVITY_THEME_PACKAGE_EARN_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    CONNECTIVITY_THEME_PACKAGE_BONUS_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await ConnectivityThemePackageBonuses.findAndCountAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['id', 'name', 'phone_number']
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[CONNECTIVITY_THEME_PACKAGE_BONUS_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    STRATEGY_CONTRIBUTION_PACKAGE = async (req, res) => {
        try {
            let packages = await this.redisHelper.getValue('strategy_contribution_packages');
            if (packages) {
                packages = JSON.parse(packages);
            } else {
                packages = await StrategyContributionPackage.findAll({
                    where: {
                        status: {
                            [Op.ne]: 2
                        }
                    },
                    useMaster: true
                });
                await this.redisHelper.setValue('strategy_contribution_packages', JSON.stringify(packages));
            }

            let package_description = await this.redisHelper.getValue('strategy_contribution_package_description');
            if (!package_description) {
                const conf = await Config.findOne({ where: { type: 'strategy_contribution_package_description' } });
                package_description = conf ? conf.val : '';
                await this.redisHelper.setValue('strategy_contribution_package_description', package_description);
            }
            let package_period = await this.redisHelper.getValue('strategy_contribution_package_period');
            if (!package_period) {
                const conf = await Config.findOne({ where: { type: 'strategy_contribution_package_period' } });
                package_period = conf ? conf.val : '';
                await this.redisHelper.setValue('strategy_contribution_package_period', package_period);
            }
            let release_qty = await this.redisHelper.getValue('strategy_contribution_package_daily_release_qty');
            if (!release_qty) {
                const conf = await Config.findOne({ where: { type: 'strategy_contribution_package_daily_release_qty' } });
                release_qty = conf ? conf.val : '';
                await this.redisHelper.setValue('strategy_contribution_package_daily_release_qty', release_qty);
            }

            let packageERewardCount = await SharedHomePackageHistory.count({
                where: {
                    user_id: req.user_id,
                    remark: 'STRATEGY_CONTRIBUTION_PACKAGE_REWARD'
                },
                useMaster: true
            });

            const data = {
                package_description: package_description,
                package_period: package_period,
                release_qty: release_qty,
                packages: packages,
                packageERewardCount: packageERewardCount
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[STRATEGY_CONTRIBUTION_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    BUY_STRATEGY_CONTRIBUTION_PACKAGE = async (req, res) => {

        const lockKey = `lock:buy-strategy-contribution-package:${req.ip}`;
        let redisLocked = false;
        const PROCESSING_KEY = `strategy_contribution_package_processing_${req.user_id}`
        try {
            let buyOnOff = await this.redisHelper.getValue('buy_product_on_off');
            if (!buyOnOff) {
                const conf = await Config.findOne({ where: { type: 'buy_product_on_off' }, attributes: ['val'] });
                buyOnOff = conf ? Number(conf.val) : 0;
            }
            if (Number(buyOnOff) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂不可用', {});
            }
            
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 120); // 2 minutes

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            let openPeriod = await this.redisHelper.getValue('strategy_contribution_package_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'strategy_contribution_package_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('strategy_contribution_package_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `上合发展战略贡献计划购买时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }                 
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `上合发展战略贡献计划购买时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }
            
            const gPackage = await StrategyContributionPackage.findByPk(req.params.id, { useMaster: true });
            if (!gPackage) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '方案不存在', {});
            }

            if (gPackage.status === 2) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '方案已下架', {});
            }

            if (gPackage.status === 3) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '方案已售罄', {});
            }

            if (gPackage.purchase_limit === 'DAILY' && gPackage.quantity_limit > 0) {
                const historyCount = await StrategyContributionPackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        createdAt: {
                            [Op.between]: [moment().startOf('day').toDate(), moment().endOf('day').toDate()]
                        },
                        price: { [Op.gt]: 0 },
                    },
                    useMaster: true
                });
                if (historyCount >= gPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '今日已购买过该方案', {});
                }
            }

            if (gPackage.purchase_limit === 'TOTAL' && gPackage.quantity_limit > 0) {
                const historyCount = await StrategyContributionPackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        package_id: gPackage.id,
                        price: { [Op.gt]: 0 },
                    },
                    useMaster: true
                });
                console.log(historyCount, gPackage.quantity_limit);
                if (historyCount >= gPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已经购买了该方案', {});
                }
            }

            const userId = req.user_id;
            const payment_password = req.body.payment_password;
            const payment_type = req.body.payment_type;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'payment_password', 'initial_buy_product_date', 'total_assets', 'daily_product_earn'],
                useMaster: true
            });
            if (!user.kyc) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            let reserveAmount = payment_type == 2 ? Number(gPackage.price) : Number(gPackage.payment_per_period);
            if (Number(user.reserve_fund) < reserveAmount) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }

            const t = await db.transaction();
            try {
                await CashFlow.create({
                    relation: user.relation,
                    user_id: userId,
                    wallet_type: 1,
                    model: 'StrategyContributionPackageHistory',
                    type: `购买上合发展战略贡献计划`,
                    amount: reserveAmount,
                    before_amount: Number(user.reserve_fund),
                    after_amount: Number(user.reserve_fund) - reserveAmount,
                    flow_status: 'OUT',
                    description: `${gPackage.product_name}`,
                }, { transaction: t });
                
                const userUpdates = {
                    reserve_fund: Number(user.reserve_fund) - reserveAmount,
                };
                if (!user.initial_buy_product_date) {
                    userUpdates.initial_buy_product_date = new Date();
                }
                await User.update(userUpdates, { where: { id: userId }, transaction: t });

                const pkgHistory = [];
                if (gPackage.buy_one_get_quantity > 0) {
                    const randomNumber = this.commonHelper.randomNumber(6);

                    for (let index = 0; index <= gPackage.buy_one_get_quantity; index++) {
                        const obj = {
                            relation: user.relation,
                            user_id: user.id,
                            price: index === 0 ? gPackage.price : 0,
                            period: gPackage.period,
                            payment_per_period: gPackage.payment_per_period,
                            payment_type: payment_type,
                            total_paid_count: 1,
                            total_paid_amount: index === 0 ? reserveAmount : 0,
                            contribute_amount: gPackage.contribute_amount,
                            next_payment_date: payment_type == 2 ? new Date() : moment().add(gPackage.period, 'days').toDate(),
                            package_id: gPackage.id,
                            is_finished: payment_type == 2 ? true : false,
                            description: `Group[${userId}-${randomNumber}]: ${index + 1}`
                        }

                        const pkgHistoryItem = await StrategyContributionPackageHistory.create(obj, { transaction: t });
                        pkgHistory.push(pkgHistoryItem);
                    }
                } else {
                    const obj = {
                        relation: user.relation,
                        user_id: user.id,
                        price: gPackage.price,
                        period: gPackage.period,
                        payment_per_period: gPackage.payment_per_period,
                        payment_type: payment_type,
                        total_paid_count: 1,
                        total_paid_amount: reserveAmount,
                        contribute_amount: gPackage.contribute_amount,
                        next_payment_date: payment_type == 2 ? new Date() : moment().add(gPackage.period, 'days').toDate(),
                        package_id: gPackage.id,
                        is_finished: payment_type == 2 ? true : false,
                    }

                    const pkgHistoryItem = await StrategyContributionPackageHistory.create(obj, { transaction: t });
                    pkgHistory.push(pkgHistoryItem);
                }

                await gPackage.increment({ total_quantity: -1 }, { transaction: t });
                if (gPackage.total_quantity - 1 <= 0) {
                    await gPackage.update({ status: 3, total_quantity: 0 }, { transaction: t }); // sold out
                }

                // Give shared home package if applicable
                let boughtPackageIds = await this.redisHelper.getValue('buy_strategy_contribution_packages_give_shared_home_package');
                if (!boughtPackageIds) {
                    const conf = await Config.findOne({ where: { type: 'buy_strategy_contribution_packages_give_shared_home_package' } });
                    if (conf) {
                        boughtPackageIds = conf.val;
                        await this.redisHelper.setValue('buy_strategy_contribution_packages_give_shared_home_package', boughtPackageIds);
                    }
                }
                const contributePackageIds = boughtPackageIds ? boughtPackageIds.split('|')[0].split('-') : [];
                const paymentCompletedCount = await StrategyContributionPackageHistory.count({
                    distinct: true,
                    col: 'package_id',
                    where: {
                        package_id: { [Op.in]: contributePackageIds },
                        user_id: user.id,
                        is_finished: true,
                        is_gave_shared_home_package: false
                    },
                    transaction: t
                });

                if (paymentCompletedCount === contributePackageIds.length) {
                    
                    // check history if these packages are bought (distinct package_id)
                    const boughtHistory = await StrategyContributionPackageHistory.findAll({
                        where: {
                            package_id: { [Op.in]: contributePackageIds },
                            user_id: user.id,
                            is_gave_shared_home_package: false
                        },
                        attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('package_id')), 'package_id']],
                        transaction: t
                    });

                    if (boughtHistory.length === contributePackageIds.length) {

                        const sharedHomePackageId = boughtPackageIds ? boughtPackageIds.split('|')[1] : null;

                        if (sharedHomePackageId) {

                            const sharedHomePackage = await SharedHomePackage.findByPk(sharedHomePackageId, { transaction: t });
                            if (sharedHomePackage) {
                                // Grant shared home package to the user
                                await SharedHomePackageHistory.create({
                                    relation: user.relation,
                                    user_id: user.id,
                                    price: 0,
                                    package_id: sharedHomePackageId,
                                    total_month: sharedHomePackage.total_month,
                                    earn_count_per_month: sharedHomePackage.earn_count_per_month,
                                    earn_amount_per_count: sharedHomePackage.earn_amount_per_count,
                                    share_amount: sharedHomePackage.share_amount,
                                    release_earn_count_at: sharedHomePackage.release_earn_count_at,
                                    month: 1,
                                    start_release_at: moment().add(6, 'days').toDate(),
                                    description: `Reward from strategy contribution package`,
                                    remark: `STRATEGY_CONTRIBUTION_PACKAGE_REWARD`
                                }, { transaction: t });

                                for (const item of boughtHistory) {
                                    const oldest = await StrategyContributionPackageHistory.findOne({
                                        where: {
                                            package_id: item.package_id,
                                            user_id: user.id,
                                            is_gave_shared_home_package: false
                                        },
                                        order: [['createdAt', 'ASC'], ['id', 'ASC']],
                                        transaction: t
                                    });
                                    if (oldest) {
                                        await oldest.update(
                                            { is_gave_shared_home_package: true },
                                            { transaction: t }
                                        );
                                    }
                                }
                            }
                        }
                    }
                }

                const bonusArr = [15, 7, 3];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3);
                commonLogger(`[BUY_STRATEGY_CONTRIBUTION_PACKAGE] Bonus Settings: LV1=${15}%, LV2=${7}%, LV3=${3}%`);
                commonLogger(`[BUY_STRATEGY_CONTRIBUTION_PACKAGE] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(payment_type == 2 ? gPackage.price : gPackage.payment_per_period)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }

                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[BUY_STRATEGY_CONTRIBUTION_PACKAGE] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);

                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'StrategyContributionPackageBonuses',
                        type: `下级购买上合发展战略贡献计划奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                        description: `${gPackage.product_name}`
                    });

                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus,
                        package_history_id: pkgHistory[0].id
                    });
                }
                if (bonuses.length > 0) {
                    await StrategyContributionPackageBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '购买成功', {});

            } catch (error) {
                console.log(error);
                await t.rollback();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '购买上合互联互通计划失败', {}); 
            }
        } catch (error) {
            errLogger(`[BUY_STRATEGY_CONTRIBUTION_PACKAGE][${req.user_id}]: ${error.stack}`);
            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    STRATEGY_CONTRIBUTION_PACKAGE_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            const { rows, count } = await StrategyContributionPackageHistory.findAndCountAll({
                include: {
                    model: StrategyContributionPackage,
                    as: 'package',
                    attributes: ['id', 'product_name']
                },
                where: { 
                    user_id: userId,
                },
                attributes: ['id', 'price', 'total_paid_amount', 'period', 'payment_type', 'payment_per_period', 'contribute_amount', 'next_payment_date', 'description', 'is_finished', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[STRATEGY_CONTRIBUTION_PACKAGE_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    STRATEGY_CONTRIBUTION_PACKAGE_EARN_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await StrategyContributionPackageEarn.findAndCountAll({
                include: [
                    {
                        model: StrategyContributionPackageHistory,
                        as: 'package_history',
                        attributes: ['id', 'price']
                    }
                ],
                where: { user_id: userId },
                attributes: ['id', 'amount', 'type', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
            });

            const data = {
                earns: rows,
                meta: {
                    page: page,
                    perPage: perPage,
                    totalPage: count > 0 ? Math.ceil(count / perPage) : count,
                    total: count
                }
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[STRATEGY_CONTRIBUTION_PACKAGE_EARN_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    STRATEGY_CONTRIBUTION_PACKAGE_BONUS_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await StrategyContributionPackageBonuses.findAndCountAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['id', 'name', 'phone_number']
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[STRATEGY_CONTRIBUTION_PACKAGE_BONUS_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    STRATEGY_CONTRIBUTION_CHECK_NEXT_PAYMENT_DATE = async (req, res) => {
        try {
            const userId = req.user_id;
            const today = moment().format('YYYY-MM-DD');

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', {
                showDialog: false,
                message: '',
                historyId: null,
                installmentAmount: 0
            });

            const history = await StrategyContributionPackageHistory.findOne({
                include: {
                    model: StrategyContributionPackage,
                    as: 'package',
                    attributes: ['id', 'product_name', 'period']
                },
                where: { 
                    user_id: userId, 
                    is_finished: false,
                    next_payment_date: {
                        [Op.lte]: today + ' 23:59:59'
                    },
                    payment_type: 1,
                    total_paid_amount: {
                        [Op.lt]: col('StrategyContributionPackageHistory.price')
                    }
                }
            });
            let showDialog = false;
            let message = '';
            let historyId = null;
            let installmentAmount = 0;
            if (history) {
                installmentAmount = Number(history.payment_per_period);
                showDialog = true;
                message = `您的本期分期费用 ￥${installmentAmount} 待缴纳，请立即处理。`;
                historyId = history.id;
            }
            let data = { showDialog, message, historyId, installmentAmount }
            console.log(userId, JSON.stringify(data));
            
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[STRATEGY_CONTRIBUTION_CHECK_NEXT_PAYMENT_DATE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    STRATEGY_CONTRIBUTION_PAYMENT = async (req, res) => {
        const lockKey = `lock:strategy-contribution-payment:${req.ip}`;
        let redisLocked = false;

        try {

            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            const userId = req.user_id;
            const historyId = req.params.id;

            const history = await StrategyContributionPackageHistory.findOne({
                include: {
                    model: StrategyContributionPackage,
                    as: 'package',
                    attributes: ['id', 'product_name', 'period']
                },
                where: { id: historyId, user_id: userId }
            });
            if (!history) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '记录不存在', {});
            }

            if (history.is_finished) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '该记录已完成缴纳', {});
            }

            const dueDate = moment(history.next_payment_date).toDate();
            if (dueDate > new Date()) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '本期缴纳尚未到期', {});
            }

            let payment_amount = Number(history.payment_per_period);
            const user = await User.findByPk(userId, { attributes: ['id', 'relation', 'reserve_fund'] });
            if (payment_amount <= 0 || Number(user.reserve_fund) == 0 || Number(user.reserve_fund) < payment_amount) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }

            let paidAmount = Number(history.total_paid_amount || 0) + payment_amount;
            let totalPaidCount = Number(history.total_paid_count || 0) + 1;
            let nextPaymentDate = moment(history.next_payment_date).add(history.period, 'days').toDate();

            const t = await db.transaction();
            try {
                await CashFlow.create({
                    user_id: user.id,
                    relation: user.relation,
                    wallet_type: 1, // 储备金
                    model: 'StrategyContributionPackageHistory',
                    type: '上合发展战略贡献',
                    amount: payment_amount,
                    before_amount: user.reserve_fund,
                    after_amount: Number(user.reserve_fund) - payment_amount,
                    flow_status: 'OUT',
                    description: `缴纳 ${payment_amount} 元 |【订单：${historyId}】| ${history.package ? history.package.product_name : ''}`,
                }, { transaction: t });

                const isFinished = totalPaidCount >= 10 || paidAmount >= Number(history.price); 
                await history.update({
                    total_paid_count: totalPaidCount > 10 ? 10: totalPaidCount,
                    total_paid_amount: paidAmount > Number(history.price) ? Number(history.price) : paidAmount,
                    next_payment_date: nextPaymentDate,
                    is_finished: isFinished
                }, { transaction: t });

                if (payment_amount < 0) {
                    throw new Error('Payment amount cannot be negative');
                }

                await user.increment({ reserve_fund: -payment_amount }, { transaction: t });

                // Give shared home package if applicable
                let boughtPackageIds = await this.redisHelper.getValue('buy_strategy_contribution_packages_give_shared_home_package');
                if (!boughtPackageIds) {
                    const conf = await Config.findOne({ where: { type: 'buy_strategy_contribution_packages_give_shared_home_package' } });
                    if (conf) {
                        boughtPackageIds = conf.val;
                        await this.redisHelper.setValue('buy_strategy_contribution_packages_give_shared_home_package', boughtPackageIds);
                    }
                }
                const contributePackageIds = boughtPackageIds ? boughtPackageIds.split('|')[0].split('-') : [];
                const paymentCompletedCount = await StrategyContributionPackageHistory.count({
                    distinct: true,
                    col: 'package_id',
                    where: {
                        package_id: { [Op.in]: contributePackageIds },
                        user_id: user.id,
                        is_finished: true,
                        is_gave_shared_home_package: false
                    },
                    transaction: t
                });

                if (paymentCompletedCount === contributePackageIds.length) {
                    
                    // check history if these packages are bought (distinct package_id)
                    const boughtHistory = await StrategyContributionPackageHistory.findAll({
                        where: {
                            package_id: { [Op.in]: contributePackageIds },
                            user_id: user.id,
                            is_gave_shared_home_package: false
                        },
                        attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('package_id')), 'package_id']],
                        transaction: t
                    });

                    if (boughtHistory.length === contributePackageIds.length) {

                        const sharedHomePackageId = boughtPackageIds ? boughtPackageIds.split('|')[1] : null;

                        if (sharedHomePackageId) {

                            const sharedHomePackage = await SharedHomePackage.findByPk(sharedHomePackageId, { transaction: t });
                            if (sharedHomePackage) {
                                // Grant shared home package to the user
                                await SharedHomePackageHistory.create({
                                    relation: user.relation,
                                    user_id: user.id,
                                    price: 0,
                                    package_id: sharedHomePackageId,
                                    total_month: sharedHomePackage.total_month,
                                    earn_count_per_month: sharedHomePackage.earn_count_per_month,
                                    earn_amount_per_count: sharedHomePackage.earn_amount_per_count,
                                    share_amount: sharedHomePackage.share_amount,
                                    release_earn_count_at: sharedHomePackage.release_earn_count_at,
                                    month: 1,
                                    start_release_at: moment().add(6, 'days').toDate(),
                                    description: `Reward from strategy contribution package`,
                                    remark: `STRATEGY_CONTRIBUTION_PACKAGE_REWARD`
                                }, { transaction: t });

                                for (const item of boughtHistory) {
                                    const oldest = await StrategyContributionPackageHistory.findOne({
                                        where: {
                                            package_id: item.package_id,
                                            user_id: user.id,
                                            is_gave_shared_home_package: false
                                        },
                                        order: [['createdAt', 'ASC'], ['id', 'ASC']],
                                        transaction: t
                                    });
                                    if (oldest) {
                                        await oldest.update(
                                            { is_gave_shared_home_package: true },
                                            { transaction: t }
                                        );
                                    }
                                }
                            }
                        }
                    }
                }

                const bonusArr = [15, 7, 3];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3);
                commonLogger(`[STRATEGY_CONTRIBUTION_PAYMENT] Bonus Settings: LV1=${15}%, LV2=${7}%, LV3=${3}%`);
                commonLogger(`[STRATEGY_CONTRIBUTION_PAYMENT] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(payment_amount)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }

                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[STRATEGY_CONTRIBUTION_PAYMENT] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);

                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'StrategyContributionPackageBonuses',
                        type: `下级缴纳上合发展战略贡献计划奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                        description: `${history.package.product_name}`
                    });

                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus,
                        package_history_id: history.id
                    });
                }
                if (bonuses.length > 0) {
                    await StrategyContributionPackageBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '缴纳成功', {});
            } catch (error) {
                console.error(error);
                await t.rollback();
                errLogger(`[STRATEGY_CONTRIBUTION_PAYMENT][${req.user_id}]: ${error.stack}`);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '缴纳失败', {});
            }

        } catch (error) {
            errLogger(`[STRATEGY_CONTRIBUTION_PAYMENT][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    STRATEGY_CONTRIBUTION_PAY_ALL = async (req, res) => {
        const lockKey = `lock:strategy-contribution-pay-all:${req.ip}`;
        let redisLocked = false;

        try {

            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }
            
            const userId = req.user_id;
            const historyId = req.params.id;

            const history = await StrategyContributionPackageHistory.findOne({
                include: {
                    model: StrategyContributionPackage,
                    as: 'package',
                    attributes: ['id', 'product_name', 'period']
                },
                where: { id: historyId, user_id: userId }
            });
            if (!history) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '记录不存在', {});
            }

            if (history.is_finished) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '该记录已完成缴纳', {});
            }

            let payment_amount = Number(history.price) - Number(history.total_paid_amount);
            const user = await User.findByPk(userId, { attributes: ['id', 'relation', 'reserve_fund'] });
            if (payment_amount <= 0 ||Number(user.reserve_fund) == 0 || Number(user.reserve_fund) < payment_amount) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }

            const t = await db.transaction();
            try {
                await CashFlow.create({
                    user_id: user.id,
                    relation: user.relation,
                    wallet_type: 1, // 储备金
                    model: 'StrategyContributionPackageHistory',
                    type: '上合发展战略贡献',
                    amount: payment_amount,
                    before_amount: user.reserve_fund,
                    after_amount: Number(user.reserve_fund) - payment_amount,
                    flow_status: 'OUT',
                    description: `缴纳 ${payment_amount} 元 |【订单：${historyId}】| ${history.package ? history.package.product_name : ''}`,
                }, { transaction: t });

                await history.update({
                    total_paid_count: Number(history.total_paid_count) + 1,
                    total_paid_amount: Number(history.price),
                    next_payment_date: new Date(),
                    is_finished: true
                }, { transaction: t });

                await user.increment({ reserve_fund: -payment_amount }, { transaction: t });

                // Give shared home package if applicable
                let boughtPackageIds = await this.redisHelper.getValue('buy_strategy_contribution_packages_give_shared_home_package');
                if (!boughtPackageIds) {
                    const conf = await Config.findOne({ where: { type: 'buy_strategy_contribution_packages_give_shared_home_package' } });
                    if (conf) {
                        boughtPackageIds = conf.val;
                        await this.redisHelper.setValue('buy_strategy_contribution_packages_give_shared_home_package', boughtPackageIds);
                    }
                }
                const contributePackageIds = boughtPackageIds ? boughtPackageIds.split('|')[0].split('-') : [];
                const paymentCompletedCount = await StrategyContributionPackageHistory.count({
                    distinct: true,
                    col: 'package_id',
                    where: {
                        package_id: { [Op.in]: contributePackageIds },
                        user_id: user.id,
                        is_finished: true,
                        is_gave_shared_home_package: false
                    },
                    transaction: t
                });

                if (paymentCompletedCount === contributePackageIds.length) {
                    
                    // check history if these packages are bought (distinct package_id)
                    const boughtHistory = await StrategyContributionPackageHistory.findAll({
                        where: {
                            package_id: { [Op.in]: contributePackageIds },
                            user_id: user.id,
                            is_gave_shared_home_package: false
                        },
                        attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('package_id')), 'package_id']],
                        transaction: t
                    });

                    if (boughtHistory.length === contributePackageIds.length) {

                        const sharedHomePackageId = boughtPackageIds ? boughtPackageIds.split('|')[1] : null;

                        if (sharedHomePackageId) {

                            const sharedHomePackage = await SharedHomePackage.findByPk(sharedHomePackageId, { transaction: t });
                            if (sharedHomePackage) {
                                // Grant shared home package to the user
                                await SharedHomePackageHistory.create({
                                    relation: user.relation,
                                    user_id: user.id,
                                    price: 0,
                                    package_id: sharedHomePackageId,
                                    total_month: sharedHomePackage.total_month,
                                    earn_count_per_month: sharedHomePackage.earn_count_per_month,
                                    earn_amount_per_count: sharedHomePackage.earn_amount_per_count,
                                    share_amount: sharedHomePackage.share_amount,
                                    release_earn_count_at: sharedHomePackage.release_earn_count_at,
                                    month: 1,
                                    start_release_at: moment().add(6, 'days').toDate(),
                                    description: `Reward from strategy contribution package`,
                                    remark: `STRATEGY_CONTRIBUTION_PACKAGE_REWARD`
                                }, { transaction: t });

                                for (const item of boughtHistory) {
                                    const oldest = await StrategyContributionPackageHistory.findOne({
                                        where: {
                                            package_id: item.package_id,
                                            user_id: user.id,
                                            is_gave_shared_home_package: false
                                        },
                                        order: [['createdAt', 'ASC'], ['id', 'ASC']],
                                        transaction: t
                                    });
                                    if (oldest) {
                                        await oldest.update(
                                            { is_gave_shared_home_package: true },
                                            { transaction: t }
                                        );
                                    }
                                }
                            }
                        }
                    }
                }

                const bonusArr = [15, 7, 3];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3);
                commonLogger(`[STRATEGY_CONTRIBUTION_PAY_ALL] Bonus Settings: LV1=${15}%, LV2=${7}%, LV3=${3}%`);
                commonLogger(`[STRATEGY_CONTRIBUTION_PAY_ALL] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(payment_amount)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }

                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[STRATEGY_CONTRIBUTION_PAY_ALL] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);

                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'StrategyContributionPackageBonuses',
                        type: `下级缴纳上合发展战略贡献计划奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                        description: `${history.package.product_name}`
                    });

                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus,
                        package_history_id: history.id
                    });
                }
                if (bonuses.length > 0) {
                    await StrategyContributionPackageBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();

                return MyResponse(res, this.ResCode.SUCCESS.code, true, '缴纳成功', {});
            } catch (error) {
                console.log(error);
                await t.rollback();
                errLogger(`[STRATEGY_CONTRIBUTION_PAY_ALL][${req.user_id}]: ${error.stack}`);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '缴纳失败', {});
            }
        } catch (error) {
            errLogger(`[STRATEGY_CONTRIBUTION_PAY_ALL][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    FREE_CONNECTIVITY_THEME_PACKAGE = async (req, res) => {
        try {
            let pkg = await this.redisHelper.getValue('free_connectivity_theme_package');
            if (!pkg) {
                const connectivityPackage = await ConnectivityThemePackage.findByPk(1);
                if (!connectivityPackage) {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '免费方案不存在', {});
                }
                await this.redisHelper.setValue('free_connectivity_theme_package', JSON.stringify(connectivityPackage));
                pkg = connectivityPackage;
            } else {
                pkg = JSON.parse(pkg);
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', { package: pkg });
        } catch (error) {
            errLogger(`[FREE_CONNECTIVITY_THEME_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    NEW_REGISTER_USER_GET_FREE_CONNECTIVITY_THEME_PACKAGE = async (req, res) => {
        const lockKey = `lock:free-connectivity-theme-package:${req.ip}`;
        let redisLocked = false;

        try {
            
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            const userId = req.user_id;
            const startTime = '2026-11-10 01:30:00';
            const now = new Date();
            if (now < new Date(startTime)) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '未到领取时间', {});
            }
            
            const user = await User.findByPk(userId, { attributes: ['id', 'relation', 'sharing_amount', 'createdAt'] });
            if (!user) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '用户不存在', {});
            }
                
            if (new Date(user.createdAt) < new Date(startTime)) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '注册时间不符合领取条件', {});
            }

            // CHECK ALREADY RECEIVED
            const desc = '新注册用户免费领取互联互通主题方案';
            const alreadyReceived = await ConnectivityThemePackageHistory.findOne({
                where: {
                    user_id: userId,
                    package_id: 1,
                    price: 0,
                    description: desc
                },
                attributes: ['id']
            });
            if (alreadyReceived) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已领取过该免费方案', {});
            }

            let pkg = await this.redisHelper.getValue('free_connectivity_theme_package');
            if (!pkg) {
                const connectivityPackage = await ConnectivityThemePackage.findByPk(1);
                if (!connectivityPackage) {
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '免费方案不存在', {});
                }
                await this.redisHelper.setValue('free_connectivity_theme_package', JSON.stringify(connectivityPackage));
                pkg = connectivityPackage;
            } else {
                pkg = JSON.parse(pkg);
            }
            
            // if (Number(pkg.status) === 2) {
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '免费方案已下架', {});
            // }

            const t = await db.transaction();
            try {
                const shareAmount = 1000000;

                await ConnectivityThemePackageHistory.create({
                    relation: user.relation,
                    user_id: user.id,
                    price: 0,
                    period: pkg.period,
                    connectivity_amount: pkg.connectivity_amount,
                    package_id: pkg.id,
                    description: desc
                }, { transaction: t });

                await CashFlow.create({
                    user_id: user.id,
                    relation: user.relation,
                    wallet_type: 7, // 上合共享金
                    model: 'ConnectivityThemePackageHistory',
                    type: '上合互联互通计划',
                    amount: shareAmount,
                    before_amount: user.sharing_amount,
                    after_amount: Number(user.sharing_amount) + shareAmount,
                    flow_status: 'IN',
                    description: desc,
                }, { transaction: t });

                await user.increment({ sharing_amount: shareAmount }, { transaction: t });

                await t.commit();
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '领取成功', {});
            } catch (error) {
                console.log(error);
                await t.rollback();
                errLogger(`[NEW_REGISTER_USER_GET_FREE_CONNECTIVITY_THEME_PACKAGE][${req.user_id}]: ${error.stack}`);
                return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
            }

        } catch (error) {
            errLogger(`[NEW_REGISTER_USER_GET_FREE_CONNECTIVITY_THEME_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    FREE_SHARED_HOME_PACKAGE = async (req, res) => {
        try {
            let pkg = null;
            let pkgId = await this.redisHelper.getValue('connectivity_theme_get_shared_home_id');
            if (pkgId) {
                pkg = await SharedHomePackage.findOne({ 
                    where: {
                        id: Number(pkgId)
                    }
                });
            }
            if (!pkg) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '暂无可领取共建共同家园方案', {});
            }
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', { package: pkg });
        } catch (error) {
            errLogger(`[FREE_SHARED_HOME_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    NEW_REGISTER_USER_GET_FREE_SHARED_HOME_PACKAGE = async (req, res) => {
        const lockKey = `lock:free-shared-home-package:${req.ip}`;
        let redisLocked = false;

        try {

            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            const userId = req.user_id;

            const user = await User.findByPk(userId, { attributes: ['id', 'relation', 'createdAt'] });
            // if (new Date(user.createdAt) < new Date('2026-11-10')) {
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '注册时间不符合领取条件', {});
            // }

            // Rule:
            // 推荐两名新用户激活可以免费领取，现在共建产品方案A200元，
            // 每推荐两个新用户激活赠送一个方案A ，推荐4个赠送2个，以此类推
            // 推荐一位即可赠送一份 (2026-11-19 and later update)

            const desc = '推荐两名新用户免费领取共建共同家园方案';
            const childCount10 = await User.count({ where: { 
                parent_id: userId, 
                initial_buy_product_date: { [Op.ne]: null },
                createdAt: { [Op.between]: ['2026-11-10', '2026-11-19'] }
            }});
            const childCount19 = await User.count({ where: { 
                parent_id: userId, 
                initial_buy_product_date: { [Op.ne]: null },
                createdAt: { [Op.gt]: '2026-11-19' }
            }});
            const historyCount = await SharedHomePackageHistory.count({
                where: {
                    user_id: userId,
                    description: desc,
                }
            });

            const eligible10 = Math.floor(childCount10 / 2);
            const eligible19 = childCount19;
            const totalEligible = eligible10 + eligible19;
            if (historyCount >= totalEligible) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `还需推荐${totalEligible - historyCount}名新用户。`, {});
            }

            // const requiredChildCount10 = historyCount * 2 + 2;
            // const requiredChildCount19 = historyCount + 1;
            // if ((childCount10 >= 2 && childCount10 < requiredChildCount10 && childCount19 < requiredChildCount19) || (childCount19 >=1 && childCount19 < requiredChildCount19)) {
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `还需推荐${requiredChildCount19 - childCount19}名新用户。`, {});
            // }

            let pkg = null;
            let pkgId = await this.redisHelper.getValue('connectivity_theme_get_shared_home_id');
            if (pkgId) {
                pkg = await SharedHomePackage.findOne({ 
                    where: {
                        id: Number(pkgId)
                    }
                });
            }
            if (!pkg) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '暂无可领取共建共同家园方案', {});
            }

            await SharedHomePackageHistory.create({
                relation: user.relation,
                user_id: user.id,
                price: 0,
                package_id: pkg.id,
                total_month: pkg.total_month,
                earn_count_per_month: pkg.earn_count_per_month,
                earn_amount_per_count: pkg.earn_amount_per_count,
                share_amount: pkg.share_amount,
                month: 1,
                start_release_at: moment().add(6, 'days').toDate(),
                release_earn_count_at: pkg.release_earn_count_at,
                description: desc
            });

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '领取成功', {});
        } catch (error) {
            errLogger(`[NEW_REGISTER_USER_GET_FREE_SHARED_HOME_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ECONOMIC_TRADE_PACKAGE = async (req, res) => {
        try {
            let packages = await this.redisHelper.getValue('economic_trade_packages');
            if (packages) {
                packages = JSON.parse(packages);
            } else {
                packages = await EconomicTradePackage.findAll({
                    where: {
                        status: {
                            [Op.ne]: 2
                        }
                    },
                    useMaster: true
                });
                await this.redisHelper.setValue('economic_trade_packages', JSON.stringify(packages));
            }

            let package_description = await this.redisHelper.getValue('economic_trade_package_description');
            if (!package_description) {
                const conf = await Config.findOne({ where: { type: 'economic_trade_package_description' } });
                package_description = conf ? conf.val : '';
                await this.redisHelper.setValue('economic_trade_package_description', package_description);
            }
            let package_period = await this.redisHelper.getValue('economic_trade_package_period');
            if (!package_period) {
                const conf = await Config.findOne({ where: { type: 'economic_trade_package_period' } });
                package_period = conf ? conf.val : '';
                await this.redisHelper.setValue('economic_trade_package_period', package_period);
            }
            let release_qty = await this.redisHelper.getValue('economic_trade_package_daily_release_qty');
            if (!release_qty) {
                const conf = await Config.findOne({ where: { type: 'economic_trade_package_daily_release_qty' } });
                release_qty = conf ? conf.val : '';
                await this.redisHelper.setValue('economic_trade_package_daily_release_qty', release_qty);
            }

            const data = {
                package_description: package_description,
                package_period: package_period,
                release_qty: release_qty,
                packages: packages
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[ECONOMIC_TRADE_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    BUY_ECONOMIC_TRADE_PACKAGE = async (req, res) => {

        const lockKey = `lock:buy-economic-trade-package:${req.ip}`;
        let redisLocked = false;
        const PROCESSING_KEY = `economic_trade_package_processing_${req.user_id}`
        try {
            let buyOnOff = await this.redisHelper.getValue('buy_product_on_off');
            if (!buyOnOff) {
                const conf = await Config.findOne({ where: { type: 'buy_product_on_off' }, attributes: ['val'] });
                buyOnOff = conf ? Number(conf.val) : 0;
            }
            if (Number(buyOnOff) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂不可用', {});
            }
            
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 120); // 2 minutes

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            let openPeriod = await this.redisHelper.getValue('economic_trade_package_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'economic_trade_package_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('economic_trade_package_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, ` 多边经贸合作措施计划购买时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }                 
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, ` 多边经贸合作措施计划购买时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }
            
            const gPackage = await EconomicTradePackage.findByPk(req.params.id, { useMaster: true });
            if (!gPackage) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '方案不存在', {});
            }

            if (gPackage.status === 2) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '方案已下架', {});
            }

            if (gPackage.status === 3) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '方案已售罄', {});
            }

            if (gPackage.purchase_limit === 'DAILY' && gPackage.quantity_limit > 0) {
                const historyCount = await EconomicTradePackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        createdAt: {
                            [Op.between]: [moment().startOf('day').toDate(), moment().endOf('day').toDate()]
                        },
                        price: { [Op.gt]: 0 },
                    },
                    useMaster: true
                });
                if (historyCount >= gPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '今日已购买过该方案', {});
                }
            }

            if (gPackage.purchase_limit === 'TOTAL' && gPackage.quantity_limit > 0) {
                const historyCount = await EconomicTradePackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        package_id: gPackage.id,
                        price: { [Op.gt]: 0 },
                    },
                    useMaster: true
                });
                console.log(historyCount, gPackage.quantity_limit);
                if (historyCount >= gPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已经购买了该方案', {});
                }
            }

            const userId = req.user_id;
            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'payment_password', 'initial_buy_product_date', 'total_assets', 'daily_product_earn'],
                useMaster: true
            });
            if (!user.kyc) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            let reserveAmount = Number(gPackage.price);
            let balanceAmount = 0;
            if (Number(user.reserve_fund) < Number(gPackage.price)) {
                // balanceAmount = Number(gPackage.price) - Number(user.reserve_fund);
                // reserveAmount = Number(user.reserve_fund);
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }
            // if (balanceAmount > 0 && Number(user.balance) < balanceAmount) {
            //     await this.redisHelper.deleteKey(PROCESSING_KEY);
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '合并支付-余额不足!', {});
            // }

            let giftConfig = await this.redisHelper.getValue('economic_trade_package_gift');
            if (!giftConfig) {
                giftConfig = await Config.findOne({ where: { type: 'economic_trade_package_gift' } });
                if (!giftConfig) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '未配置多边经贸合作措施计划获赠规则', {});
                }
                giftConfig = giftConfig.val;
                await this.redisHelper.setValue('economic_trade_package_gift', giftConfig);
            }

            const t = await db.transaction();
            try {
                if (reserveAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 1,
                        model: 'EconomicTradePackageHistory',
                        type: `购买多边经贸合作措施计划`,
                        amount: reserveAmount,
                        before_amount: Number(user.reserve_fund),
                        after_amount: Number(user.reserve_fund) - reserveAmount,
                        flow_status: 'OUT',
                        description: `${gPackage.product_name}${balanceAmount > 0 ? ' - 合并支付' : ''}`,
                    }, { transaction: t });
                }

                if (balanceAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 2,
                        model: 'EconomicTradePackageHistory',
                        type: `购买多边经贸合作措施计划`,
                        amount: balanceAmount,
                        before_amount: Number(user.balance),
                        after_amount: Number(user.balance) - balanceAmount,
                        flow_status: 'OUT',
                        description: `${gPackage.product_name} - 合并支付`,
                    }, { transaction: t });
                }

                const userUpdates = {
                    reserve_fund: Number(user.reserve_fund) - reserveAmount,
                    balance: Number(user.balance) - balanceAmount
                };
                if (!user.initial_buy_product_date) {
                    userUpdates.initial_buy_product_date = new Date();
                }
                await User.update(userUpdates, { where: { id: userId }, transaction: t });

                const pkgHistory = [];
                if (gPackage.buy_one_get_quantity > 0) {
                    const randomNumber = this.commonHelper.randomNumber(6);

                    for (let index = 0; index <= gPackage.buy_one_get_quantity; index++) {
                        const obj = {
                            relation: user.relation,
                            user_id: user.id,
                            package_id: gPackage.id,
                            price: index === 0 ? gPackage.price : 0,
                            release_count: gPackage.release_count,
                            trade_allowance: gPackage.trade_allowance,
                            annual_allowance: gPackage.annual_allowance,
                            release_period: gPackage.release_period,
                            next_release_trade_allowance_date: moment().add(Number(gPackage.release_period || 30), 'days').toDate(),
                            description: `Group[${userId}-${randomNumber}]: ${index + 1}`,
                            remark: 'BUY_ONE_GET'
                        }

                        const pkgHistoryItem = await EconomicTradePackageHistory.create(obj, { transaction: t });
                        pkgHistory.push(pkgHistoryItem);
                    }
                } else {
                    const obj = {
                        relation: user.relation,
                        user_id: user.id,
                        package_id: gPackage.id,
                        price: gPackage.price,
                        release_count: gPackage.release_count,
                        trade_allowance: gPackage.trade_allowance,
                        annual_allowance: gPackage.annual_allowance,
                        release_period: gPackage.release_period,
                        next_release_trade_allowance_date: moment().add(Number(gPackage.release_period || 30), 'days').toDate(),
                    }

                    const pkgHistoryItem = await EconomicTradePackageHistory.create(obj, { transaction: t });
                    pkgHistory.push(pkgHistoryItem);
                }

                await gPackage.increment({ total_quantity: -1 }, { transaction: t });
                if (gPackage.total_quantity - 1 <= 0) {
                    await gPackage.update({ status: 3, total_quantity: 0 }, { transaction: t }); // sold out
                }

                // Rules
                // 1. Buy Completed Economic Trade Package 1 and 2, get Package 4
                // 2. Buy Completed Economic Trade Package 2 and 3, get Package 5
                const giftRules = giftConfig.split('|').map(rule => {
                    const [required, reward] = rule.split('=');
                    return {
                        required: required.split('-').map(Number),
                        reward: Number(reward)
                    };
                });

                const eligiblePurchase = {
                    [Op.or]: [
                        { price: { [Op.gt]: 0 } },
                        { remark: 'BUY_ONE_GET' }
                    ]
                };
                for (const rule of giftRules) {
                    const giftHistory = await EconomicTradePackageHistory.findAll({
                        where: {
                            user_id: user.id,
                            package_id: { [Op.in]: rule.required },
                            is_applied: false,
                            // remark: 'BUY_ONE_GET',
                            ...eligiblePurchase,
                            createdAt: { [Op.gt]: '2026-11-26' }
                        },
                        order: [['id', 'ASC']],
                        transaction: t
                    });

                    const available = new Map();
                    for (const history of giftHistory) {
                        const packageId = Number(history.package_id);
                        if (!available.has(packageId)) {
                            available.set(packageId, []);
                        }
                        available.get(packageId).push(history);
                    }

                    const requiredCounts = new Map();
                    for (const packageId of rule.required) {
                        requiredCounts.set(packageId, (requiredCounts.get(packageId) || 0) + 1);
                    }

                    while ([...requiredCounts].every(
                        ([id, count]) => (available.get(id)?.length || 0) >= count
                    )) {
                        const giftPackage = await EconomicTradePackage.findByPk(rule.reward, {
                            transaction: t
                        });
                        if (!giftPackage) {
                            throw new Error(`Gift package ${rule.reward} not found`);
                        }

                        await EconomicTradePackageHistory.create({
                            relation: user.relation,
                            user_id: user.id,
                            package_id: giftPackage.id,
                            price: 0,
                            release_count: giftPackage.release_count,
                            trade_allowance: giftPackage.trade_allowance,
                            annual_allowance: giftPackage.annual_allowance,
                            release_period: giftPackage.release_period,
                            next_release_trade_allowance_date: moment()
                                .add(Number(giftPackage.release_period || 30), 'days')
                                .toDate()
                        }, { transaction: t });

                        for (const packageId of rule.required) {
                            const history = available.get(packageId).shift();
                            await history.update({ is_applied: true }, { transaction: t });
                        }
                    }
                }

                const bonusArr = [15, 7, 3];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3);
                commonLogger(`[BUY_ECONOMIC_TRADE_PACKAGE] Bonus Settings: LV1=${15}%, LV2=${7}%, LV3=${3}%`);
                commonLogger(`[BUY_ECONOMIC_TRADE_PACKAGE] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(gPackage.price)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }

                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[BUY_ECONOMIC_TRADE_PACKAGE] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);

                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'EconomicTradePackageHistory',
                        type: `下级购买多边经贸合作措施计划奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                        description: `${gPackage.product_name}`
                    });

                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus,
                        package_history_id: pkgHistory[0].id
                    });
                }
                if (bonuses.length > 0) {
                    await EconomicTradePackageBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '购买成功', {});

            } catch (error) {
                console.log(error);
                await t.rollback();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '购买多边经贸合作措施计划失败', {}); 
            }
        } catch (error) {
            errLogger(`[BUY_ECONOMIC_TRADE_PACKAGE][${req.user_id}]: ${error.stack}`);
            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    ECONOMIC_TRADE_PACKAGE_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            const { rows, count } = await EconomicTradePackageHistory.findAndCountAll({
                include: {
                    model: EconomicTradePackage,
                    as: 'package',
                    attributes: ['id', 'product_name']
                },
                where: { 
                    user_id: userId,
                },
                attributes: ['id', 'price', 'total_released_count', 'trade_allowance', 'annual_allowance', 'description', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[ECONOMIC_TRADE_PACKAGE_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ECONOMIC_TRADE_PACKAGE_EARN_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await EconomicTradePackageEarn.findAndCountAll({
                include: [
                    {
                        model: EconomicTradePackageHistory,
                        as: 'package_history',
                        attributes: ['id', 'price']
                    }
                ],
                where: { user_id: userId },
                attributes: ['id', 'amount', 'type', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
            });

            const data = {
                earns: rows,
                meta: {
                    page: page,
                    perPage: perPage,
                    totalPage: count > 0 ? Math.ceil(count / perPage) : count,
                    total: count
                }
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[ECONOMIC_TRADE_PACKAGE_EARN_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ECONOMIC_TRADE_PACKAGE_BONUS_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await EconomicTradePackageBonuses.findAndCountAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['id', 'name', 'phone_number']
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[ECONOMIC_TRADE_PACKAGE_BONUS_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }
    
    POVERTY_REDUCTION_PACKAGE = async (req, res) => {
        try {
            let packages = await this.redisHelper.getValue('poverty_reduction_packages');
            if (packages) {
                packages = JSON.parse(packages);
            } else {
                packages = await PovertyReductionPackage.findAll({
                    where: {
                        status: {
                            [Op.ne]: 2
                        }
                    },
                    useMaster: true
                });
                await this.redisHelper.setValue('poverty_reduction_packages', JSON.stringify(packages));
            }

            let package_description = await this.redisHelper.getValue('poverty_reduction_package_description');
            if (!package_description) {
                const conf = await Config.findOne({ where: { type: 'poverty_reduction_package_description' } });
                package_description = conf ? conf.val : '';
                await this.redisHelper.setValue('poverty_reduction_package_description', package_description);
            }
            let package_period = await this.redisHelper.getValue('poverty_reduction_package_period');
            if (!package_period) {
                const conf = await Config.findOne({ where: { type: 'poverty_reduction_package_period' } });
                package_period = conf ? conf.val : '';
                await this.redisHelper.setValue('poverty_reduction_package_period', package_period);
            }
            let release_qty = await this.redisHelper.getValue('poverty_reduction_package_daily_release_qty');
            if (!release_qty) {
                const conf = await Config.findOne({ where: { type: 'poverty_reduction_package_daily_release_qty' } });
                release_qty = conf ? conf.val : '';
                await this.redisHelper.setValue('poverty_reduction_package_daily_release_qty', release_qty);
            }

            const data = {
                package_description: package_description,
                package_period: package_period,
                release_qty: release_qty,
                packages: packages
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[POVERTY_REDUCTION_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    BUY_POVERTY_REDUCTION_PACKAGE = async (req, res) => {

        const lockKey = `lock:buy-poverty-reduction-package:${req.ip}`;
        let redisLocked = false;
        const PROCESSING_KEY = `poverty_reduction_package_processing_${req.user_id}`
        try {
            let buyOnOff = await this.redisHelper.getValue('buy_product_on_off');
            if (!buyOnOff) {
                const conf = await Config.findOne({ where: { type: 'buy_product_on_off' }, attributes: ['val'] });
                buyOnOff = conf ? Number(conf.val) : 0;
            }
            if (Number(buyOnOff) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂不可用', {});
            }
            
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 120); // 2 minutes

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            let openPeriod = await this.redisHelper.getValue('poverty_reduction_package_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'poverty_reduction_package_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('poverty_reduction_package_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, ` 上合组织减贫问题购买时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }                 
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, ` 上合组织减贫问题购买时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }
            
            const gPackage = await PovertyReductionPackage.findByPk(req.params.id, { useMaster: true });
            if (!gPackage) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '方案不存在', {});
            }

            if (gPackage.status === 2) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '方案已下架', {});
            }

            if (gPackage.status === 3) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '方案已售罄', {});
            }

            if (gPackage.purchase_limit === 'DAILY' && gPackage.quantity_limit > 0) {
                const historyCount = await PovertyReductionPackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        createdAt: {
                            [Op.between]: [moment().startOf('day').toDate(), moment().endOf('day').toDate()]
                        },
                        price: { [Op.gt]: 0 },
                    },
                    useMaster: true
                });
                if (historyCount >= gPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '今日已购买过该方案', {});
                }
            }

            if (gPackage.purchase_limit === 'TOTAL' && gPackage.quantity_limit > 0) {
                const historyCount = await PovertyReductionPackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        package_id: gPackage.id,
                        price: { [Op.gt]: 0 },
                    },
                    useMaster: true
                });
                console.log(historyCount, gPackage.quantity_limit);
                if (historyCount >= gPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已经购买了该方案', {});
                }
            }

            const userId = req.user_id;
            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'payment_password', 'initial_buy_product_date', 'total_assets', 'daily_product_earn'],
                useMaster: true
            });
            if (!user.kyc) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            let reserveAmount = Number(gPackage.price);
            let balanceAmount = 0;
            if (Number(user.reserve_fund) < Number(gPackage.price)) {
                // balanceAmount = Number(gPackage.price) - Number(user.reserve_fund);
                // reserveAmount = Number(user.reserve_fund);
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }
            // if (balanceAmount > 0 && Number(user.balance) < balanceAmount) {
            //     await this.redisHelper.deleteKey(PROCESSING_KEY);
            //     return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '合并支付-余额不足!', {});
            // }

            const t = await db.transaction();
            try {
                if (reserveAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 1,
                        model: 'PovertyReductionPackageHistory',
                        type: `申购上合组织减贫问题`,
                        amount: reserveAmount,
                        before_amount: Number(user.reserve_fund),
                        after_amount: Number(user.reserve_fund) - reserveAmount,
                        flow_status: 'OUT',
                        description: `${gPackage.product_name}${balanceAmount > 0 ? ' - 合并支付' : ''}`,
                    }, { transaction: t });
                }

                if (balanceAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 2,
                        model: 'PovertyReductionPackageHistory',
                        type: `申购上合组织减贫问题`,
                        amount: balanceAmount,
                        before_amount: Number(user.balance),
                        after_amount: Number(user.balance) - balanceAmount,
                        flow_status: 'OUT',
                        description: `${gPackage.product_name} - 合并支付`,
                    }, { transaction: t });
                }

                const userUpdates = {
                    reserve_fund: Number(user.reserve_fund) - reserveAmount,
                    balance: Number(user.balance) - balanceAmount
                };
                if (!user.initial_buy_product_date) {
                    userUpdates.initial_buy_product_date = new Date();
                }
                await User.update(userUpdates, { where: { id: userId }, transaction: t });

                const pkgHistory = [];
                if (gPackage.buy_one_get_quantity > 0) {
                    const randomNumber = this.commonHelper.randomNumber(6);

                    for (let index = 0; index <= gPackage.buy_one_get_quantity; index++) {
                        const obj = {
                            relation: user.relation,
                            user_id: user.id,
                            package_id: gPackage.id,
                            price: index === 0 ? gPackage.price : 0,
                            period: gPackage.period,
                            reduction_amount: gPackage.reduction_amount,
                            description: `Group[${userId}-${randomNumber}]: ${index + 1}`
                        }

                        const pkgHistoryItem = await PovertyReductionPackageHistory.create(obj, { transaction: t });
                        pkgHistory.push(pkgHistoryItem);
                    }
                } else {
                    const obj = {
                        relation: user.relation,
                        user_id: user.id,
                        package_id: gPackage.id,
                        price: gPackage.price,
                        period: gPackage.period,
                        reduction_amount: gPackage.reduction_amount,
                    }

                    const pkgHistoryItem = await PovertyReductionPackageHistory.create(obj, { transaction: t });
                    pkgHistory.push(pkgHistoryItem);
                }

                await gPackage.increment({ total_quantity: -1 }, { transaction: t });
                if (gPackage.total_quantity - 1 <= 0) {
                    await gPackage.update({ status: 3, total_quantity: 0 }, { transaction: t }); // sold out
                }

                const bonusArr = [15, 7, 3];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3);
                commonLogger(`[BUY_POVERTY_REDUCTION_PACKAGE] Bonus Settings: LV1=${15}%, LV2=${7}%, LV3=${3}%`);
                commonLogger(`[BUY_POVERTY_REDUCTION_PACKAGE] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(gPackage.price)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }

                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[BUY_POVERTY_REDUCTION_PACKAGE] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);

                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'PovertyReductionPackageHistory',
                        type: `下级申购上合组织减贫问题奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                        description: `${gPackage.product_name}`
                    });

                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus,
                        package_history_id: pkgHistory[0].id
                    });
                }
                if (bonuses.length > 0) {
                    await PovertyReductionPackageBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '申购成功', {});

            } catch (error) {
                console.log(error);
                await t.rollback();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '申购失败', {}); 
            }
        } catch (error) {
            errLogger(`[BUY_POVERTY_REDUCTION_PACKAGE][${req.user_id}]: ${error.stack}`);
            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    POVERTY_REDUCTION_PACKAGE_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            const { rows, count } = await PovertyReductionPackageHistory.findAndCountAll({
                include: {
                    model: PovertyReductionPackage,
                    as: 'package',
                    attributes: ['id', 'product_name']
                },
                where: { 
                    user_id: userId,
                },
                attributes: ['id', 'price', 'period', 'reduction_amount', 'description', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[POVERTY_REDUCTION_PACKAGE_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    POVERTY_REDUCTION_PACKAGE_EARN_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await PovertyReductionPackageEarn.findAndCountAll({
                include: [
                    {
                        model: PovertyReductionPackageHistory,
                        as: 'package_history',
                        attributes: ['id', 'price']
                    }
                ],
                where: { user_id: userId },
                attributes: ['id', 'amount', 'type', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
            });

            const data = {
                earns: rows,
                meta: {
                    page: page,
                    perPage: perPage,
                    totalPage: count > 0 ? Math.ceil(count / perPage) : count,
                    total: count
                }
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[POVERTY_REDUCTION_PACKAGE_EARN_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    POVERTY_REDUCTION_PACKAGE_BONUS_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await PovertyReductionPackageBonuses.findAndCountAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['id', 'name', 'phone_number']
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[POVERTY_REDUCTION_PACKAGE_BONUS_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    PAY_FOR_ACCOUNT_SECURITY_VERIFICATION = async (req, res) => {
        const lockKey = `lock:verify_account_security:${req.ip}`;
        let redisLocked = false;
        const PROCESSING_KEY = `verify_account_security_processing_${req.user_id}`
        try {
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 120); // 2 minutes

            let openPeriod = await this.redisHelper.getValue('account_security_verification_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'account_security_verification_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('account_security_verification_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, ` 账户安全核查时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }                 
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, ` 账户安全核查时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }

            const userId = req.user_id;
            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'payment_password', 'is_account_security_fee_paid'],
                useMaster: true
            });
            if (!user.kyc) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            if (user.is_account_security_fee_paid) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '账户安全核查费用已缴纳', {});
            }

            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            let verification_fee = await this.redisHelper.getValue('account_security_verification_fee');
            if (!verification_fee) {
                const conf = await Config.findOne({ where: { type: 'account_security_verification_fee' } });
                verification_fee = conf ? conf.val : '';
                await this.redisHelper.setValue('account_security_verification_fee', verification_fee);
            }

            const reserveAmount = Number(verification_fee);
            if (reserveAmount <= 0 || reserveAmount > Number(user.reserve_fund)) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '账户储备金不足', {});
            }

            const t = await db.transaction();
            try {

                const afterAmount = Number(user.reserve_fund) - reserveAmount;
                await CashFlow.create({
                    relation: user.relation,
                    user_id: userId,
                    wallet_type: 1,
                    model: 'AccountSecurityVerification',
                    type: `账户安全核查`,
                    amount: reserveAmount,
                    before_amount: user.reserve_fund,
                    after_amount: afterAmount,
                    flow_status: 'OUT',
                }, { transaction: t });

                await User.update(
                    { reserve_fund: afterAmount, is_account_security_fee_paid: true },
                    { where: { id: userId }, transaction: t }
                );

                await AccountSecurityVerificationPaidHistory.create({
                    relation: user.relation,
                    user_id: userId,
                    amount: reserveAmount,
                }, { transaction: t });

                await t.commit();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '账户安全核查费用支付成功', {});
            } catch (error) {
                await t.rollback();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                errLogger(`[PAY_FOR_ACCOUNT_SECURITY_VERIFICATION][${req.user_id}]: ${error.stack}`);
                return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
            }
        } catch (error) {
            errLogger(`[PAY_FOR_ACCOUNT_SECURITY_VERIFICATION][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    ACCOUNT_SECURITY_VERIFICATION = async (req, res) => {
        try {
            let verification_fee = await this.redisHelper.getValue('account_security_verification_fee');
            if (!verification_fee) {
                const conf = await Config.findOne({ where: { type: 'account_security_verification_fee' } });
                verification_fee = conf ? conf.val : '';
                await this.redisHelper.setValue('account_security_verification_fee', verification_fee);
            }
            let description = await this.redisHelper.getValue('account_security_verification_description');
            if (!description) {
                const conf = await Config.findOne({ where: { type: 'account_security_verification_description' } });
                description = conf ? conf.val : '';
                await this.redisHelper.setValue('account_security_verification_description', description);
            }
            let period = await this.redisHelper.getValue('account_security_verification_period');
            if (!period) {
                const conf = await Config.findOne({ where: { type: 'account_security_verification_period' } });
                period = conf ? conf.val : '';
                await this.redisHelper.setValue('account_security_verification_period', period);
            }

            const user = await User.findOne({ attributes: ['balance', 'is_account_security_fee_paid'], where: { id: req.user_id } });
            let history = await this.redisHelper.getValue(`account_security_verification_history_${req.user_id}`);
            if (!history) {
                const his = await AccountSecurityVerificationHistory.findOne({ where: { user_id: req.user_id } });
                if (his) {
                    await this.redisHelper.setValue(`account_security_verification_history_${req.user_id}`, JSON.stringify(his), 300);
                }
            }
            if (history) {
                history = JSON.parse(history);
                if (history.user_id) {
                    delete history.user_id;
                }
                if (history.relation) {
                    delete history.relation;
                }
            }

            const data = {
                verification_fee: verification_fee,
                description: description,
                period: period,
                balance: user ? user.balance : 0,
                is_account_security_fee_paid: user.is_account_security_fee_paid,
                history: history ? history : null
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[ACCOUNT_SECURITY_VERIFICATION][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    VERIFY_ACCOUNT_SECURITY = async (req, res) => {
        const lockKey = `lock:verify_account_security:${req.ip}`;
        let redisLocked = false;
        const PROCESSING_KEY = `verify_account_security_processing_${req.user_id}`
        try {
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 120); // 2 minutes

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const his = await AccountSecurityVerificationHistory.findOne({ attributes: ['id', 'verify_status'], where: { user_id: req.user_id } });
            if (his && his.verify_status === 1) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '账户安全核查已完成', {});
            }

            let openPeriod = await this.redisHelper.getValue('account_security_verification_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'account_security_verification_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('account_security_verification_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, ` 账户安全核查时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }                 
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, ` 账户安全核查时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }

            const userId = req.user_id;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'balance', 'payment_password', 'is_account_security_fee_paid'],
                useMaster: true
            });
            if (!user.kyc) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            if (!user.is_account_security_fee_paid) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '账户安全核查费用未支付', {});
            }

            if (!his) {
                await AccountSecurityVerificationHistory.create({
                    user_id: userId,
                    relation: user.relation,
                    verify_balance: user.balance,
                    verify_status: 0,
                    ... req.body
                });
            } else {
                await his.update({
                    verify_balance: user.balance,
                    ... req.body
                });
                await this.redisHelper.deleteKey(`account_security_verification_history_${userId}`);
            }
            
            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '账户安全核查已提交成功', {});
        } catch (error) {
            errLogger(`[VERIFY_ACCOUNT_SECURITY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GET_ACCOUNT_SECURITY_VERTIFICATION_COUPON = async (req, res) => {
        const lockKey = `lock:account-security-verification-coupon:${req.ip}`;
        let redisLocked = false;
        const PROCESSING_KEY = `account-security-verification-coupon_processing_${req.user_id}`

        try {
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 60); // 1 minute

            const history = await AccountSecurityVerificationHistory.findOne({
                where: { user_id: req.user_id },
                attributes: ['id']
            });
            if (!history) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您好，请先完成“账户安全核查”，通过后即可领取！', {});
            }

            const coupon = await AccountSecurityVerificationCouponHistory.findOne({
                where: {
                    user_id: req.user_id
                },
                order: [['id', 'DESC']],
            });
            if (coupon) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '已领取过抵用券', {});
            }

            const userId = req.user_id;
            const user = await User.findByPk(userId, { attributes: ['id', 'relation'] });
            await AccountSecurityVerificationCouponHistory.create({
                relation: user.relation,
                user_id: userId,
                price: 200
            });

            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '领取成功', {});
        } catch (error) {
            errLogger(`[GET_ACCOUNT_SECURITY_VERTIFICATION_COUPON][${req.user_id}]: ${error.stack}`);
            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    EXECUTION_DISBURMENT_PACKAGE = async (req, res) => {
        try {
            let packages = await this.redisHelper.getValue('execution_disburment_packages');
            if (packages) {
                packages = JSON.parse(packages);
            } else {
                packages = await ExecutionDisburmentPackage.findAll({
                    where: {
                        status: {
                            [Op.ne]: 2
                        }
                    },
                    useMaster: true
                });
                await this.redisHelper.setValue('execution_disburment_packages', JSON.stringify(packages));
            }

            let package_description = await this.redisHelper.getValue('execution_disburment_description');
            if (!package_description) {
                const conf = await Config.findOne({ where: { type: 'execution_disburment_description' } });
                package_description = conf ? conf.val : '';
                await this.redisHelper.setValue('execution_disburment_description', package_description);
            }
            let package_period = await this.redisHelper.getValue('execution_disburment_period');
            if (!package_period) {
                const conf = await Config.findOne({ where: { type: 'execution_disburment_period' } });
                package_period = conf ? conf.val : '';
                await this.redisHelper.setValue('execution_disburment_period', package_period);
            }

            const data = {
                package_description: package_description,
                package_period: package_period,
                packages: packages
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[EXECUTION_DISBURMENT_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    BUY_EXECUTION_DISBURMENT_PACKAGE = async (req, res) => {

        const lockKey = `lock:buy-execution-disburment-package:${req.ip}`;
        let redisLocked = false;
        const PROCESSING_KEY = `execution_disburment_package_processing_${req.user_id}`
        try {
            let buyOnOff = await this.redisHelper.getValue('buy_product_on_off');
            if (!buyOnOff) {
                const conf = await Config.findOne({ where: { type: 'buy_product_on_off' }, attributes: ['val'] });
                buyOnOff = conf ? Number(conf.val) : 0;
            }
            if (Number(buyOnOff) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂不可用', {});
            }
            
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 120); // 2 minutes

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            let openPeriod = await this.redisHelper.getValue('execution_disburment_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'execution_disburment_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('execution_disburment_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, ` 执行发放方案购买时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }                 
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, ` 执行发放方案购买时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }

            const userId = req.user_id;
            const isAccountVerified = await AccountSecurityVerificationHistory.findOne({
                where: {
                    user_id: userId,
                    verify_status: 1 // 已核查
                },
                attributes: ['id'],
                useMaster: true
            });
            if (!isAccountVerified) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请先完成账户安全核查，方可申请执行发放', {});
            }
            
            const gPackage = await ExecutionDisburmentPackage.findByPk(req.params.id, { useMaster: true });
            if (!gPackage) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '方案不存在', {});
            }

            if (gPackage.status === 2) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '方案已下架', {});
            }

            if (gPackage.status === 3) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '方案已售罄', {});
            }

            if (gPackage.purchase_limit === 'DAILY' && gPackage.quantity_limit > 0) {
                const historyCount = await ExecutionDisburmentPackageHistory.count({
                    where: {
                        user_id: userId,
                        createdAt: {
                            [Op.between]: [moment().startOf('day').toDate(), moment().endOf('day').toDate()]
                        },
                        price: { [Op.gt]: 0 },
                    },
                    useMaster: true
                });
                if (historyCount >= gPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '今日已购买过该方案', {});
                }
            }

            if (gPackage.purchase_limit === 'TOTAL' && gPackage.quantity_limit > 0) {
                const historyCount = await ExecutionDisburmentPackageHistory.count({
                    where: {
                        user_id: userId,
                        package_id: gPackage.id,
                        price: { [Op.gt]: 0 },
                    },
                    useMaster: true
                });
                console.log(historyCount, gPackage.quantity_limit);
                if (historyCount >= gPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已经购买了该方案', {});
                }
            }

            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'payment_password', 'initial_buy_product_date'],
                useMaster: true
            });
            if (!user.kyc) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            const securityCoupon = await AccountSecurityVerificationCouponHistory.findOne({
                where: {
                    user_id: userId,
                    is_used: false
                },
                attributes: ['id', 'price']
            });

            let reserveAmount = Number(gPackage.price);
            if (securityCoupon) {
                reserveAmount = reserveAmount > securityCoupon.price ? reserveAmount - securityCoupon.price : 0;
            }
            if (Number(user.reserve_fund) < reserveAmount) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }

            if(Number(user.balance) <= 0) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '没有可扣余额', {});
            }

            const t = await db.transaction();
            try {
                if (reserveAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 1,
                        model: 'ExecutionDisburmentPackageHistory',
                        type: `申购执行发放方案`,
                        amount: reserveAmount,
                        before_amount: Number(user.reserve_fund),
                        after_amount: Number(user.reserve_fund) - reserveAmount,
                        flow_status: 'OUT',
                        description: `${gPackage.product_name}`,
                    }, { transaction: t });
                }

                const userUpdates = { reserve_fund: Number(user.reserve_fund) - reserveAmount };
                if (!user.initial_buy_product_date) {
                    userUpdates.initial_buy_product_date = new Date();
                }

                // returned_amount_date (exclusive of weekends)
                // if today is wed then 5 个工作日 later would be next wed + 5 days excluding weekends
                const returnedDisburmentAmountDate = new Date();
                let remainingWorkdays = 5;

                while (remainingWorkdays > 0) {
                    returnedDisburmentAmountDate.setDate(
                        returnedDisburmentAmountDate.getDate() + 1
                    );

                    const day = returnedDisburmentAmountDate.getDay();
                    if (day !== 0 && day !== 6) {
                        remainingWorkdays--;
                    }
                }

                let actualDisburmentAmount = 0;
                let disburmentAmount = Number(gPackage.disburment_amount);
                if (disburmentAmount >= Number(user.balance)) {
                    actualDisburmentAmount = Number(user.balance);
                } else {
                    actualDisburmentAmount = disburmentAmount;
                }

                await ExecutionDisburmentPackageHistory.create({
                    relation: user.relation,
                    user_id: user.id,
                    package_id: gPackage.id,
                    price: reserveAmount > 0 ? reserveAmount : 0,
                    disburment_amount: actualDisburmentAmount,
                    actual_disburment_amount: actualDisburmentAmount,
                    returned_disburment_amount_date: returnedDisburmentAmountDate,
                    description: securityCoupon ? `使用${Number(securityCoupon.price)}元核查抵用券` : null
                }, { transaction: t });

                await CashFlow.create({
                    user_id: user.id,
                    relation: user.relation,
                    wallet_type: 2, // 余额
                    model: 'ExecutionDisburmentPackageHistory',
                    type: '申购执行发放方案',
                    amount: actualDisburmentAmount,
                    before_amount: user.balance,
                    after_amount: Number(user.balance) - actualDisburmentAmount,
                    flow_status: 'OUT',
                    desc: '扣除对应执行发放金额'
                }, { transaction: t });

                userUpdates.balance = Number(user.balance) - actualDisburmentAmount;
                await User.update(userUpdates, { where: { id: userId }, transaction: t });

                await gPackage.increment({ total_quantity: -1 }, { transaction: t });
                if (gPackage.total_quantity - 1 <= 0) {
                    await gPackage.update({ status: 3, total_quantity: 0 }, { transaction: t }); // sold out
                }

                if (securityCoupon) {
                    await securityCoupon.update({ is_used: true }, { transaction: t });
                }

                await t.commit();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '申购成功', {});

            } catch (error) {
                console.log(error);
                await t.rollback();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '申购失败', {}); 
            }
        } catch (error) {
            errLogger(`[BUY_EXECUTION_DISBURMENT_PACKAGE][${req.user_id}]: ${error.stack}`);
            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    EXECUTION_DISBURMENT_PACKAGE_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            const { rows, count } = await ExecutionDisburmentPackageHistory.findAndCountAll({
                include: {
                    model: ExecutionDisburmentPackage,
                    as: 'package',
                    attributes: ['id', 'product_name']
                },
                where: { 
                    user_id: userId,
                },
                attributes: ['id', 'price', 'disburment_amount', 'description', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[EXECUTION_DISBURMENT_PACKAGE_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    EXECUTION_CONFIRMATION_PACKAGE = async (req, res) => {
        try {
            let package_description = await this.redisHelper.getValue('execution_confirmation_description');
            if (!package_description) {
                const conf = await Config.findOne({ where: { type: 'execution_confirmation_description' } });
                package_description = conf ? conf.val : '';
                await this.redisHelper.setValue('execution_confirmation_description', package_description);
            }
            let package_period = await this.redisHelper.getValue('execution_confirmation_period');
            if (!package_period) {
                const conf = await Config.findOne({ where: { type: 'execution_confirmation_period' } });
                package_period = conf ? conf.val : '';
                await this.redisHelper.setValue('execution_confirmation_period', package_period);
            }
            let package_apply_fee = await this.redisHelper.getValue('execution_confirmation_apply_fee');
            if (!package_apply_fee) {
                const conf = await Config.findOne({ where: { type: 'execution_confirmation_apply_fee' } });
                package_apply_fee = conf ? conf.val : '';
                await this.redisHelper.setValue('execution_confirmation_apply_fee', package_apply_fee);
            }

            const userId = req.user_id;
            const verifiedHistory = await AccountSecurityVerificationHistory.findOne({
                where: {
                    user_id: userId
                },
                attributes: {
                    exclude: ['relation', 'user_id', 'createdAt', 'updatedAt']
                }
            });

            const disburmentAmount = await ExecutionDisburmentPackageHistory.sum('disburment_amount', {
                where: {
                    user_id: userId,
                    remark: {
                        [Op.ne]: '执行发放金额转入资产宝'
                    },
                    is_finished: false
                }
            }) || 0;

            const data = {
                description: package_description,
                period: package_period,
                disburment_amount: Number(Number(disburmentAmount || 0).toFixed(2)),
                apply_fee: package_apply_fee,
                verified_history: verifiedHistory
            }
            return MyResponse(res, this.ResCode.SUCCESS.code, true, this.ResCode.SUCCESS.msg, data);
        } catch (error) {
            errLogger(`[EXECUTION_CONFIRMATION_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    EXECUTION_CONFIRMATION_PACKAGE_PAY = async (req, res) => {
        const lockKey = `lock:buy-execution-confirmation:${req.ip}`;
        let redisLocked = false;
        const PROCESSING_KEY = `execution_confirmation_processing_${req.user_id}`;
        try {
            let buyOnOff = await this.redisHelper.getValue('buy_product_on_off');
            if (!buyOnOff) {
                const conf = await Config.findOne({ where: { type: 'buy_product_on_off' }, attributes: ['val'] });
                buyOnOff = conf ? Number(conf.val) : 0;
            }
            if (Number(buyOnOff) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂不可用', {});
            }

            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 120); // 2 minutes

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            let openPeriod = await this.redisHelper.getValue('execution_confirmation_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'execution_confirmation_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('execution_confirmation_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `执行确认购买时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }                 
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `执行确认购买时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }

            const userId = req.user_id;
            const isAccountVerified = await AccountSecurityVerificationHistory.findOne({
                where: {
                    user_id: userId,
                    verify_status: 1 // 已核查
                },
                attributes: ['id'],
                useMaster: true
            });
            if (!isAccountVerified) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请先完成账户安全核查，方可申请执行发放', {});
            }

            const disburmentAmount = await ExecutionDisburmentPackageHistory.sum('disburment_amount', {
                where: {
                    user_id: userId,
                    remark: {
                        [Op.ne]: '执行发放金额转入资产宝'
                    },
                    is_finished: false
                }
            }) || 0;
            if (disburmentAmount <= 0) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '暂无可执行发放金额', {});
            }

            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'payment_password', 'initial_buy_product_date'],
                useMaster: true
            });
            if (!user.kyc) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            let package_apply_fee = await this.redisHelper.getValue('execution_confirmation_apply_fee');
            if (!package_apply_fee) {
                const conf = await Config.findOne({ where: { type: 'execution_confirmation_apply_fee' } });
                package_apply_fee = conf ? conf.val : '';
                await this.redisHelper.setValue('execution_confirmation_apply_fee', package_apply_fee);
            }

            const executionCoupon = await ExecutionDisburmentCouponHistory.findOne({
                where: {
                    user_id: userId,
                    is_used: false
                },
                attributes: ['id', 'price']
            });

            let reserveAmount = Number(package_apply_fee || 500);
            if (executionCoupon) {
                reserveAmount = reserveAmount > executionCoupon.price ? reserveAmount - executionCoupon.price : 0;
            }
            if (Number(user.reserve_fund) < reserveAmount) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }

            const t = await db.transaction();
            try {
                const ExecutionDisburmentHistory = await ExecutionDisburmentPackageHistory.findAll({
                    where: {
                        user_id: userId,
                        is_finished: false
                    },
                    attributes: ['id', 'disburment_amount']
                }, { transaction: t });
                if (ExecutionDisburmentHistory.length === 0) {
                    throw new Error('没有未完成的执行发放记录');
                }

                if (reserveAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 1,
                        model: 'ExecutionConfirmationHistory',
                        type: `申请执行确认`,
                        amount: reserveAmount,
                        before_amount: Number(user.reserve_fund),
                        after_amount: Number(user.reserve_fund) - reserveAmount,
                        flow_status: 'OUT',
                    }, { transaction: t });
                }

                const userUpdates = { reserve_fund: Number(user.reserve_fund) - reserveAmount };
                if (!user.initial_buy_product_date) {
                    userUpdates.initial_buy_product_date = new Date();
                }
                await User.update(userUpdates, { where: { id: userId }, transaction: t });

                const confirm = await ExecutionConfirmationHistory.create({
                    relation: user.relation,
                    user_id: userId,
                    apply_fee: reserveAmount,
                    description: executionCoupon ? `使用${Number(executionCoupon.price)}元执行抵用券 ID: ${executionCoupon.id}` : null
                }, { transaction: t });

                let totalDisburmentAmount = 0;
                let disburmentIds = [];
                for (const disburment of ExecutionDisburmentHistory) {
                    totalDisburmentAmount += Number(disburment.disburment_amount);
                    disburmentIds.push(disburment.id);
                    await disburment.update({ is_finished: true, remark: `执行确认记录 ID: ${confirm.id}` }, { transaction: t });
                }
                await confirm.update({
                    disburment_amount: totalDisburmentAmount,
                    remark: `执行发放记录 ID: ${JSON.stringify(disburmentIds)}`
                }, { transaction: t });

                await AccountSecurityVerificationHistory.update(
                    { user_can_edit: false },
                    { where: { user_id: userId }, transaction: t }
                );

                if (executionCoupon) {
                    await executionCoupon.update({ is_used: true }, { transaction: t });
                }

                await t.commit();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '操作成功', {});
            } catch (error) {
                await t.rollback();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, error.message ? error.message : '操作失败', {});
            }
        } catch (error) {
            errLogger(`[EXECUTION_CONFIRMATION_PACKAGE_PAY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    EXECUTION_CONFIRMATION_PACKAGE_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            const { rows, count } = await ExecutionConfirmationHistory.findAndCountAll({
                where: { 
                    user_id: userId,
                },
                attributes: ['id', 'apply_fee', 'disburment_amount', 'description', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[EXECUTION_CONFIRMATION_PACKAGE_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    EDIT_ACCOUNT_SECURITY_VERTIFICATION = async (req, res) => {
        try {
            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            const userId = req.user_id;
            const verifiedHistory = await AccountSecurityVerificationHistory.findOne({
                where: {
                    user_id: userId
                },
                order: [['id', 'DESC']],
            });
            if (!verifiedHistory) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '暂无核查记录', {});
            }

            await verifiedHistory.update(req.body);
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '操作成功', {});
        } catch (error) {
            errLogger(`[EDIT_ACCOUNT_SECURITY_VERTIFICATION][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    GET_EXECUTION_DISBURMENT_COUPON = async (req, res) => {
        const lockKey = `lock::execution-disburment-coupon:${req.ip}`;
        let redisLocked = false;
        const PROCESSING_KEY = `execution-disburment-coupon_processing_${req.user_id}`

        try {
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 60); // 1 minute

            const history = await ExecutionDisburmentPackageHistory.findOne({
                where: { user_id: req.user_id },
                attributes: ['id']
            });
            if (!history) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您好，请先完成“执行发放方案”申请，完成后即可领取！', {});
            }

            const coupon = await ExecutionDisburmentCouponHistory.findOne({
                where: {
                    user_id: req.user_id
                },
                order: [['id', 'DESC']],
            });
            if (coupon) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '已领取过抵用券', {});
            }

            const userId = req.user_id;
            const user = await User.findByPk(userId, { attributes: ['id', 'relation'] });
            await ExecutionDisburmentCouponHistory.create({
                relation: user.relation,
                user_id: userId,
                price: 200
            });

            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '领取成功', {});
        } catch (error) {
            errLogger(`[GET_EXECUTION_DISBURMENT_COUPON][${req.user_id}]: ${error.stack}`);
            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    SECURITY_EXECUTION_COUPON_HISTORY = async (req, res) => {
        try {
            const securityCoupon = await AccountSecurityVerificationCouponHistory.findOne({
                where: {
                    user_id: req.user_id
                },
                order: [['id', 'DESC']],
            });

            const executionCoupon = await ExecutionDisburmentCouponHistory.findOne({
                where: {
                    user_id: req.user_id
                },
                order: [['id', 'DESC']],
            });

            const data = {
                account_security_verification_coupon: securityCoupon,
                execution_disburment_coupon: executionCoupon
            }
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取成功', data);
        } catch (error) {
            errLogger(`[SECURITY_EXECUTION_COUPON_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    BONUS_SHARED_PACKAGE = async (req, res) => {
        try {
            let packages = await this.redisHelper.getValue('bonus_shared_packages');
            if (packages) {
                packages = JSON.parse(packages);
            } else {
                packages = await BonusSharedPackage.findAll({
                    where: {
                        status: {
                            [Op.ne]: 2
                        }
                    },
                    useMaster: true
                });
                await this.redisHelper.setValue('bonus_shared_packages', JSON.stringify(packages));
            }

            let package_description = await this.redisHelper.getValue('bonus_shared_package_description');
            if (!package_description) {
                const conf = await Config.findOne({ where: { type: 'shared_bonus_package_description' } });
                package_description = conf ? conf.val : '';
                await this.redisHelper.setValue('bonus_shared_package_description', package_description);
            }
            let package_period = await this.redisHelper.getValue('bonus_shared_package_period');
            if (!package_period) {
                const conf = await Config.findOne({ where: { type: 'shared_bonus_package_period' } });
                package_period = conf ? conf.val : '';
                await this.redisHelper.setValue('bonus_shared_package_period', package_period);
            }
            let release_qty = await this.redisHelper.getValue('bonus_shared_package_daily_release_qty');
            if (!release_qty) {
                const conf = await Config.findOne({ where: { type: 'shared_bonus_package_daily_release_qty' } });
                release_qty = conf ? conf.val : '';
                await this.redisHelper.setValue('bonus_shared_package_daily_release_qty', release_qty);
            }

            const data = {
                package_description: package_description,
                package_period: package_period,
                release_qty: release_qty,
                packages: packages
            }

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '成功', data);
        } catch (error) {
            errLogger(`[BONUS_SHARED_PACKAGE][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    BUY_BONUS_SHARED_PACKAGE = async (req, res) => {

        const lockKey = `lock:buy-bonus-shared-package:${req.ip}`;
        let redisLocked = false;
        const PROCESSING_KEY = `bonus_shared_package_processing_${req.user_id}`
        try {
            let buyOnOff = await this.redisHelper.getValue('buy_product_on_off');
            if (!buyOnOff) {
                const conf = await Config.findOne({ where: { type: 'buy_product_on_off' }, attributes: ['val'] });
                buyOnOff = conf ? Number(conf.val) : 0;
            }
            if (Number(buyOnOff) === 0) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '功能暂不可用', {});
            }
            
            /* ===============================
            * REDIS LOCK (ANTI FAST-CLICK)
            * =============================== */
            redisLocked = await this.redisHelper.setLock(lockKey, 1, 10);
            if (redisLocked !== 'OK') {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '操作过快，请稍后再试', {});
            }

            // processing status
            const isProcessing = await this.redisHelper.getValue(PROCESSING_KEY);
            if (isProcessing) {
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '系统繁忙，请稍后再试', {});
            }
            await this.redisHelper.setValue(PROCESSING_KEY, 1, 120); // 2 minutes

            const err = validationResult(req);
            const errors = this.commonHelper.validateForm(err);
            if (!err.isEmpty()) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.VALIDATE_FAIL.code, false, this.ResCode.VALIDATE_FAIL.msg, {}, errors);
            }

            let openPeriod = await this.redisHelper.getValue('bonus_shared_package_period');
            if (!openPeriod) {
                const conf = await Config.findOne({ where: { type: 'bonus_shared_package_period' } });
                if (conf) {
                    openPeriod = conf.val;
                    await this.redisHelper.setValue('bonus_shared_package_period', openPeriod);
                }
            }
            if (openPeriod) {
                const [start, end] = openPeriod.split('|');
                const now = moment();
                if (now.isBefore(moment(start, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `共享组织红利金购买时间未到，预计在${moment(start, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}开放`, {});
                }                 
                if (now.isAfter(moment(end, 'YYYY/MM/DD HH:mm:ss'))) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, `共享组织红利金购买时间已结束，结束时间为${moment(end, 'YYYY/MM/DD HH:mm:ss').format('YYYY年MM月DD日HH时mm分ss秒')}`, {});
                }
            }
            
            const gPackage = await BonusSharedPackage.findByPk(req.params.id, { useMaster: true });
            if (!gPackage) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.NOT_FOUND.code, false, '方案不存在', {});
            }

            if (gPackage.status === 2) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '方案已下架', {});
            }

            if (gPackage.status === 3) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '方案已售罄', {});
            }

            if (gPackage.purchase_limit === 'DAILY' && gPackage.quantity_limit > 0) {
                const historyCount = await BonusSharedPackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        createdAt: {
                            [Op.between]: [moment().startOf('day').toDate(), moment().endOf('day').toDate()]
                        },
                        price: { [Op.gt]: 0 },
                    },
                    useMaster: true
                });
                if (historyCount >= gPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '今日已购买过该方案', {});
                }
            }

            if (gPackage.purchase_limit === 'TOTAL' && gPackage.quantity_limit > 0) {
                const historyCount = await BonusSharedPackageHistory.count({
                    where: {
                        user_id: req.user_id,
                        package_id: gPackage.id,
                        price: { [Op.gt]: 0 },
                    },
                    useMaster: true
                });
                console.log(historyCount, gPackage.quantity_limit);
                if (historyCount >= gPackage.quantity_limit) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '您已经购买了该方案', {});
                }
            }

            const userId = req.user_id;
            const payment_password = req.body.payment_password;
            const user = await User.findByPk(userId, {
                include: {
                    model: UserKYC,
                    as: 'kyc',
                    attributes: ['id', 'status']
                },
                attributes: ['id', 'relation', 'reserve_fund', 'balance', 'payment_password', 'initial_buy_product_date', 'total_assets', 'daily_product_earn'],
                useMaster: true
            });
            if (!user.kyc) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '请验证实名', {});
            }
            if (user.kyc.status === 'DENIED') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证已被拒绝', {});
            }
            if (user.kyc.status === 'PENDING') {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '实名认证审核中，请稍后再试', {});
            }
            const encryptedPaymentPassword = encrypt(PASS_PREFIX + payment_password + PASS_SUFFIX, PASS_KEY, PASS_IV);
            if (encryptedPaymentPassword !== user.payment_password) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '支付密码错误', {});
            }

            let reserveAmount = Number(gPackage.price);
            let balanceAmount = 0;
            if (Number(user.reserve_fund) < Number(gPackage.price)) {
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '储备金不足', {});
            }

            let giftConfig = await this.redisHelper.getValue('economic_trade_package_gift');
            if (!giftConfig) {
                giftConfig = await Config.findOne({ where: { type: 'economic_trade_package_gift' } });
                if (!giftConfig) {
                    await this.redisHelper.deleteKey(PROCESSING_KEY);
                    return MyResponse(res, this.ResCode.BAD_REQUEST.code, false, '未配置多边经贸合作措施计划获赠规则', {});
                }
                giftConfig = giftConfig.val;
                await this.redisHelper.setValue('economic_trade_package_gift', giftConfig);
            }

            const t = await db.transaction();
            try {
                if (reserveAmount > 0) {
                    await CashFlow.create({
                        relation: user.relation,
                        user_id: userId,
                        wallet_type: 1,
                        model: 'BonusSharedPackageHistory',
                        type: `购买共享组织红利金`,
                        amount: reserveAmount,
                        before_amount: Number(user.reserve_fund),
                        after_amount: Number(user.reserve_fund) - reserveAmount,
                        flow_status: 'OUT',
                    }, { transaction: t });
                }

                const userUpdates = {
                    reserve_fund: Number(user.reserve_fund) - reserveAmount,
                };
                if (!user.initial_buy_product_date) {
                    userUpdates.initial_buy_product_date = new Date();
                }
                await User.update(userUpdates, { where: { id: userId }, transaction: t });

                const pkgHistory = [];
                if (gPackage.buy_one_get_quantity > 0) {
                    const randomNumber = this.commonHelper.randomNumber(6);

                    for (let index = 0; index <= gPackage.buy_one_get_quantity; index++) {
                        const obj = {
                            relation: user.relation,
                            user_id: user.id,
                            package_id: gPackage.id,
                            price: index === 0 ? gPackage.price : 0,
                            shared_bonus: gPackage.shared_bonus,
                            period: gPackage.period,
                            release_shared_amount_date: moment().add(Number(gPackage.period || 30), 'days').toDate(),
                            description: `Group[${userId}-${randomNumber}]: ${index + 1}`,
                        }

                        const pkgHistoryItem = await BonusSharedPackageHistory.create(obj, { transaction: t });
                        pkgHistory.push(pkgHistoryItem);
                    }
                } else {
                    const obj = {
                        relation: user.relation,
                        user_id: user.id,
                        package_id: gPackage.id,
                        price: gPackage.price,
                        shared_bonus: gPackage.shared_bonus,
                        period: gPackage.period,
                        release_shared_amount_date: moment().add(Number(gPackage.period || 30), 'days').toDate(),
                    }

                    const pkgHistoryItem = await BonusSharedPackageHistory.create(obj, { transaction: t });
                    pkgHistory.push(pkgHistoryItem);
                }

                await gPackage.increment({ total_quantity: -1 }, { transaction: t });
                if (gPackage.total_quantity - 1 <= 0) {
                    await gPackage.update({ status: 3, total_quantity: 0 }, { transaction: t }); // sold out
                }

                const bonusArr = [15, 7, 3];
                const relationArr = user.relation.split('/');
                const upLevelIds = (relationArr.slice(1, relationArr.length - 1)).reverse().slice(0, 3);
                commonLogger(`[BUY_BONUS_SHARED_PACKAGE] Bonus Settings: LV1=${15}%, LV2=${7}%, LV3=${3}%`);
                commonLogger(`[BUY_BONUS_SHARED_PACKAGE] Uplines: ${upLevelIds.join(',')}`);

                const upLevelUsers = await User.findAll({
                    where: {
                        id: { [Op.in]: upLevelIds }
                    },
                    attributes: ['id', 'relation', 'type', 'balance'],
                    transaction: t,
                });

                const bonuses = [];
                const cashFlows = [];
                for (let index = 0; index < upLevelIds.length; index++) {
                    const bonus = new Decimal(gPackage.price)
                        .times(Number(bonusArr[index]))
                        .times(0.01)
                        .toNumber();

                    if (bonus <= 0) {
                        continue;
                    }

                    const upLevelUser = upLevelUsers.find(u => u.id == upLevelIds[index]);
                    if (!upLevelUser || upLevelUser.type !== 2) { // only User type can get bonus
                        continue;
                    }
                    commonLogger(`[BUY_BONUS_SHARED_PACKAGE] Granting bonus ${bonus} to UserID: ${upLevelUser.id}`);

                    cashFlows.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        wallet_type: 2,
                        model: 'BonusSharedPackageHistory',
                        type: `下级购买共享组织红利金奖励`,
                        amount: bonus,
                        before_amount: Number(upLevelUser.balance),
                        after_amount: Number(upLevelUser.balance) + Number(bonus),
                        flow_status: 'IN',
                        description: `${gPackage.product_name}`
                    });

                    await upLevelUser.increment({ balance: bonus }, { transaction: t });

                    bonuses.push({
                        relation: upLevelUser.relation,
                        user_id: upLevelUser.id,
                        from_user_id: user.id,
                        amount: bonus,
                        package_history_id: pkgHistory[0].id
                    });
                }
                if (bonuses.length > 0) {
                    await BonusSharedPackageBonuses.bulkCreate(bonuses, { transaction: t });
                    await CashFlow.bulkCreate(cashFlows, { transaction: t });
                }

                await t.commit();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.SUCCESS.code, true, '购买成功', {});

            } catch (error) {
                console.log(error);
                await t.rollback();
                await this.redisHelper.deleteKey(PROCESSING_KEY);
                return MyResponse(res, this.ResCode.DB_ERROR.code, false, '购买失败', {}); 
            }
        } catch (error) {
            errLogger(`[BUY_BONUS_SHARED_PACKAGE][${req.user_id}]: ${error.stack}`);
            await this.redisHelper.deleteKey(PROCESSING_KEY);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {}); 
        }
    }

    BONUS_SHARED_PACKAGE_HISTORY = async (req, res) => {
        try {
            const userId = req.user_id;
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);

            const { rows, count } = await BonusSharedPackageHistory.findAndCountAll({
                include: {
                    model: BonusSharedPackage,
                    as: 'package',
                    attributes: ['id', 'product_name']
                },
                where: { 
                    user_id: userId,
                },
                attributes: ['id', 'price', 'period', 'shared_bonus', 'description', 'createdAt'],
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
            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[BONUS_SHARED_PACKAGE_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }

    BONUS_SHARED_PACKAGE_BONUS_HISTORY = async (req, res) => {
        try {
            const page = parseInt(req.query.page || 1);
            const perPage = parseInt(req.query.perPage || 10);
            const offset = this.getOffset(page, perPage);
            const userId = req.user_id;

            const { rows, count } = await BonusSharedPackageBonuses.findAndCountAll({
                include: {
                    model: User,
                    as: 'from_user',
                    attributes: ['id', 'name', 'phone_number']
                },
                where: { user_id: userId },
                attributes: ['id', 'amount', 'createdAt'],
                order: [['id', 'DESC']],
                limit: perPage,
                offset: offset,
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

            return MyResponse(res, this.ResCode.SUCCESS.code, true, '获取历史成功', data);
        } catch (error) {
            errLogger(`[BONUS_SHARED_PACKAGE_BONUS_HISTORY][${req.user_id}]: ${error.stack}`);
            return MyResponse(res, this.ResCode.SERVER_ERROR.code, false, this.ResCode.SERVER_ERROR.msg, {});
        }
    }
}

module.exports = Controller;