// models/index.js
const db = require('../connections/Mysql');

const Role = require('./Role');
const Permission = require('./Permission');
const Config = require('./Config');
const Rank = require('./Rank');
const User = require('./User');
const Allowance = require('./Allowance');
const Impeachment = require('./Impeachment');
const PaymentMethod = require('./PaymentMethod');
const UserKYC = require('./UserKYC');
const News = require('./News');
const Certificate = require('./Certificate');
const UserCertificate = require('./UserCertificate');
const Information = require('./Information');
const Notification = require('./Notification');
const ReadNotification = require('./ReadNotification');
const SpecificUserNotification = require('./SpecificUserNotification');
const RewardType = require('./RewardType');
const RewardRecord = require('./RewardRecord');
const Ticket = require('./Ticket');
const TicketRecord = require('./TicketRecord');
const InheritOwner = require('./InheritOwner');
const DepositMerchant = require('./DepositMerchant');
const MerchantChannel = require('./MerchantChannel');
const Deposit = require('./Deposit');
const Withdraw = require('./Withdraw');
const WithdrawMerchant = require('./WithdrawMerchant');
const WithdrawMerchantChannel = require('./WithdrawMerchantChannel');
const Transfer = require('./Transfer');
const Interest = require('./Interest');
const MasonicFund = require('./MasonicFund');
const MasonicFundHistory = require('./MasonicFundHistory');
const TempMasonicFundHistory = require('./TempMasonicFundHistory');
const AdminLog = require('./AdminLog');
const UserBonus = require('./UserBonus');
const UserRankPoint = require('./UserRankPoint');
const GoldPrice = require('./GoldPrice');
const UserGoldPrice = require('./UserGoldPrice');
const Banner = require('./Banner');
const UserLog = require('./UserLog');
const GoldInterest = require('./GoldInterest');
const NewsLikes = require('./NewsLikes');
const NewsReports = require('./NewsReports');
const RankHistory = require('./RankHistory')
const RedemptCode = require('./RedemptCode');
const UserSpringFestivalCheckIn = require('./UserSpringFestivalCheckIn');
const UserSpringFestivalCheckInLog = require('./UserSpringFestivalCheckInLog');
const SpringWhiteList = require('./SpringWhiteList');
const GoldPackageHistory = require('./GoldPackageHistory');
const GoldPackageBonuses = require('./GoldPackageBonuses');
const GoldPackageReturn = require('./GoldPackageReturn');
const GoldPackageRepurchase = require('./GoldPackageRepurchase');
const GoldPlanCheckIn = require('./GoldPlanCheckIn');
const BalanceTransfer = require('./BalanceTransfer');
const MasonicPackage = require('./MasonicPackage');
const MasonicPackageHistory = require('./MasonicPackageHistory');
const MasonicPackageBonuses = require('./MasonicPackageBonuses');
const MasonicPackageEarn = require('./MasonicPackageEarn');
const GoldCouponTemp = require('./GoldCouponTemp');
const FederalReserveGoldPackage = require('./FederalReserveGoldPackage');
const FederalReserveGoldPackageHistory = require('./FederalReserveGoldPackageHistory');
const FederalReserveGoldPackageBonuses = require('./FederalReserveGoldPackageBonuses');
const FederalReserveGoldPackageEarn = require('./FederalReserveGoldPackageEarn');
const PolicyPackage = require('./PolicyPackage');
const PolicyPackageHistory = require('./PolicyPackageHistory');
const PolicyPackageBonuses = require('./PolicyPackageBonuses');
const PolicyPackageEarn = require('./PolicyPackageEarn');
const ShanghaiCooperation = require('./ShanghaiCooperation');
const ShanghaiCooperationHistory = require('./ShanghaiCooperationHistory');
const ShanghaiCooperationBonuses = require('./ShanghaiCooperationBonuses');
const ShanghaiCooperationEarn = require('./ShanghaiCooperationEarn');
const CashFlow = require('./CashFlow');
const Meeting = require('./Meeting');
const AttendedMeeting = require('./AttendedMeeting');
const AuthorizeLetter = require('./AuthorizeLetter');
const AuthorizeLetterHistory = require('./AuthorizeLetterHistory');
const GoldAppreciationPackage = require('./GoldAppreciationPackage');
const GoldAppreciationPackageHistory = require('./GoldAppreciationPackageHistory');
const GoldAppreciationPackageBonuses = require('./GoldAppreciationPackageBonuses');
const GoldAppreciationPackageEarn = require('./GoldAppreciationPackageEarn');
const GoldAppreciationPackageFragment = require('./GoldAppreciationPackageFragment');
const PersonalReservePackage = require('./PersonalReservePackage');
const PersonalReservePackageHistory = require('./PersonalReservePackageHistory');
const PersonalReservePackageBonuses = require('./PersonalReservePackageBonuses');
const PersonalReservePackageEarn = require('./PersonalReservePackageEarn');
const AssetEarnHistory = require('./AssetEarnHistory');
const AssetDistributionPackage = require('./AssetDistributionPackage');
const AssetDistributionPackageHistory = require('./AssetDistributionPackageHistory');
const AssetDistributionPackageBonuses = require('./AssetDistributionPackageBonuses');
const AssetDistributionPackageEarn = require('./AssetDistributionPackageEarn');
const AssetEarnPackage = require('./AssetEarnPackage');
const AssetEarnPackageHistory = require('./AssetEarnPackageHistory');
const AssetEarnPackageBonuses = require('./AssetEarnPackageBonuses');
const AssetEarnPackageEarn = require('./AssetEarnPackageEarn');
const AssetDailyReleasePackage = require('./AssetDailyReleasePackage');
const AssetDailyReleasePackageHistory = require('./AssetDailyReleasePackageHistory');
const AssetDailyReleasePackageBonuses = require('./AssetDailyReleasePackageBonuses');
const AssetDailyReleasePackageEarn = require('./AssetDailyReleasePackageEarn');
const AssetDailyReleaseExtraPackageTemp = require('./AssetDailyReleaseExtraPackageTemp');
const AssetDistributionGroupHistory = require('./AssetDistributionGroupHistory');
const SCOInterbankPackage = require('./SCOInterbankPackage');
const SCOInterbankPackageHistory = require('./SCOInterbankPackageHistory');
const SCOInterbankPackageBonuses = require('./SCOInterbankPackageBonuses');
const SCOInterbankPackageEarn = require('./SCOInterbankPackageEarn');
const ApprovalFundPackage = require('./ApprovalFundPackage');
const ApprovalFundPackageHistory = require('./ApprovalFundPackageHistory');
const ApprovalFundPackageBonuses = require('./ApprovalFundPackageBonuses');
const AllocationAuthPackage = require('./AllocationAuthPackage');
const AllocationAuthPackageHistory = require('./AllocationAuthPackageHistory');
const AllocationAuthPackageBonuses = require('./AllocationAuthPackageBonuses');
const AllocationAuthBankInfo = require('./AllocationAuthBankInfo');
const PriorityQueueingPackage = require('./PriorityQueueingPackage');
const PriorityQueueingPackageHistory = require('./PriorityQueueingPackageHistory');
const PriorityQueueingPackageBonuses = require('./PriorityQueueingPackageBonuses');
const SharingPlanPackage = require('./SharingPlanPackage');
const SharingPlanPackageHistory = require('./SharingPlanPackageHistory');
const SharingPlanPackageEarn = require('./SharingPlanPackageEarn');
const SharingPlanPackageBonuses = require('./SharingPlanPackageBonuses');
const NewChapterPackage = require('./NewChapterPackage');
const NewChapterPackageHistory = require('./NewChapterPackageHistory');
const NewChapterPackageEarn = require('./NewChapterPackageEarn');
const NewChapterPackageBonuses = require('./NewChapterPackageBonuses');
const SharedHomePackage = require('./SharedHomePackage');
const SharedHomePackageHistory = require('./SharedHomePackageHistory');
const SharedHomePackageEarn = require('./SharedHomePackageEarn');
const SharedHomePackageBonuses = require('./SharedHomePackageBonuses');
const ConnectivityThemePackage = require('./ConnectivityThemePackage');
const ConnectivityThemePackageHistory = require('./ConnectivityThemePackageHistory');
const ConnectivityThemePackageEarn = require('./ConnectivityThemePackageEarn');
const ConnectivityThemePackageBonuses = require('./ConnectivityThemePackageBonuses');
const StrategyContributionPackage = require('./StrategyContributionPackage');
const StrategyContributionPackageHistory = require('./StrategyContributionPackageHistory');
const StrategyContributionPackageEarn = require('./StrategyContributionPackageEarn');
const StrategyContributionPackageBonuses = require('./StrategyContributionPackageBonuses');
const EconomicTradePackage = require('./EconomicTradePackage');
const EconomicTradePackageHistory = require('./EconomicTradePackageHistory');
const EconomicTradePackageEarn = require('./EconomicTradePackageEarn');
const EconomicTradePackageBonuses = require('./EconomicTradePackageBonuses');
const PovertyReductionPackage = require('./PovertyReductionPackage');
const PovertyReductionPackageHistory = require('./PovertyReductionPackageHistory');
const PovertyReductionPackageEarn = require('./PovertyReductionPackageEarn');
const PovertyReductionPackageBonuses = require('./PovertyReductionPackageBonuses');
const AccountSecurityVerificationHistory = require('./AccountSecurityVerificationHistory');
const AccountSecurityVerificationPaidHistory = require('./AccountSecurityVerificationPaidHistory');
const ExecutionDisburmentPackage = require('./ExecutionDisburmentPackage');
const ExecutionDisburmentPackageHistory = require('./ExecutionDisburmentPackageHistory');
const ExecutionConfirmationHistory = require('./ExecutionConfirmationHistory');
const AccountSecurityVerificationCouponHistory = require('./AccountSecurityVerificationCouponHistory');
const ExecutionDisburmentCouponHistory = require('./ExecutionDisburmentCouponHistory');
const BonusSharedPackage = require('./BonusSharedPackage');
const BonusSharedPackageHistory = require('./BonusSharedPackageHistory');
const BonusSharedPackageBonuses = require('./BonusSharedPackageBonuses');

// ========== Role ↔️ Permission ========== 
Role.belongsToMany(Permission, { as: 'permissions', through: 'role_has_permissions', foreignKey: 'RoleId' });
Permission.belongsToMany(Role, { through: 'role_has_permissions', foreignKey: 'PermissionId' });

// Admin ↔️ Role
User.belongsToMany(Role, { as: 'roles', through: 'admin_has_roles', foreignKey: 'AdminId' });
Role.belongsToMany(User, { through: 'admin_has_roles', foreignKey: 'RoleId' });

// ========== USER ↔️ USER (1:1) ==========
User.belongsTo(User, { foreignKey: 'parent_id', as: 'parent' });
User.belongsTo(User, { foreignKey: 'top_account_id', as: 'top_account' });

// ========== RANK ↔️ USER (1:1) ==========
Rank.hasMany(User, { foreignKey: 'rank_id', as: 'users' });
Rank.hasMany(Allowance, { foreignKey: 'rank_id', as: 'allowances' });
User.belongsTo(Rank, { foreignKey: 'rank_id', as: 'rank' });
Allowance.belongsTo(Rank, { foreignKey: 'rank_id', as: 'rank' });
Allowance.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// ========== RANK ↔️ USER (1:N) ==========
Rank.hasMany(RankHistory, { foreignKey: 'rank_id', as: 'rank_histories' });
User.hasMany(RankHistory, { foreignKey: 'user_id', as: 'rank_histories' });
RankHistory.belongsTo(Rank, { foreignKey: 'rank_id', as: 'rank' });
RankHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// ========== USER ↔️ IMPEACHMENT (1:1) ==========
User.hasMany(Impeachment, { foreignKey: 'parent_id', as: 'parent_impeachments', onDelete: 'CASCADE' });
User.hasMany(Impeachment, { foreignKey: 'child_id', as: 'child_impeachments', onDelete: 'CASCADE' });
Impeachment.belongsTo(User, { foreignKey: 'parent_id', as: 'parent', onDelete: 'CASCADE' });
Impeachment.belongsTo(User, { foreignKey: 'child_id', as: 'child', onDelete: 'CASCADE' });

// ========== USER ↔️ KYC (1:1) ==========
User.hasOne(UserKYC, { foreignKey: 'user_id', as: 'kyc', onDelete: 'CASCADE' });
UserKYC.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ PAYMENT_METHOD (1:1) ==========
User.hasOne(PaymentMethod, { foreignKey: 'user_id', as: 'payment_method', onDelete: 'CASCADE' });
PaymentMethod.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ CERTIFICATE (1:N) ==========
User.hasMany(UserCertificate, { foreignKey: 'user_id', as: 'certificates', onDelete: 'CASCADE' });
Certificate.hasMany(UserCertificate, { foreignKey: 'certificate_id', as: 'user_certificates', onDelete: 'CASCADE' });
UserCertificate.belongsTo(Certificate, { foreignKey: 'certificate_id', as: 'certificate', onDelete: 'CASCADE' });
UserCertificate.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ NOTIFICATION (1:N) ==========
Notification.hasMany(ReadNotification, { foreignKey: 'notification_id', as: 'read_notifications', onDelete: 'CASCADE' });
ReadNotification.belongsTo(Notification, { foreignKey: 'notification_id', as: 'notification', onDelete: 'CASCADE' });

Notification.hasMany(SpecificUserNotification, { foreignKey: 'notification_id', as: 'specific_notifications', onDelete: 'CASCADE' });
SpecificUserNotification.belongsTo(Notification, { foreignKey: 'notification_id', as: 'notification', onDelete: 'CASCADE' });

// ========== USER ↔️ REWARD_RECORD (1:N) ==========
User.hasMany(RewardRecord, { foreignKey: 'user_id', as: 'reward_records', onDelete: 'CASCADE' });
RewardRecord.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
RewardType.hasMany(RewardRecord, { foreignKey: 'reward_id', as: 'reward_records' });
RewardRecord.belongsTo(RewardType, { foreignKey: 'reward_id', as: 'reward_type' });

// ========== USER ↔️ TICKET (1:N) ==========
User.hasMany(TicketRecord, { foreignKey: 'user_id', as: 'tickets', onDelete: 'CASCADE' });
Ticket.hasMany(TicketRecord, { foreignKey: 'ticket_id', as: 'tickets', onDelete: 'CASCADE' })
TicketRecord.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
TicketRecord.belongsTo(Ticket, { foreignKey: 'ticket_id', as: 'ticket', onDelete: 'CASCADE' });

// ========== USER ↔️ INHERIT_OWNER (1:N) ==========
User.hasOne(InheritOwner, { foreignKey: 'user_id', as: 'inherit', onDelete: 'CASCADE' });
InheritOwner.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ DEPOSIT (1:N) ==========
User.hasMany(Deposit, { foreignKey: 'user_id', as: 'deposits', onDelete: 'CASCADE' });
Deposit.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========= DEPOSIT_MERCHANT ↔️ DEPOSIT (1:N) ==========
DepositMerchant.hasMany(Deposit, { foreignKey: 'deposit_merchant_id', as: 'deposits', onDelete: 'CASCADE' });
Deposit.belongsTo(DepositMerchant, { foreignKey: 'deposit_merchant_id', as: 'deposit_merchant', onDelete: 'CASCADE' });
MerchantChannel.belongsTo(DepositMerchant, { foreignKey: 'deposit_merchant_id', as: 'deposit_merchant', onDelete: 'CASCADE' });
DepositMerchant.hasMany(MerchantChannel, { foreignKey: 'deposit_merchant_id', as: 'channels', onDelete: 'CASCADE' });

// ======== WITHDRAW_MERCHANT ↔️ WITHDRAW (1:N) ==========
WithdrawMerchant.hasMany(Withdraw, { foreignKey: 'withdraw_merchant_id', as: 'withdraws', onDelete: 'CASCADE' });
Withdraw.belongsTo(WithdrawMerchant, { foreignKey: 'withdraw_merchant_id', as: 'withdraw_merchant', onDelete: 'CASCADE' });
WithdrawMerchant.hasMany(WithdrawMerchantChannel, { foreignKey: 'withdraw_merchant_id', as: 'channels', onDelete: 'CASCADE' });
WithdrawMerchantChannel.belongsTo(WithdrawMerchant, { foreignKey: 'withdraw_merchant_id', as: 'withdraw_merchant', onDelete: 'CASCADE' });

// ========== USER ↔️ WITHDRAW (1:N) ==========
User.hasMany(Withdraw, { foreignKey: 'user_id', as: 'withdraws', onDelete: 'CASCADE' });
Withdraw.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ TRANSFER (1:N) ==========
User.hasMany(Transfer, { foreignKey: 'user_id', as: 'transfers', onDelete: 'CASCADE' });
Transfer.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ INTEREST (1:N) ==========
User.hasMany(Interest, { foreignKey: 'user_id', as: 'interests', onDelete: 'CASCADE' });
Interest.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ GOLD_INTEREST (1:N) ==========
User.hasMany(GoldInterest, { foreignKey: 'user_id', as: 'gold_interests', onDelete: 'CASCADE' });
GoldInterest.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ MasonicFundHistory (1:N) ==========
User.hasMany(MasonicFundHistory, { foreignKey: 'user_id', as: 'funds', onDelete: 'CASCADE' });
MasonicFundHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ ADMIN_LOG (1:N) ==========
User.hasMany(AdminLog, { foreignKey: 'admin_id', as: 'logs', onDelete: 'CASCADE' });
AdminLog.belongsTo(User, { foreignKey: 'admin_id', as: 'admin', onDelete: 'CASCADE' });

// ========== USER ↔️ BONUS (1:N) ==========
User.hasMany(UserBonus, { foreignKey: 'user_id', as: 'bonuses', onDelete: 'CASCADE' });
UserBonus.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
UserBonus.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });

// ========== USER ↔️ RANK_POINT (1:N) ==========
User.hasMany(UserRankPoint, { foreignKey: 'from', as: 'from_points', onDelete: 'CASCADE' });
User.hasMany(UserRankPoint, { foreignKey: 'to', as: 'to_points', onDelete: 'CASCADE' });
UserRankPoint.belongsTo(User, { foreignKey: 'from', as: 'from_user', onDelete: 'CASCADE' });
UserRankPoint.belongsTo(User, { foreignKey: 'to', as: 'to_user', onDelete: 'CASCADE' });

// ========== USER ↔️ USER_GOLD_PRICE (1:N) ==========
User.hasMany(UserGoldPrice, { foreignKey: 'user_id', as: 'gold_prices', onDelete: 'CASCADE' });
UserGoldPrice.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ USER_LOG (1:N) ==========
User.hasMany(UserLog, { foreignKey: 'user_id', as: 'userlogs', onDelete: 'CASCADE' });
UserLog.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ NEWS (1:N) ==========
// User -> News
User.hasMany(News, { foreignKey: 'user_id', as: 'news', onDelete: 'CASCADE' });
News.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
// News -> NewsLikes
News.hasMany(NewsLikes, { foreignKey: 'news_id', as: 'likes', onDelete: 'CASCADE', hooks: true });
NewsLikes.belongsTo(News, { foreignKey: 'news_id', as: 'news', onDelete: 'CASCADE' });
// User -> NewsLikes
User.hasMany(NewsLikes, { foreignKey: 'user_id', as: 'liked_news', onDelete: 'CASCADE', hooks: true });
NewsLikes.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
// News -> NewsReports
News.hasMany(NewsReports, { foreignKey: 'news_id', as: 'reports', onDelete: 'CASCADE', hooks: true });
NewsReports.belongsTo(News, { foreignKey: 'news_id', as: 'news', onDelete: 'CASCADE' });
// User -> NewsReports
User.hasMany(NewsReports, { foreignKey: 'user_id', as: 'reported_news', onDelete: 'CASCADE', hooks: true });
NewsReports.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ REDEMPT_CODE (1:N) ==========
User.hasMany(RedemptCode, { foreignKey: 'user_id', as: 'redempt_codes', onDelete: 'CASCADE' });
RedemptCode.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========= USER ↔️ SPRING_FESTIVAL_CHECK_IN (1:N) ==========
User.hasOne(UserSpringFestivalCheckIn, { foreignKey: 'user_id', as: 'spring_festival_checks', onDelete: 'CASCADE' });
UserSpringFestivalCheckIn.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ======== USER ↔️ SPRING_FESTIVAL_CHECK_IN_LOG (1:N) ==========
User.hasMany(UserSpringFestivalCheckInLog, { foreignKey: 'user_id', as: 'spring_festival_checkin_logs', onDelete: 'CASCADE' });
UserSpringFestivalCheckInLog.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ======== USER ↔️ SPRING_WHITE_LIST ==========
User.hasOne(SpringWhiteList, { foreignKey: 'user_id', as: 'spring_white_list', onDelete: 'CASCADE' });
SpringWhiteList.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ GOLD_PACKAGE_HISTORY (1:N) ==========
User.hasMany(GoldPackageHistory, { foreignKey: 'user_id', as: 'gold_package_histories', onDelete: 'CASCADE' });
GoldPackageHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ GOLD_PACKAGE_BONUSES (1:N) ==========
User.hasMany(GoldPackageBonuses, { foreignKey: 'user_id', as: 'gold_package_bonuses', onDelete: 'CASCADE' });
GoldPackageBonuses.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
GoldPackageBonuses.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });

// ========== USER ↔️ GOLD_PACKAGE_RETURN (1:N) ==========
User.hasMany(GoldPackageReturn, { foreignKey: 'user_id', as: 'gold_package_returns', onDelete: 'CASCADE' });
GoldPackageReturn.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
GoldPackageReturn.belongsTo(GoldPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========= USER ↔️ GOLD_PACKAGE_REPURCHASE (1:N) ==========
User.hasMany(GoldPackageRepurchase, { foreignKey: 'user_id', as: 'gold_package_repurchase', onDelete: 'CASCADE' });
GoldPackageRepurchase.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========= USER ↔️ GOLD_PLAN_CHECK_IN (1:N) ==========
User.hasMany(GoldPlanCheckIn, { foreignKey: 'user_id', as: 'gold_plan_check_ins', onDelete: 'CASCADE' });
GoldPlanCheckIn.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ BALANCE_TRANSFER (1:N) ==========
User.hasMany(BalanceTransfer, { foreignKey: 'from_user', as: 'sent_transfers', onDelete: 'CASCADE' });
BalanceTransfer.belongsTo(User, { foreignKey: 'from_user', as: 'from', onDelete: 'CASCADE' });
User.hasMany(BalanceTransfer, { foreignKey: 'to_user', as: 'received_transfers', onDelete: 'CASCADE' });
BalanceTransfer.belongsTo(User, { foreignKey: 'to_user', as: 'to', onDelete: 'CASCADE' });

// ========== USER ↔️ MASONIC_PACKAGE_HISTORY (1:N) ==========
User.hasMany(MasonicPackageHistory, { foreignKey: 'user_id', as: 'masonic_package_histories', onDelete: 'CASCADE' });
MasonicPackageHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ======== MASONIC_PACKAGE ↔️ MASONIC_PACKAGE_HISTORY (1:N) ==========
MasonicPackage.hasMany(MasonicPackageHistory, { foreignKey: 'package_id', as: 'histories', onDelete: 'CASCADE' });
MasonicPackageHistory.belongsTo(MasonicPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== USER ↔️ MASONIC_PACKAGE_BONUSES (1:N) ==========
User.hasMany(MasonicPackageBonuses, { foreignKey: 'user_id', as: 'masonic_package_bonuses', onDelete: 'CASCADE' });
MasonicPackageBonuses.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
MasonicPackageBonuses.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });

// ========== MASONIC_PACKAGE_HISTORY ↔️ MASONIC_PACKAGE_BONUSES (1:N) ==========
MasonicPackageHistory.hasMany(MasonicPackageBonuses, { foreignKey: 'package_history_id', as: 'bonuses', onDelete: 'CASCADE' });
MasonicPackageBonuses.belongsTo(MasonicPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== USER ↔️ MASONIC_PACKAGE_EARN (1:N) ==========
User.hasMany(MasonicPackageEarn, { foreignKey: 'user_id', as: 'masonic_package_earn', onDelete: 'CASCADE' });
MasonicPackageEarn.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== MASONIC_PACKAGE_HISTORY ↔️ MASONIC_PACKAGE_EARN (1:N) ==========
MasonicPackageHistory.hasMany(MasonicPackageEarn, { foreignKey: 'package_history_id', as: 'earns', onDelete: 'CASCADE' });
MasonicPackageEarn.belongsTo(MasonicPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== MASONIC_PACKAGE ↔️ MASONIC_PACKAGE_EARN (1:N) ==========
MasonicPackage.hasMany(MasonicPackageEarn, { foreignKey: 'package_id', as: 'earns', onDelete: 'CASCADE' });
MasonicPackageEarn.belongsTo(MasonicPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== GoldCouponTemp ↔️ User (1:N) ==========
User.hasMany(GoldCouponTemp, { foreignKey: 'user_id', as: 'gold_coupon_temps', onDelete: 'CASCADE' });
GoldCouponTemp.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== FEDERAL_RESERVE_GOLD_PACKAGE ↔️ FEDERAL_RESERVE_GOLD_PACKAGE_HISTORY (1:N) ==========
FederalReserveGoldPackage.hasMany(FederalReserveGoldPackageHistory, { foreignKey: 'package_id', as: 'histories', onDelete: 'CASCADE' });
FederalReserveGoldPackageHistory.belongsTo(FederalReserveGoldPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== USER ↔️ FEDERAL_RESERVE_GOLD_PACKAGE_HISTORY (1:N) ==========
User.hasMany(FederalReserveGoldPackageHistory, { foreignKey: 'user_id', as: 'federal_reserve_gold_package_histories', onDelete: 'CASCADE' });
FederalReserveGoldPackageHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ FEDERAL_RESERVE_GOLD_PACKAGE_BONUSES (1:N) ==========
User.hasMany(FederalReserveGoldPackageBonuses, { foreignKey: 'user_id', as: 'federal_reserve_gold_package_bonuses', onDelete: 'CASCADE' });
FederalReserveGoldPackageBonuses.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
FederalReserveGoldPackageBonuses.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });

// ========== FEDERAL_RESERVE_GOLD_PACKAGE_HISTORY ↔️ FEDERAL_RESERVE_GOLD_PACKAGE_BONUSES (1:N) ==========
FederalReserveGoldPackageHistory.hasMany(FederalReserveGoldPackageBonuses, { foreignKey: 'package_history_id', as: 'bonuses', onDelete: 'CASCADE' });
FederalReserveGoldPackageBonuses.belongsTo(FederalReserveGoldPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== USER ↔️ FEDERAL_RESERVE_GOLD_PACKAGE_EARN (1:N) ==========
User.hasMany(FederalReserveGoldPackageEarn, { foreignKey: 'user_id', as: 'federal_reserve_gold_package_earn', onDelete: 'CASCADE' });
FederalReserveGoldPackageEarn.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== FEDERAL_RESERVE_GOLD_PACKAGE_HISTORY ↔️ FEDERAL_RESERVE_GOLD_PACKAGE_EARN (1:N) ==========
FederalReserveGoldPackageHistory.hasMany(FederalReserveGoldPackageEarn, { foreignKey: 'package_history_id', as: 'earns', onDelete: 'CASCADE' });
FederalReserveGoldPackageEarn.belongsTo(FederalReserveGoldPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== FEDERAL_RESERVE_GOLD_PACKAGE ↔️ FEDERAL_RESERVE_GOLD_PACKAGE_EARN (1:N) ==========
FederalReserveGoldPackage.hasMany(FederalReserveGoldPackageEarn, { foreignKey: 'package_id', as: 'earns', onDelete: 'CASCADE' });
FederalReserveGoldPackageEarn.belongsTo(FederalReserveGoldPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== USER ↔️ POLICY_PACKAGE_HISTORY (1:N) ==========
User.hasMany(PolicyPackageHistory, { foreignKey: 'user_id', as: 'policy_package_histories', onDelete: 'CASCADE' });
PolicyPackageHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== POLICY_PACKAGE_HISTORY ↔️ POLICY_PACKAGE_BONUSES (1:N) ==========
PolicyPackageHistory.hasMany(PolicyPackageBonuses, { foreignKey: 'package_history_id', as: 'bonuses', onDelete: 'CASCADE' });
PolicyPackageBonuses.belongsTo(PolicyPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== POLICY_PACKAGE_HISTORY ↔️ POLICY_PACKAGE_EARN (1:N) ==========
PolicyPackageHistory.hasMany(PolicyPackageEarn, { foreignKey: 'package_history_id', as: 'earns', onDelete: 'CASCADE' });
PolicyPackageEarn.belongsTo(PolicyPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== POLICY_PACKAGE ↔️ POLICY_PACKAGE_EARN (1:N) ==========
PolicyPackage.hasMany(PolicyPackageEarn, { foreignKey: 'package_id', as: 'earns', onDelete: 'CASCADE' });
PolicyPackageEarn.belongsTo(PolicyPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== POLICY_PACKAGE ↔️ POLICY_PACKAGE_HISTORY (1:N) ==========
PolicyPackage.hasMany(PolicyPackageHistory, { foreignKey: 'package_id', as: 'histories', onDelete: 'CASCADE' });
PolicyPackageHistory.belongsTo(PolicyPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== USER ↔️ POLICY_PACKAGE_BONUSES (1:N) ==========
User.hasMany(PolicyPackageBonuses, { foreignKey: 'user_id', as: 'policy_package_bonuses', onDelete: 'CASCADE' });
PolicyPackageBonuses.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
PolicyPackageBonuses.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });

// ========== USER ↔️ POLICY_PACKAGE_EARN (1:N) ==========
User.hasMany(PolicyPackageEarn, { foreignKey: 'user_id', as: 'policy_package_earn', onDelete: 'CASCADE' });
PolicyPackageEarn.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========= USER ↔️ SHANGHAI_COOPERATION_HISTORY (1:N) ==========
User.hasMany(ShanghaiCooperationHistory, { foreignKey: 'user_id', as: 'shanghai_cooperation_histories', onDelete: 'CASCADE' });
ShanghaiCooperationHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ======== SHANGHAI_COOPERATION_HISTORY ↔️ SHANGHAI_COOPERATION_BONUSES (1:N) ==========
ShanghaiCooperationHistory.hasMany(ShanghaiCooperationBonuses, { foreignKey: 'package_history_id', as: 'bonuses', onDelete: 'CASCADE' });
ShanghaiCooperationBonuses.belongsTo(ShanghaiCooperationHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ======== SHANGHAI_COOPERATION_HISTORY ↔️ SHANGHAI_COOPERATION_EARN (1:N) ==========
ShanghaiCooperationHistory.hasMany(ShanghaiCooperationEarn, { foreignKey: 'package_history_id', as: 'earns', onDelete: 'CASCADE' });
ShanghaiCooperationEarn.belongsTo(ShanghaiCooperationHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ======== SHANGHAI_COOPERATION ↔️ SHANGHAI_COOPERATION_EARN (1:N) ==========
ShanghaiCooperation.hasMany(ShanghaiCooperationEarn, { foreignKey: 'package_id', as: 'earns', onDelete: 'CASCADE' });
ShanghaiCooperationEarn.belongsTo(ShanghaiCooperation, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ======== SHANGHAI_COOPERATION ↔️ SHANGHAI_COOPERATION_HISTORY (1:N) ==========
ShanghaiCooperation.hasMany(ShanghaiCooperationHistory, { foreignKey: 'package_id', as: 'histories', onDelete: 'CASCADE' });
ShanghaiCooperationHistory.belongsTo(ShanghaiCooperation, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== USER ↔️ SHANGHAI_COOPERATION_BONUSES (1:N) ==========
User.hasMany(ShanghaiCooperationBonuses, { foreignKey: 'user_id', as: 'shanghai_cooperation_bonuses', onDelete: 'CASCADE' });
ShanghaiCooperationBonuses.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
ShanghaiCooperationBonuses.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });

// ========== USER ↔️ SHANGHAI_COOPERATION_EARN (1:N) ==========
User.hasMany(ShanghaiCooperationEarn, { foreignKey: 'user_id', as: 'shanghai_cooperation_earn', onDelete: 'CASCADE' });
ShanghaiCooperationEarn.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== CASH_FLOW ↔️ USER (1:N) ==========
User.hasMany(CashFlow, { foreignKey: 'user_id', as: 'cash_flows', onDelete: 'CASCADE' });
CashFlow.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== ATTENDED_MEETING ↔️ USER (1:N) ==========
User.hasMany(AttendedMeeting, { foreignKey: 'user_id', as: 'attended_meetings', onDelete: 'CASCADE' });
AttendedMeeting.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== ATTENDED_MEETING ↔️ MEETING (1:N) ==========
Meeting.hasMany(AttendedMeeting, { foreignKey: 'meeting_id', as: 'attendees', onDelete: 'CASCADE' });
AttendedMeeting.belongsTo(Meeting, { foreignKey: 'meeting_id', as: 'meeting', onDelete: 'CASCADE' });

// ========== AUTHORIZE_LETTER_HISTORY ↔️ AUTHORIZE_LETTER (1:N) ==========
AuthorizeLetter.hasMany(AuthorizeLetterHistory, { foreignKey: 'letter_id', as: 'histories', onDelete: 'CASCADE' });
AuthorizeLetterHistory.belongsTo(AuthorizeLetter, { foreignKey: 'letter_id', as: 'letter', onDelete: 'CASCADE' });

// ========== USER ↔️ AUTHORIZE_LETTER_HISTORY (1:N) ==========
User.hasMany(AuthorizeLetterHistory, { foreignKey: 'user_id', as: 'authorize_letter_histories', onDelete: 'CASCADE' });
AuthorizeLetterHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
User.hasMany(AuthorizeLetterHistory, { foreignKey: 'from_user_id', as: 'authorize_letter_from_histories', onDelete: 'CASCADE' });
AuthorizeLetterHistory.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });
User.hasMany(AuthorizeLetterHistory, { foreignKey: 'gold_owner_id', as: 'authorize_letter_gold_owner_histories', onDelete: 'CASCADE' });
AuthorizeLetterHistory.belongsTo(User, { foreignKey: 'gold_owner_id', as: 'gold_owner', onDelete: 'CASCADE' });

// ========== GOLD_APPRECIATION_PACKAGE ↔️ GOLD_APPRECIATION_PACKAGE_HISTORY (1:N) ==========
GoldAppreciationPackage.hasMany(GoldAppreciationPackageHistory, { foreignKey: 'package_id', as: 'histories', onDelete: 'CASCADE' });
GoldAppreciationPackageHistory.belongsTo(GoldAppreciationPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== USER ↔️ GOLD_APPRECIATION_PACKAGE_HISTORY (1:N) ==========
User.hasMany(GoldAppreciationPackageHistory, { foreignKey: 'user_id', as: 'gold_appreciation_package_histories', onDelete: 'CASCADE' });
GoldAppreciationPackageHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ GOLD_APPRECIATION_PACKAGE_BONUSES (1:N) ==========
User.hasMany(GoldAppreciationPackageBonuses, { foreignKey: 'user_id', as: 'gold_appreciation_package_bonuses', onDelete: 'CASCADE' });
GoldAppreciationPackageBonuses.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
GoldAppreciationPackageBonuses.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });

// ========== GOLD_APPRECIATION_PACKAGE_HISTORY ↔️ GOLD_APPRECIATION_PACKAGE_BONUSES (1:N) ==========
GoldAppreciationPackageHistory.hasMany(GoldAppreciationPackageBonuses, { foreignKey: 'package_history_id', as: 'bonuses', onDelete: 'CASCADE' });
GoldAppreciationPackageBonuses.belongsTo(GoldAppreciationPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== USER ↔️ GOLD_APPRECIATION_PACKAGE_EARN (1:N) ==========
User.hasMany(GoldAppreciationPackageEarn, { foreignKey: 'user_id', as: 'gold_appreciation_package_earn', onDelete: 'CASCADE' });
GoldAppreciationPackageEarn.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== GOLD_APPRECIATION_PACKAGE_HISTORY ↔️ GOLD_APPRECIATION_PACKAGE_EARN (1:N) ==========
GoldAppreciationPackageHistory.hasMany(GoldAppreciationPackageEarn, { foreignKey: 'package_history_id', as: 'earns', onDelete: 'CASCADE' });
GoldAppreciationPackageEarn.belongsTo(GoldAppreciationPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== GOLD_APPRECIATION_PACKAGE ↔️ GOLD_APPRECIATION_PACKAGE_EARN (1:N) ==========
GoldAppreciationPackage.hasMany(GoldAppreciationPackageEarn, { foreignKey: 'package_id', as: 'earns', onDelete: 'CASCADE' });
GoldAppreciationPackageEarn.belongsTo(GoldAppreciationPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== GOLD_APPRECIATION_PACKAGE ↔️ GOLD_APPRECIATION_PACKAGE (1:N) ==========
GoldAppreciationPackage.belongsTo(GoldAppreciationPackage, { foreignKey: 'send_other_package_id', as: 'send_package' });

// ========== GOLD_APPRECIATION_PACKAGE ↔️ GOLD_APPRECIATION_PACKAGE_FRAGMENT (1:N) ==========
GoldAppreciationPackage.hasMany(GoldAppreciationPackageFragment, { foreignKey: 'package_id', as: 'fragments', onDelete: 'CASCADE' });
GoldAppreciationPackageFragment.belongsTo(GoldAppreciationPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== GOLD_APPRECIATION_PACKAGE_HISTORY ↔️ GOLD_APPRECIATION_PACKAGE_FRAGMENT (1:N) ==========
GoldAppreciationPackageHistory.hasMany(GoldAppreciationPackageFragment, { foreignKey: 'package_history_id', as: 'fragments', onDelete: 'CASCADE' });
GoldAppreciationPackageFragment.belongsTo(GoldAppreciationPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== USER ↔️ GOLD_APPRECIATION_PACKAGE_FRAGMENT (1:N) ==========
User.hasMany(GoldAppreciationPackageFragment, { foreignKey: 'user_id', as: 'gold_appreciation_package_fragments', onDelete: 'CASCADE' });
GoldAppreciationPackageFragment.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== PERSONAL_RESERVE_PACKAGE ↔️ PERSONAL_RESERVE_PACKAGE_HISTORY (1:N) ==========
PersonalReservePackage.hasMany(PersonalReservePackageHistory, { foreignKey: 'package_id', as: 'histories', onDelete: 'CASCADE' });
PersonalReservePackageHistory.belongsTo(PersonalReservePackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== USER ↔️ PERSONAL_RESERVE_PACKAGE_HISTORY (1:N) ==========
User.hasMany(PersonalReservePackageHistory, { foreignKey: 'user_id', as: 'personal_reserve_package_histories', onDelete: 'CASCADE' });
PersonalReservePackageHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ PERSONAL_RESERVE_PACKAGE_BONUSES (1:N) ==========
User.hasMany(PersonalReservePackageBonuses, { foreignKey: 'user_id', as: 'personal_reserve_package_bonuses', onDelete: 'CASCADE' });
PersonalReservePackageBonuses.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
PersonalReservePackageBonuses.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });

// ========== USER ↔️ PERSONAL_RESERVE_PACKAGE_EARN (1:N) ==========
User.hasMany(PersonalReservePackageEarn, { foreignKey: 'user_id', as: 'personal_reserve_package_earn', onDelete: 'CASCADE' });
PersonalReservePackageEarn.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== PERSONAL_RESERVE_PACKAGE_HISTORY ↔️ PERSONAL_RESERVE_PACKAGE_EARN (1:N) ==========
PersonalReservePackageHistory.hasMany(PersonalReservePackageEarn, { foreignKey: 'package_history_id', as: 'earns', onDelete: 'CASCADE' });
PersonalReservePackageEarn.belongsTo(PersonalReservePackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== PERSONAL_RESERVE_PACKAGE ↔️ PERSONAL_RESERVE_PACKAGE_EARN (1:N) ==========
PersonalReservePackage.hasMany(PersonalReservePackageEarn, { foreignKey: 'package_id', as: 'earns', onDelete: 'CASCADE' });
PersonalReservePackageEarn.belongsTo(PersonalReservePackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== PERSONAL_RESERVE_PACKAGE_HISTORY ↔️ PERSONAL_RESERVE_PACKAGE_BONUSES (1:N) ==========
PersonalReservePackageHistory.hasMany(PersonalReservePackageBonuses, { foreignKey: 'package_history_id', as: 'bonuses', onDelete: 'CASCADE' });
PersonalReservePackageBonuses.belongsTo(PersonalReservePackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== USER ↔️ ASSET_EARN_HISTORY (1:N) ==========
User.hasMany(AssetEarnHistory, { foreignKey: 'user_id', as: 'asset_earn_histories', onDelete: 'CASCADE' });
AssetEarnHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ ASSET_DISTRIBUTION_PACKAGE_HISTORY (1:N) ==========
User.hasMany(AssetDistributionPackageHistory, { foreignKey: 'user_id', as: 'asset_distribution_package_histories', onDelete: 'CASCADE' });
AssetDistributionPackageHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== ASSET_DISTRIBUTION_PACKAGE_HISTORY ↔️ ASSET_DISTRIBUTION_PACKAGE_BONUSES (1:N) ==========
AssetDistributionPackageHistory.hasMany(AssetDistributionPackageBonuses, { foreignKey: 'package_history_id', as: 'bonuses', onDelete: 'CASCADE' });
AssetDistributionPackageBonuses.belongsTo(AssetDistributionPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== ASSET_DISTRIBUTION_PACKAGE_HISTORY ↔️ ASSET_DISTRIBUTION_PACKAGE_EARN (1:N) ==========
AssetDistributionPackageHistory.hasMany(AssetDistributionPackageEarn, { foreignKey: 'package_history_id', as: 'earns', onDelete: 'CASCADE' });
AssetDistributionPackageEarn.belongsTo(AssetDistributionPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== ASSET_DISTRIBUTION_PACKAGE ↔️ ASSET_DISTRIBUTION_PACKAGE_EARN (1:N) ==========
AssetDistributionPackage.hasMany(AssetDistributionPackageEarn, { foreignKey: 'package_id', as: 'earns', onDelete: 'CASCADE' });
AssetDistributionPackageEarn.belongsTo(AssetDistributionPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== ASSET_DISTRIBUTION_PACKAGE ↔️ ASSET_DISTRIBUTION_PACKAGE_HISTORY (1:N) ==========
AssetDistributionPackage.hasMany(AssetDistributionPackageHistory, { foreignKey: 'package_id', as: 'histories', onDelete: 'CASCADE' });
AssetDistributionPackageHistory.belongsTo(AssetDistributionPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== USER ↔️ ASSET_DISTRIBUTION_PACKAGE_BONUSES (1:N) ==========
User.hasMany(AssetDistributionPackageBonuses, { foreignKey: 'user_id', as: 'asset_distribution_package_bonuses', onDelete: 'CASCADE' });
AssetDistributionPackageBonuses.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
AssetDistributionPackageBonuses.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });

// ========== USER ↔️ ASSET_DISTRIBUTION_PACKAGE_EARN (1:N) ==========
User.hasMany(AssetDistributionPackageEarn, { foreignKey: 'user_id', as: 'asset_distribution_package_earns', onDelete: 'CASCADE' });
AssetDistributionPackageEarn.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ ASSET_EARN_PACKAGE_HISTORY (1:N) ==========
User.hasMany(AssetEarnPackageHistory, { foreignKey: 'user_id', as: 'asset_earn_package_histories', onDelete: 'CASCADE' });
AssetEarnPackageHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== ASSET_EARN_PACKAGE_HISTORY ↔️ ASSET_EARN_PACKAGE_BONUSES (1:N) ==========
AssetEarnPackageHistory.hasMany(AssetEarnPackageBonuses, { foreignKey: 'package_history_id', as: 'bonuses', onDelete: 'CASCADE' });
AssetEarnPackageBonuses.belongsTo(AssetEarnPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== ASSET_EARN_PACKAGE_HISTORY ↔️ ASSET_EARN_PACKAGE_EARN (1:N) ==========
AssetEarnPackageHistory.hasMany(AssetEarnPackageEarn, { foreignKey: 'package_history_id', as: 'earns', onDelete: 'CASCADE' });
AssetEarnPackageEarn.belongsTo(AssetEarnPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== ASSET_EARN_PACKAGE ↔️ ASSET_EARN_PACKAGE_EARN (1:N) ==========
AssetEarnPackage.hasMany(AssetEarnPackageEarn, { foreignKey: 'package_id', as: 'earns', onDelete: 'CASCADE' });
AssetEarnPackageEarn.belongsTo(AssetEarnPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== ASSET_EARN_PACKAGE ↔️ ASSET_EARN_PACKAGE_HISTORY (1:N) ==========
AssetEarnPackage.hasMany(AssetEarnPackageHistory, { foreignKey: 'package_id', as: 'histories', onDelete: 'CASCADE' });
AssetEarnPackageHistory.belongsTo(AssetEarnPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== USER ↔️ ASSET_EARN_PACKAGE_BONUSES (1:N) ==========
User.hasMany(AssetEarnPackageBonuses, { foreignKey: 'user_id', as: 'asset_earn_package_bonuses', onDelete: 'CASCADE' });
AssetEarnPackageBonuses.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
AssetEarnPackageBonuses.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });

// ========== USER ↔️ ASSET_EARN_PACKAGE_EARN (1:N) ==========
User.hasMany(AssetEarnPackageEarn, { foreignKey: 'user_id', as: 'asset_earn_package_earns', onDelete: 'CASCADE' });
AssetEarnPackageEarn.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ ASSET_DAILY_RELEASE_PACKAGE_HISTORY (1:N) ==========
User.hasMany(AssetDailyReleasePackageHistory, { foreignKey: 'user_id', as: 'asset_daily_release_package_histories', onDelete: 'CASCADE' });
AssetDailyReleasePackageHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== ASSET_DAILY_RELEASE_PACKAGE_HISTORY ↔️ ASSET_DAILY_RELEASE_PACKAGE_BONUSES (1:N) ==========
AssetDailyReleasePackageHistory.hasMany(AssetDailyReleasePackageBonuses, { foreignKey: 'package_history_id', as: 'bonuses', onDelete: 'CASCADE' });
AssetDailyReleasePackageBonuses.belongsTo(AssetDailyReleasePackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== ASSET_DAILY_RELEASE_PACKAGE_HISTORY ↔️ ASSET_DAILY_RELEASE_PACKAGE_EARN (1:N) ==========
AssetDailyReleasePackageHistory.hasMany(AssetDailyReleasePackageEarn, { foreignKey: 'package_history_id', as: 'earns', onDelete: 'CASCADE' });
AssetDailyReleasePackageEarn.belongsTo(AssetDailyReleasePackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== ASSET_DAILY_RELEASE_PACKAGE ↔️ ASSET_DAILY_RELEASE_PACKAGE_EARN (1:N) ==========
AssetDailyReleasePackage.hasMany(AssetDailyReleasePackageEarn, { foreignKey: 'package_id', as: 'earns', onDelete: 'CASCADE' });
AssetDailyReleasePackageEarn.belongsTo(AssetDailyReleasePackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== ASSET_DAILY_RELEASE_PACKAGE ↔️ ASSET_DAILY_RELEASE_PACKAGE_HISTORY (1:N) ==========
AssetDailyReleasePackage.hasMany(AssetDailyReleasePackageHistory, { foreignKey: 'package_id', as: 'histories', onDelete: 'CASCADE' });
AssetDailyReleasePackageHistory.belongsTo(AssetDailyReleasePackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== USER ↔️ ASSET_DAILY_RELEASE_PACKAGE_BONUSES (1:N) ==========
User.hasMany(AssetDailyReleasePackageBonuses, { foreignKey: 'user_id', as: 'asset_daily_release_package_bonuses', onDelete: 'CASCADE' });
AssetDailyReleasePackageBonuses.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
AssetDailyReleasePackageBonuses.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });

// ========== USER ↔️ ASSET_DAILY_RELEASE_PACKAGE_EARN (1:N) ==========
User.hasMany(AssetDailyReleasePackageEarn, { foreignKey: 'user_id', as: 'asset_daily_release_package_earns', onDelete: 'CASCADE' });
AssetDailyReleasePackageEarn.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ================ USER ↔️ ASSET_DISTRIBUTION_GROUP_HISTORY (1:N) ==========
User.hasMany(AssetDistributionGroupHistory, { foreignKey: 'user_id', as: 'asset_distribution_group_histories', onDelete: 'CASCADE' });
AssetDistributionGroupHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ SCO_INTERBANK_PACKAGE_HISTORY (1:N) ==========
User.hasMany(SCOInterbankPackageHistory, { foreignKey: 'user_id', as: 'sco_interbank_package_histories', onDelete: 'CASCADE' });
SCOInterbankPackageHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== SCO_INTERBANK_PACKAGE_HISTORY ↔️ SCO_INTERBANK_PACKAGE_BONUSES (1:N) ==========
SCOInterbankPackageHistory.hasMany(SCOInterbankPackageBonuses, { foreignKey: 'package_history_id', as: 'bonuses', onDelete: 'CASCADE' });
SCOInterbankPackageBonuses.belongsTo(SCOInterbankPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== SCO_INTERBANK_PACKAGE_HISTORY ↔️ SCO_INTERBANK_PACKAGE_EARN (1:N) ==========
SCOInterbankPackageHistory.hasMany(SCOInterbankPackageEarn, { foreignKey: 'package_history_id', as: 'earns', onDelete: 'CASCADE' });
SCOInterbankPackageEarn.belongsTo(SCOInterbankPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== SCO_INTERBANK_PACKAGE ↔️ SCO_INTERBANK_PACKAGE_EARN (1:N) ==========
SCOInterbankPackage.hasMany(SCOInterbankPackageEarn, { foreignKey: 'package_id', as: 'earns', onDelete: 'CASCADE' });
SCOInterbankPackageEarn.belongsTo(SCOInterbankPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== SCO_INTERBANK_PACKAGE ↔️ SCO_INTERBANK_PACKAGE_HISTORY (1:N) ==========
SCOInterbankPackage.hasMany(SCOInterbankPackageHistory, { foreignKey: 'package_id', as: 'histories', onDelete: 'CASCADE' });
SCOInterbankPackageHistory.belongsTo(SCOInterbankPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== USER ↔️ SCO_INTERBANK_PACKAGE_BONUSES (1:N) ==========
User.hasMany(SCOInterbankPackageBonuses, { foreignKey: 'user_id', as: 'sco_interbank_package_bonuses', onDelete: 'CASCADE' });
SCOInterbankPackageBonuses.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
SCOInterbankPackageBonuses.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });

// ========== USER ↔️ SCO_INTERBANK_PACKAGE_EARN (1:N) ==========
User.hasMany(SCOInterbankPackageEarn, { foreignKey: 'user_id', as: 'sco_interbank_package_earns', onDelete: 'CASCADE' });
SCOInterbankPackageEarn.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ APPROVAL_FUND_PACKAGE_HISTORY (1:N) ==========
User.hasMany(ApprovalFundPackageHistory, { foreignKey: 'user_id', as: 'approval_fund_package_histories', onDelete: 'CASCADE' });
ApprovalFundPackageHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== APPROVAL_FUND_PACKAGE_HISTORY ↔️ APPROVAL_FUND_PACKAGE_BONUSES (1:N) ==========
ApprovalFundPackageHistory.hasMany(ApprovalFundPackageBonuses, { foreignKey: 'package_history_id', as: 'bonuses', onDelete: 'CASCADE' });
ApprovalFundPackageBonuses.belongsTo(ApprovalFundPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== APPROVAL_FUND_PACKAGE ↔️ APPROVAL_FUND_PACKAGE_HISTORY (1:N) ==========
ApprovalFundPackage.hasMany(ApprovalFundPackageHistory, { foreignKey: 'package_id', as: 'histories', onDelete: 'CASCADE' });
ApprovalFundPackageHistory.belongsTo(ApprovalFundPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== USER ↔️ APPROVAL_FUND_PACKAGE_BONUSES (1:N) ==========
User.hasMany(ApprovalFundPackageBonuses, { foreignKey: 'user_id', as: 'approval_fund_package_bonuses', onDelete: 'CASCADE' });
ApprovalFundPackageBonuses.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
ApprovalFundPackageBonuses.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });

// ========== USER ↔️ ALLOCATION_AUTH_PACKAGE_HISTORY (1:N) ==========
User.hasMany(AllocationAuthPackageHistory, { foreignKey: 'user_id', as: 'allocation_auth_package_histories', onDelete: 'CASCADE' });
AllocationAuthPackageHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== ALLOCATION_AUTH_PACKAGE_HISTORY ↔️ ALLOCATION_AUTH_PACKAGE_BONUSES (1:N) ==========
AllocationAuthPackageHistory.hasMany(AllocationAuthPackageBonuses, { foreignKey: 'package_history_id', as: 'bonuses', onDelete: 'CASCADE' });
AllocationAuthPackageBonuses.belongsTo(AllocationAuthPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== ALLOCATION_AUTH_PACKAGE ↔️ ALLOCATION_AUTH_PACKAGE_HISTORY (1:N) ==========
AllocationAuthPackage.hasMany(AllocationAuthPackageHistory, { foreignKey: 'package_id', as: 'histories', onDelete: 'CASCADE' });
AllocationAuthPackageHistory.belongsTo(AllocationAuthPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== USER ↔️ ALLOCATION_AUTH_PACKAGE_BONUSES (1:N) ==========
User.hasMany(AllocationAuthPackageBonuses, { foreignKey: 'user_id', as: 'allocation_auth_package_bonuses', onDelete: 'CASCADE' });
AllocationAuthPackageBonuses.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
AllocationAuthPackageBonuses.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });

// ================ USER ↔️ ALLOCATION_AUTH_BANK_INFO (1:1) ==========
User.hasOne(AllocationAuthBankInfo, { foreignKey: 'user_id', as: 'allocation_auth_bank_info', onDelete: 'CASCADE' });
AllocationAuthBankInfo.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ PRIORITY_QUEUEING_PACKAGE_HISTORY (1:N) ==========
User.hasMany(PriorityQueueingPackageHistory, { foreignKey: 'user_id', as: 'priority_queueing_package_histories', onDelete: 'CASCADE' });
PriorityQueueingPackageHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== PRIORITY_QUEUEING_PACKAGE_HISTORY ↔️ PRIORITY_QUEUEING_PACKAGE_BONUSES (1:N) ==========
PriorityQueueingPackageHistory.hasMany(PriorityQueueingPackageBonuses, { foreignKey: 'package_history_id', as: 'bonuses', onDelete: 'CASCADE' });
PriorityQueueingPackageBonuses.belongsTo(PriorityQueueingPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== PRIORITY_QUEUEING_PACKAGE ↔️ PRIORITY_QUEUEING_PACKAGE_HISTORY (1:N) ==========
PriorityQueueingPackage.hasMany(PriorityQueueingPackageHistory, { foreignKey: 'package_id', as: 'histories', onDelete: 'CASCADE' });
PriorityQueueingPackageHistory.belongsTo(PriorityQueueingPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== USER ↔️ PRIORITY_QUEUEING_PACKAGE_BONUSES (1:N) ==========
User.hasMany(PriorityQueueingPackageBonuses, { foreignKey: 'user_id', as: 'priority_queueing_package_bonuses', onDelete: 'CASCADE' });
PriorityQueueingPackageBonuses.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
PriorityQueueingPackageBonuses.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });

// ========== SHARING_PLAN_PACKAGE ↔️ SHARING_PLAN_PACKAGE_HISTORY (1:N) ==========
SharingPlanPackage.hasMany(SharingPlanPackageHistory, { foreignKey: 'package_id', as: 'histories', onDelete: 'CASCADE' });
SharingPlanPackageHistory.belongsTo(SharingPlanPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== USER ↔️ SHARING_PLAN_PACKAGE_HISTORY (1:N) ==========
User.hasMany(SharingPlanPackageHistory, { foreignKey: 'user_id', as: 'sharing_plan_package_histories', onDelete: 'CASCADE' });
SharingPlanPackageHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ SHARING_PLAN_PACKAGE_BONUSES (1:N) ==========
User.hasMany(SharingPlanPackageBonuses, { foreignKey: 'user_id', as: 'sharing_plan_package_bonuses', onDelete: 'CASCADE' });
SharingPlanPackageBonuses.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
SharingPlanPackageBonuses.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });

// ========== USER ↔️ SHARING_PLAN_PACKAGE_EARN (1:N) ==========
User.hasMany(SharingPlanPackageEarn, { foreignKey: 'user_id', as: 'sharing_plan_package_earn', onDelete: 'CASCADE' });
SharingPlanPackageEarn.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== SHARING_PLAN_PACKAGE_HISTORY ↔️ SHARING_PLAN_PACKAGE_EARN (1:N) ==========
SharingPlanPackageHistory.hasMany(SharingPlanPackageEarn, { foreignKey: 'package_history_id', as: 'earns', onDelete: 'CASCADE' });
SharingPlanPackageEarn.belongsTo(SharingPlanPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== SHARING_PLAN_PACKAGE ↔️ SHARING_PLAN_PACKAGE_EARN (1:N) ==========
SharingPlanPackage.hasMany(SharingPlanPackageEarn, { foreignKey: 'package_id', as: 'earns', onDelete: 'CASCADE' });
SharingPlanPackageEarn.belongsTo(SharingPlanPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== SHARING_PLAN_PACKAGE_HISTORY ↔️ SHARING_PLAN_PACKAGE_BONUSES (1:N) ==========
SharingPlanPackageHistory.hasMany(SharingPlanPackageBonuses, { foreignKey: 'package_history_id', as: 'bonuses', onDelete: 'CASCADE' });
SharingPlanPackageBonuses.belongsTo(SharingPlanPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== NEW_CHAPTER_PACKAGE ↔️ NEW_CHAPTER_PACKAGE_HISTORY (1:N) ==========
NewChapterPackage.hasMany(NewChapterPackageHistory, { foreignKey: 'package_id', as: 'histories', onDelete: 'CASCADE' });
NewChapterPackageHistory.belongsTo(NewChapterPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== USER ↔️ NEW_CHAPTER_PACKAGE_HISTORY (1:N) ==========
User.hasMany(NewChapterPackageHistory, { foreignKey: 'user_id', as: 'new_chapter_package_histories', onDelete: 'CASCADE' });
NewChapterPackageHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ NEW_CHAPTER_PACKAGE_BONUSES (1:N) ==========
User.hasMany(NewChapterPackageBonuses, { foreignKey: 'user_id', as: 'new_chapter_package_bonuses', onDelete: 'CASCADE' });
NewChapterPackageBonuses.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
NewChapterPackageBonuses.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });

// ========== USER ↔️ NEW_CHAPTER_PACKAGE_EARN (1:N) ==========
User.hasMany(NewChapterPackageEarn, { foreignKey: 'user_id', as: 'new_chapter_package_earn', onDelete: 'CASCADE' });
NewChapterPackageEarn.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== NEW_CHAPTER_PACKAGE_HISTORY ↔️ NEW_CHAPTER_PACKAGE_EARN (1:N) ==========
NewChapterPackageHistory.hasMany(NewChapterPackageEarn, { foreignKey: 'package_history_id', as: 'earns', onDelete: 'CASCADE' });
NewChapterPackageEarn.belongsTo(NewChapterPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== NEW_CHAPTER_PACKAGE ↔️ NEW_CHAPTER_PACKAGE_EARN (1:N) ==========
NewChapterPackage.hasMany(NewChapterPackageEarn, { foreignKey: 'package_id', as: 'earns', onDelete: 'CASCADE' });
NewChapterPackageEarn.belongsTo(NewChapterPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== NEW_CHAPTER_PACKAGE_HISTORY ↔️ NEW_CHAPTER_PACKAGE_BONUSES (1:N) ==========
NewChapterPackageHistory.hasMany(NewChapterPackageBonuses, { foreignKey: 'package_history_id', as: 'bonuses', onDelete: 'CASCADE' });
NewChapterPackageBonuses.belongsTo(NewChapterPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== SHARED_HOME_PACKAGE ↔️ SHARED_HOME_PACKAGE_HISTORY (1:N) ==========
SharedHomePackage.hasMany(SharedHomePackageHistory, { foreignKey: 'package_id', as: 'histories', onDelete: 'CASCADE' });
SharedHomePackageHistory.belongsTo(SharedHomePackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== USER ↔️ SHARED_HOME_PACKAGE_HISTORY (1:N) ==========
User.hasMany(SharedHomePackageHistory, { foreignKey: 'user_id', as: 'shared_home_package_histories', onDelete: 'CASCADE' });
SharedHomePackageHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ SHARED_HOME_PACKAGE_BONUSES (1:N) ==========
User.hasMany(SharedHomePackageBonuses, { foreignKey: 'user_id', as: 'shared_home_package_bonuses', onDelete: 'CASCADE' });
SharedHomePackageBonuses.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
SharedHomePackageBonuses.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });

// ========== USER ↔️ SHARED_HOME_PACKAGE_EARN (1:N) ==========
User.hasMany(SharedHomePackageEarn, { foreignKey: 'user_id', as: 'shared_home_package_earn', onDelete: 'CASCADE' });
SharedHomePackageEarn.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== SHARED_HOME_PACKAGE_HISTORY ↔️ SHARED_HOME_PACKAGE_EARN (1:N) ==========
SharedHomePackageHistory.hasMany(SharedHomePackageEarn, { foreignKey: 'package_history_id', as: 'earns', onDelete: 'CASCADE' });
SharedHomePackageEarn.belongsTo(SharedHomePackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== SHARED_HOME_PACKAGE ↔️ SHARED_HOME_PACKAGE_EARN (1:N) ==========
SharedHomePackage.hasMany(SharedHomePackageEarn, { foreignKey: 'package_id', as: 'earns', onDelete: 'CASCADE' });
SharedHomePackageEarn.belongsTo(SharedHomePackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== SHARED_HOME_PACKAGE_HISTORY ↔️ SHARED_HOME_PACKAGE_BONUSES (1:N) ==========
SharedHomePackageHistory.hasMany(SharedHomePackageBonuses, { foreignKey: 'package_history_id', as: 'bonuses', onDelete: 'CASCADE' });
SharedHomePackageBonuses.belongsTo(SharedHomePackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== CONNECTIVITY_THEME_PACKAGE ↔️ CONNECTIVITY_THEME_PACKAGE_HISTORY (1:N) ==========
ConnectivityThemePackage.hasMany(ConnectivityThemePackageHistory, { foreignKey: 'package_id', as: 'histories', onDelete: 'CASCADE' });
ConnectivityThemePackageHistory.belongsTo(ConnectivityThemePackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== USER ↔️ CONNECTIVITY_THEME_PACKAGE_HISTORY (1:N) ==========
User.hasMany(ConnectivityThemePackageHistory, { foreignKey: 'user_id', as: 'connectivity_theme_package_histories', onDelete: 'CASCADE' });
ConnectivityThemePackageHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ CONNECTIVITY_THEME_PACKAGE_BONUSES (1:N) ==========
User.hasMany(ConnectivityThemePackageBonuses, { foreignKey: 'user_id', as: 'connectivity_theme_package_bonuses', onDelete: 'CASCADE' });
ConnectivityThemePackageBonuses.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
ConnectivityThemePackageBonuses.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });

// ========== USER ↔️ CONNECTIVITY_THEME_PACKAGE_EARN (1:N) ==========
User.hasMany(ConnectivityThemePackageEarn, { foreignKey: 'user_id', as: 'connectivity_theme_package_earn', onDelete: 'CASCADE' });
ConnectivityThemePackageEarn.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== CONNECTIVITY_THEME_PACKAGE_HISTORY ↔️ CONNECTIVITY_THEME_PACKAGE_EARN (1:N) ==========
ConnectivityThemePackageHistory.hasMany(ConnectivityThemePackageEarn, { foreignKey: 'package_history_id', as: 'earns', onDelete: 'CASCADE' });
ConnectivityThemePackageEarn.belongsTo(ConnectivityThemePackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== CONNECTIVITY_THEME_PACKAGE ↔️ CONNECTIVITY_THEME_PACKAGE_EARN (1:N) ==========
ConnectivityThemePackage.hasMany(ConnectivityThemePackageEarn, { foreignKey: 'package_id', as: 'earns', onDelete: 'CASCADE' });
ConnectivityThemePackageEarn.belongsTo(ConnectivityThemePackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== CONNECTIVITY_THEME_PACKAGE_HISTORY ↔️ CONNECTIVITY_THEME_PACKAGE_BONUSES (1:N) ==========
ConnectivityThemePackageHistory.hasMany(ConnectivityThemePackageBonuses, { foreignKey: 'package_history_id', as: 'bonuses', onDelete: 'CASCADE' });
ConnectivityThemePackageBonuses.belongsTo(ConnectivityThemePackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== STRATEGY_CONTRIBUTION_PACKAGE ↔️ STRATEGY_CONTRIBUTION_PACKAGE_HISTORY (1:N) ==========
StrategyContributionPackage.hasMany(StrategyContributionPackageHistory, { foreignKey: 'package_id', as: 'histories', onDelete: 'CASCADE' });
StrategyContributionPackageHistory.belongsTo(StrategyContributionPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== USER ↔️ STRATEGY_CONTRIBUTION_PACKAGE_HISTORY (1:N) ==========
User.hasMany(StrategyContributionPackageHistory, { foreignKey: 'user_id', as: 'strategy_contribution_package_histories', onDelete: 'CASCADE' });
StrategyContributionPackageHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ STRATEGY_CONTRIBUTION_PACKAGE_BONUSES (1:N) ==========
User.hasMany(StrategyContributionPackageBonuses, { foreignKey: 'user_id', as: 'strategy_contribution_package_bonuses', onDelete: 'CASCADE' });
StrategyContributionPackageBonuses.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
StrategyContributionPackageBonuses.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });

// ========== USER ↔️ STRATEGY_CONTRIBUTION_PACKAGE_EARN (1:N) ==========
User.hasMany(StrategyContributionPackageEarn, { foreignKey: 'user_id', as: 'strategy_contribution_package_earn', onDelete: 'CASCADE' });
StrategyContributionPackageEarn.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== STRATEGY_CONTRIBUTION_PACKAGE_HISTORY ↔️ STRATEGY_CONTRIBUTION_PACKAGE_EARN (1:N) ==========
StrategyContributionPackageHistory.hasMany(StrategyContributionPackageEarn, { foreignKey: 'package_history_id', as: 'earns', onDelete: 'CASCADE' });
StrategyContributionPackageEarn.belongsTo(StrategyContributionPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== STRATEGY_CONTRIBUTION_PACKAGE ↔️ STRATEGY_CONTRIBUTION_PACKAGE_EARN (1:N) ==========
StrategyContributionPackage.hasMany(StrategyContributionPackageEarn, { foreignKey: 'package_id', as: 'earns', onDelete: 'CASCADE' });
StrategyContributionPackageEarn.belongsTo(StrategyContributionPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== STRATEGY_CONTRIBUTION_PACKAGE_HISTORY ↔️ STRATEGY_CONTRIBUTION_PACKAGE_BONUSES (1:N) ==========
StrategyContributionPackageHistory.hasMany(StrategyContributionPackageBonuses, { foreignKey: 'package_history_id', as: 'bonuses', onDelete: 'CASCADE' });
StrategyContributionPackageBonuses.belongsTo(StrategyContributionPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== ECONOMIC_TRADE_PACKAGE ↔️ ECONOMIC_TRADE_PACKAGE_HISTORY (1:N) ==========
EconomicTradePackage.hasMany(EconomicTradePackageHistory, { foreignKey: 'package_id', as: 'histories', onDelete: 'CASCADE' });
EconomicTradePackageHistory.belongsTo(EconomicTradePackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== USER ↔️ ECONOMIC_TRADE_PACKAGE_HISTORY (1:N) ==========
User.hasMany(EconomicTradePackageHistory, { foreignKey: 'user_id', as: 'economic_trade_package_histories', onDelete: 'CASCADE' });
EconomicTradePackageHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ ECONOMIC_TRADE_PACKAGE_BONUSES (1:N) ==========
User.hasMany(EconomicTradePackageBonuses, { foreignKey: 'user_id', as: 'economic_trade_package_bonuses', onDelete: 'CASCADE' });
EconomicTradePackageBonuses.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
EconomicTradePackageBonuses.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });

// ========== USER ↔️ ECONOMIC_TRADE_PACKAGE_EARN (1:N) ==========
User.hasMany(EconomicTradePackageEarn, { foreignKey: 'user_id', as: 'economic_trade_package_earn', onDelete: 'CASCADE' });
EconomicTradePackageEarn.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== ECONOMIC_TRADE_PACKAGE_HISTORY ↔️ ECONOMIC_TRADE_PACKAGE_EARN (1:N) ==========
EconomicTradePackageHistory.hasMany(EconomicTradePackageEarn, { foreignKey: 'package_history_id', as: 'earns', onDelete: 'CASCADE' });
EconomicTradePackageEarn.belongsTo(EconomicTradePackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== ECONOMIC_TRADE_PACKAGE ↔️ ECONOMIC_TRADE_PACKAGE_EARN (1:N) ==========
EconomicTradePackage.hasMany(EconomicTradePackageEarn, { foreignKey: 'package_id', as: 'earns', onDelete: 'CASCADE' });
EconomicTradePackageEarn.belongsTo(EconomicTradePackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== ECONOMIC_TRADE_PACKAGE_HISTORY ↔️ ECONOMIC_TRADE_PACKAGE_BONUSES (1:N) ==========
EconomicTradePackageHistory.hasMany(EconomicTradePackageBonuses, { foreignKey: 'package_history_id', as: 'bonuses', onDelete: 'CASCADE' });
EconomicTradePackageBonuses.belongsTo(EconomicTradePackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== POVERTY_REDUCTION_PACKAGE ↔️ POVERTY_REDUCTION_PACKAGE_HISTORY (1:N) ==========
PovertyReductionPackage.hasMany(PovertyReductionPackageHistory, { foreignKey: 'package_id', as: 'histories', onDelete: 'CASCADE' });
PovertyReductionPackageHistory.belongsTo(PovertyReductionPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== USER ↔️ POVERTY_REDUCTION_PACKAGE_HISTORY (1:N) ==========
User.hasMany(PovertyReductionPackageHistory, { foreignKey: 'user_id', as: 'poverty_reduction_package_histories', onDelete: 'CASCADE' });
PovertyReductionPackageHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ POVERTY_REDUCTION_PACKAGE_BONUSES (1:N) ==========
User.hasMany(PovertyReductionPackageBonuses, { foreignKey: 'user_id', as: 'poverty_reduction_package_bonuses', onDelete: 'CASCADE' });
PovertyReductionPackageBonuses.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
PovertyReductionPackageBonuses.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });

// ========== USER ↔️ POVERTY_REDUCTION_PACKAGE_EARN (1:N) ==========
User.hasMany(PovertyReductionPackageEarn, { foreignKey: 'user_id', as: 'poverty_reduction_package_earn', onDelete: 'CASCADE' });
PovertyReductionPackageEarn.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== POVERTY_REDUCTION_PACKAGE_HISTORY ↔️ POVERTY_REDUCTION_PACKAGE_EARN (1:N) ==========
PovertyReductionPackageHistory.hasMany(PovertyReductionPackageEarn, { foreignKey: 'package_history_id', as: 'earns', onDelete: 'CASCADE' });
PovertyReductionPackageEarn.belongsTo(PovertyReductionPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== POVERTY_REDUCTION_PACKAGE ↔️ POVERTY_REDUCTION_PACKAGE_EARN (1:N) ==========
PovertyReductionPackage.hasMany(PovertyReductionPackageEarn, { foreignKey: 'package_id', as: 'earns', onDelete: 'CASCADE' });
PovertyReductionPackageEarn.belongsTo(PovertyReductionPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== POVERTY_REDUCTION_PACKAGE_HISTORY ↔️ POVERTY_REDUCTION_PACKAGE_BONUSES (1:N) ==========
PovertyReductionPackageHistory.hasMany(PovertyReductionPackageBonuses, { foreignKey: 'package_history_id', as: 'bonuses', onDelete: 'CASCADE' });
PovertyReductionPackageBonuses.belongsTo(PovertyReductionPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

// ========== USER ↔️ ACCOUNT_SECURITY_VERIFICATION_HISTORY (1:N) ==========
User.hasMany(AccountSecurityVerificationHistory, { foreignKey: 'user_id', as: 'account_security_verification_history', onDelete: 'CASCADE' });
AccountSecurityVerificationHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ ACCOUNT_SECURITY_VERIFICATION_PAID_HISTORY (1:N) ==========
User.hasMany(AccountSecurityVerificationPaidHistory, { foreignKey: 'user_id', as: 'account_security_verification_paid_history', onDelete: 'CASCADE' });
AccountSecurityVerificationPaidHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ EXECUTION_DISBURMENT_PACKAGE_HISTORY (1:N) ==========
User.hasMany(ExecutionDisburmentPackageHistory, { foreignKey: 'user_id', as: 'execution_disburment_package_histories', onDelete: 'CASCADE' });
ExecutionDisburmentPackageHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== EXECUTION_DISBURMENT_PACKAGE ↔️ EXECUTION_DISBURMENT_PACKAGE_HISTORY (1:N) ==========
ExecutionDisburmentPackage.hasMany(ExecutionDisburmentPackageHistory, { foreignKey: 'package_id', as: 'histories', onDelete: 'CASCADE' });
ExecutionDisburmentPackageHistory.belongsTo(ExecutionDisburmentPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== USER ↔️ EXECUTION_CONFIRMATION_HISTORY (1:N) ==========
User.hasMany(ExecutionConfirmationHistory, { foreignKey: 'user_id', as: 'execution_confirmation_histories', onDelete: 'CASCADE' });
ExecutionConfirmationHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ EXECUTION_DISBURMENT_COUPON_HISTORY (1:N) ==========
User.hasMany(ExecutionDisburmentCouponHistory, { foreignKey: 'user_id', as: 'execution_disburment_coupon_histories', onDelete: 'CASCADE' });
ExecutionDisburmentCouponHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ ACCOUNT_SECURITY_VERIFICATION_COUPON_HISTORY (1:N) ==========
User.hasMany(AccountSecurityVerificationCouponHistory, { foreignKey: 'user_id', as: 'account_security_verification_coupon_histories', onDelete: 'CASCADE' });
AccountSecurityVerificationCouponHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== BONUS_SHARED_PACKAGE ↔️ BONUS_SHARED_PACKAGE_HISTORY (1:N) ==========
BonusSharedPackage.hasMany(BonusSharedPackageHistory, { foreignKey: 'package_id', as: 'histories', onDelete: 'CASCADE' });
BonusSharedPackageHistory.belongsTo(BonusSharedPackage, { foreignKey: 'package_id', as: 'package', onDelete: 'CASCADE' });

// ========== USER ↔️ BONUS_SHARED_PACKAGE_HISTORY (1:N) ==========
User.hasMany(BonusSharedPackageHistory, { foreignKey: 'user_id', as: 'bonus_shared_package_histories', onDelete: 'CASCADE' });
BonusSharedPackageHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });

// ========== USER ↔️ BONUS_SHARED_PACKAGE_BONUSES (1:N) ==========
User.hasMany(BonusSharedPackageBonuses, { foreignKey: 'user_id', as: 'bonus_shared_package_bonuses', onDelete: 'CASCADE' });
BonusSharedPackageBonuses.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE' });
BonusSharedPackageBonuses.belongsTo(User, { foreignKey: 'from_user_id', as: 'from_user', onDelete: 'CASCADE' });

// ========== BONUS_SHARED_PACKAGE_HISTORY ↔️ BONUS_SHARED_PACKAGE_BONUSES (1:N) ==========
BonusSharedPackageHistory.hasMany(BonusSharedPackageBonuses, { foreignKey: 'package_history_id', as: 'bonuses', onDelete: 'CASCADE' });
BonusSharedPackageBonuses.belongsTo(BonusSharedPackageHistory, { foreignKey: 'package_history_id', as: 'package_history', onDelete: 'CASCADE' });

const models = {
    Role,
    Permission,
    Config,
    Rank,
    User,
    Impeachment,
    Allowance,
    UserKYC,
    PaymentMethod,
    News,
    Notification,
    Certificate,
    UserCertificate,
    Information,
    ReadNotification,
    SpecificUserNotification,
    RewardType,
    RewardRecord,
    Ticket,
    TicketRecord,
    InheritOwner,
    DepositMerchant,
    Deposit,
    Withdraw,
    WithdrawMerchant,
    WithdrawMerchantChannel,
    Transfer,
    Interest,
    MasonicFund,
    MasonicFundHistory,
    TempMasonicFundHistory,
    AdminLog,
    UserBonus,
    UserRankPoint,
    GoldPrice,
    UserGoldPrice,
    Banner,
    UserLog,
    GoldInterest,
    NewsLikes,
    RedemptCode,
    UserSpringFestivalCheckIn,
    UserSpringFestivalCheckInLog,
    SpringWhiteList,
    GoldPackageHistory,
    GoldPackageBonuses,
    GoldPackageReturn,
    GoldPackageRepurchase,
    GoldPlanCheckIn,
    BalanceTransfer,
    MasonicPackage,
    MasonicPackageHistory,
    MasonicPackageBonuses,
    MasonicPackageEarn,
    GoldCouponTemp,
    FederalReserveGoldPackage,
    FederalReserveGoldPackageHistory,
    FederalReserveGoldPackageBonuses,
    FederalReserveGoldPackageEarn,
    PolicyPackage,
    PolicyPackageHistory,
    PolicyPackageBonuses,
    PolicyPackageEarn,
    ShanghaiCooperation,
    ShanghaiCooperationHistory,
    ShanghaiCooperationBonuses,
    ShanghaiCooperationEarn,
    CashFlow,
    Meeting,
    AttendedMeeting,
    AuthorizeLetter,
    AuthorizeLetterHistory,
    GoldAppreciationPackage,
    GoldAppreciationPackageHistory,
    GoldAppreciationPackageBonuses,
    GoldAppreciationPackageEarn,
    GoldAppreciationPackageFragment,
    PersonalReservePackage,
    PersonalReservePackageHistory,
    PersonalReservePackageBonuses,
    PersonalReservePackageEarn,
    AssetEarnHistory,
    AssetDistributionPackage,
    AssetDistributionPackageHistory,
    AssetDistributionPackageBonuses,
    AssetDistributionPackageEarn,
    AssetDistributionGroupHistory,
    AssetEarnPackage,
    AssetEarnPackageHistory,
    AssetEarnPackageBonuses,
    AssetEarnPackageEarn,
    AssetDailyReleasePackage,
    AssetDailyReleasePackageHistory,
    AssetDailyReleasePackageBonuses,
    AssetDailyReleasePackageEarn,
    AssetDailyReleasePackageEarn,
    SCOInterbankPackage,
    SCOInterbankPackageHistory,
    SCOInterbankPackageBonuses,
    SCOInterbankPackageEarn,
    ApprovalFundPackage,
    ApprovalFundPackageHistory,
    ApprovalFundPackageBonuses,
    AllocationAuthPackage,
    AllocationAuthPackageHistory,
    AllocationAuthPackageBonuses,
    AllocationAuthBankInfo,
    PriorityQueueingPackage,
    PriorityQueueingPackageHistory,
    PriorityQueueingPackageBonuses,
    SharingPlanPackage,
    SharingPlanPackageHistory,
    SharingPlanPackageBonuses,
    SharingPlanPackageEarn,
    NewChapterPackage,
    NewChapterPackageHistory,
    NewChapterPackageBonuses,
    NewChapterPackageEarn,
    SharedHomePackage,
    SharedHomePackageHistory,
    SharedHomePackageBonuses,
    SharedHomePackageEarn,
    ConnectivityThemePackage,
    ConnectivityThemePackageHistory,
    ConnectivityThemePackageBonuses,
    ConnectivityThemePackageEarn,
    StrategyContributionPackage,
    StrategyContributionPackageHistory,
    StrategyContributionPackageBonuses,
    StrategyContributionPackageEarn,
    EconomicTradePackage,
    EconomicTradePackageHistory,
    EconomicTradePackageBonuses,
    EconomicTradePackageEarn,
    PovertyReductionPackage,
    PovertyReductionPackageHistory,
    PovertyReductionPackageBonuses,
    PovertyReductionPackageEarn,
    AccountSecurityVerificationHistory,
    AccountSecurityVerificationPaidHistory,
    ExecutionDisburmentPackage,
    ExecutionDisburmentPackageHistory,
    ExecutionConfirmationHistory,
    AccountSecurityVerificationCouponHistory,
    ExecutionDisburmentCouponHistory,
    BonusSharedPackage,
    BonusSharedPackageHistory,
    BonusSharedPackageBonuses,
};

// Export models + db connection
module.exports = {
    ...models,
    db,
    connect: async () => {
        try {
            await db.authenticate();
            console.log('\x1b[32m[DB]\x1b[0m', 'Connection has been established successfully.');
        } catch (error) {
            console.error('Unable to connect to the database:', error);
        }
    },
    syncDB: async () => {
        try {
            await db.sync(); // use { force: true } to drop & recreate tables
            console.log('\x1b[36m[DB]\x1b[0m Tables synchronized successfully.');
        } catch (err) {
            console.error('Error synchronizing database:', err);
        }
    }
};