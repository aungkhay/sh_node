const express = require('express');

class UserRoute extends express.Router {
    constructor(app) {
        super();

        let FormValidator = require('../helpers/FormValidator.User');
        let Middleware = require('../middlewares/UserMiddleware');
        let middleware = new Middleware(app);

        let AuthController = require('../controllers/users/AuthController');
        let AuthCtrl = new AuthController(app);
        this.get('/get-recaptcha', AuthCtrl.GET_RECAPTCHA);
        this.post('/register', FormValidator.register(), AuthCtrl.REGISTER);
        this.post('/login', FormValidator.login(), AuthCtrl.LOGIN);
        this.get('/profile', middleware.isLoggedIn, AuthCtrl.PROFILE);
        this.post('/logout', middleware.isLoggedIn, AuthCtrl.LOGOUT);
        this.post('/modify-password', FormValidator.modify_password(), middleware.isLoggedIn, AuthCtrl.MODIFY_PASSWORD);
        // this.post('/forgot-password', FormValidator.forgot_password(), AuthCtrl.FORGOT_PASSWORD);
        this.post('/bind-payment-password', FormValidator.bind_payment_password(), middleware.isLoggedIn, AuthCtrl.BIND_PAYMENT_PASSWORD);

        let HomeController = require('../controllers/users/HomeController');
        const HomeCtrl = new HomeController(app);
        // this.get('/get-server-time', middleware.isLoggedIn, HomeCtrl.GET_SERVER_TIME);
        this.get('/get-file-path', middleware.isLoggedIn, HomeCtrl.GET_FILE_PATH);
        // this.get('/get-popup-announcement', HomeCtrl.GET_POPUP_ANNOUNCEMENT);
        this.get('/customer-service/:type', HomeCtrl.GET_CUSTOMER_SERVICE);
        this.get('/notifications', middleware.isLoggedIn, HomeCtrl.NOTIFICATIONS);
        this.get('/notifications/:id/details', middleware.isLoggedIn, HomeCtrl.NOTIFICATION_DETAIL);
        this.post('/notifications/:id/mark-read', middleware.isLoggedIn, HomeCtrl.MARK_NOTIFICATION_READ);
        this.get('/news', middleware.isLoggedIn, HomeCtrl.GET_NEWS);
        this.post('/news/get-sign-url', FormValidator.get_kyc_sign_url(), middleware.isLoggedIn, HomeCtrl.GET_NEWS_SIGN_URL);
        this.post('/news/upload', middleware.isLoggedIn, HomeCtrl.UPLOAD_NEWS_PIC);
        this.post('/news/post', FormValidator.post_news(), middleware.isLoggedIn, HomeCtrl.POST_NEWS);
        this.get('/news/:id/details', middleware.isLoggedIn, HomeCtrl.NEWS_DETAILS);
        this.post('/news/:id/like', middleware.isLoggedIn, HomeCtrl.LIKE_NEWS);
        this.post('/news/:id/report', FormValidator.report_news(), middleware.isLoggedIn, HomeCtrl.REPORT_NEWS);
        this.get('/certificates', middleware.isLoggedIn, HomeCtrl.CERTIFICATES);
        this.get('/my-certificates', middleware.isLoggedIn, HomeCtrl.MY_CERTIFICATES);
        this.post('/certificates/:id/pick', middleware.isLoggedIn, HomeCtrl.PICK_CERTIFICATE);
        this.post('/certificates/:id/use', middleware.isLoggedIn, HomeCtrl.USE_CERTIFICATE);
        this.get('/informations', middleware.isLoggedIn, HomeCtrl.INFORMATION_LIST);
        this.get('/get-digital-aggrement', middleware.isLoggedIn, HomeCtrl.GET_DIGITAL_AGREEMENT);
        this.post('/sign-agreement', middleware.isLoggedIn, HomeCtrl.SIGN_AGREEMENT);
        this.get('/get-welcome-message', middleware.isLoggedIn, HomeCtrl.GET_WELCOME_MESSAGE);
        // this.get('/generate-red-envelop', middleware.isLoggedIn, HomeCtrl.GENERATE_RED_ENVELOP);
        // this.get('/get-red-envelop', middleware.isLoggedIn, HomeCtrl.GET_RED_ENVELOP);
        this.get('/ranks', middleware.isLoggedIn, HomeCtrl.RANKS);
        this.post('/request-next-rank', middleware.isLoggedIn, HomeCtrl.REQUEST_NEXT_RANK);
        this.get('/downline-child-3-level', middleware.isLoggedIn, HomeCtrl.DOWNLINE_CHILD_3_LEVEL);
        this.post('/impeach-child', FormValidator.impeach_child(), middleware.isLoggedIn, HomeCtrl.IMPEACH_CHILD);
        this.get('/impeach-history', middleware.isLoggedIn, HomeCtrl.IMPEACH_HISTORY);
        this.get('/allowance-history', middleware.isLoggedIn, HomeCtrl.ALLOWANCE_HISTORY);
        this.get('/ticket-list', middleware.isLoggedIn, HomeCtrl.TICKET_LIST);
        this.post('/allowances/:id/exchange', middleware.isLoggedIn, HomeCtrl.EXCHANGE_ALLOWANCE);
        this.get('/exchange-history', middleware.isLoggedIn, HomeCtrl.EXCHANGE_HISTORY);
        this.post('/inherit-owner', FormValidator.inherit_owner(), middleware.isLoggedIn, HomeCtrl.INHERIT_OWNER);
        this.post('/upload-inheritance-prove', middleware.isLoggedIn, HomeCtrl.UPLOAD_INHERITANCE_PROVE);
        this.get('/earn-summary', middleware.isLoggedIn, HomeCtrl.EARN_SUMMARY);
        this.get('/earn-history', middleware.isLoggedIn, HomeCtrl.EARN_HISTORY);
        // this.get('/masonic-fund', middleware.isLoggedIn, HomeCtrl.MASONIC_FUND);
        this.post('/get-masonic-fund', middleware.isLoggedIn, HomeCtrl.GET_MASONIC_FUND);
        this.get('/get-banners', HomeCtrl.GET_BANNER);
        this.get('/get-gold-prices', middleware.isLoggedIn, HomeCtrl.GOLD_PRICE);
        this.post('/buy-gold', FormValidator.buy_gold(), middleware.isLoggedIn, HomeCtrl.BUY_GOLD);
        this.post('/sell-gold', FormValidator.buy_gold(), middleware.isLoggedIn, HomeCtrl.SELL_GOLD);
        this.get('/buy-sell-gold-history', middleware.isLoggedIn, HomeCtrl.BUY_SELL_GOLD_HISTORY);
        this.get('/superior-internal-account', middleware.isLoggedIn, HomeCtrl.SUPERIOR_INTERNAL_ACCOUNT);
        this.get('/gold-summary', middleware.isLoggedIn, HomeCtrl.GOLD_SUMMARY);
        this.post('/gold-coupon/:id/exchange-to-gold', middleware.isLoggedIn, HomeCtrl.EXCHANGE_GOLD_BY_GOLD_COUPON);
        this.post('/gold-coupon/:id/exchange-to-balance', middleware.isLoggedIn, HomeCtrl.EXCHANGE_BALANCE_BY_GOLD_COUPON);
        this.get('/gold-coupon/history', middleware.isLoggedIn, HomeCtrl.GOLD_COUPON_HISTORY);
        this.get('/gold-interest-history', middleware.isLoggedIn, HomeCtrl.GOLD_INTEREST_HISTORY);
        this.post('/redempt-code', FormValidator.redempt_code(), middleware.isLoggedIn, HomeCtrl.GET_REDEMPTION_CODE);
        this.get('/reward-history', middleware.isLoggedIn, HomeCtrl.REWARD_HISTORY);
        this.post('/gift-voucher/:id/use', middleware.isLoggedIn, HomeCtrl.USE_GIFT_VOUCHER);
        this.get('/gold-gift-packages', middleware.isLoggedIn, HomeCtrl.GOLD_GIFT_PACKAGE);
        this.post('/gold-gift-packages/:id/buy', middleware.isLoggedIn, HomeCtrl.BUY_GOLD_PACKAGE);
        this.get('/gold-gift-packages/history', middleware.isLoggedIn, HomeCtrl.GOLD_PACKAGE_HISTORY);
        this.get('/authorization-letters', middleware.isLoggedIn, HomeCtrl.AUTHORIZE_LETTERS);
        this.post('/authorization-letters/:id/buy', middleware.isLoggedIn, HomeCtrl.BUY_AUTHORIZATION_LETTER);
        this.get('/authorization-letters/history', middleware.isLoggedIn, HomeCtrl.LETTER_HISTORY);
        this.post('/authorization-letters/:letterId/transfer', FormValidator.transfer_authorize_letter(), middleware.isLoggedIn, HomeCtrl.TRANSFER_AUTHORIZE_LETTER);
        // member state letter
        this.get('/member-state-letter', middleware.isLoggedIn, HomeCtrl.MEMBER_STATE_LETTER);
        this.post('/member-state-letter/use', middleware.isLoggedIn, HomeCtrl.USE_MEMBER_STATE_LETTER);
        this.post('/member-state-letter/buy', middleware.isLoggedIn, HomeCtrl.BUY_MEMBER_STATE_LETTER);
        // 
        this.get('/gold-gift-packages/bonuses', middleware.isLoggedIn, HomeCtrl.GET_GOLD_PACKAGE_BONUS);
        this.get('/gold-gift-packages/repurchase-dialog-info', middleware.isLoggedIn, HomeCtrl.REPURCHASE_PACKAGE_DIALOG);
        this.post('/gold-gift-packages/repurchase', middleware.isLoggedIn, HomeCtrl.REPURCHASE_PACKAGE);
        this.get('/gold-gift-packages/earn-history', middleware.isLoggedIn, HomeCtrl.GOLD_PACKAGE_EARN_HISTORY);
        this.post('/apply-withdraw-active-code', middleware.isLoggedIn, HomeCtrl.APPLY_WITHDRAW_ACTIVE_CODE);
        this.get('/balance-tracking',  middleware.isLoggedIn, HomeCtrl.CASH_FLOW);
        // Masonic Package Routes
        this.get('/masonic-gift-packages', middleware.isLoggedIn, HomeCtrl.MASONIC_GIFT_PACKAGE);
        this.post('/masonic-gift-packages/:id/buy', FormValidator.buy_masonic_package(), middleware.isLoggedIn, HomeCtrl.BUY_MASONIC_PACKAGE);
        this.get('/masonic-gift-packages/history', middleware.isLoggedIn, HomeCtrl.MASONIC_PACKAGE_HISTORY);
        this.get('/masonic-gift-packages/earn-history', middleware.isLoggedIn, HomeCtrl.MASONIC_PACKAGE_EARN_HISTORY);
        this.get('/masonic-gift-packages/bonus-history', middleware.isLoggedIn, HomeCtrl.MASONIC_PACKAGE_BONUS_HISTORY);
        // Federal Reserve Gold Package Routes
        this.get('/federal-reserve-gold-packages', middleware.isLoggedIn, HomeCtrl.FEDERAL_RESERVE_PACKAGE);
        this.get('/free-federal-reserve-gold-packages', middleware.isLoggedIn, HomeCtrl.FREE_FEDERAL_RESERVE_PACKAGE);
        this.post('/federal-reserve-gold-packages/:id/buy', FormValidator.buy_federal_reserve_package(), middleware.isLoggedIn, HomeCtrl.BUY_FEDERAL_RESERVE_PACKAGE);
        this.post('/federal-reserve-gold-packages/:id/get-free', FormValidator.buy_federal_reserve_package(), middleware.isLoggedIn, HomeCtrl.GET_FREE_FEDERAL_RESERVE_PACKAGE);
        this.get('/federal-reserve-gold-packages/history', middleware.isLoggedIn, HomeCtrl.FEDERAL_RESERVE_PACKAGE_HISTORY);
        this.get('/federal-reserve-gold-packages/earn-history', middleware.isLoggedIn, HomeCtrl.FEDERAL_RESERVE_PACKAGE_EARN_HISTORY);
        this.get('/federal-reserve-gold-packages/bonus-history', middleware.isLoggedIn, HomeCtrl.FEDERAL_RESERVE_PACKAGE_BONUS_HISTORY);
        // Policy Package Routes
        this.get('/policy-packages', middleware.isLoggedIn, HomeCtrl.POLICY_PACKAGE);
        this.post('/policy-packages/:id/buy', FormValidator.buy_policy_package(), middleware.isLoggedIn, HomeCtrl.BUY_POLICY_PACKAGE);
        this.get('/policy-packages/history', middleware.isLoggedIn, HomeCtrl.POLICY_PACKAGE_HISTORY);
        this.get('/policy-packages/earn-history', middleware.isLoggedIn, HomeCtrl.POLICY_PACKAGE_EARN_HISTORY);
        this.get('/policy-packages/bonus-history', middleware.isLoggedIn, HomeCtrl.POLICY_PACKAGE_BONUS_HISTORY);
        // Shanghai Cooperation Routes
        this.get('/shanghai-cooperation', middleware.isLoggedIn, HomeCtrl.SHANGHAI_COOPERATION);
        this.get('/free-shanghai-cooperation', middleware.isLoggedIn, HomeCtrl.FREE_SHANGHAI_COOPERATION);
        this.post('/shanghai-cooperation/:id/buy', FormValidator.buy_shanghai_cooperation(), middleware.isLoggedIn, HomeCtrl.BUY_SHANGHAI_COOPERATION);
        this.post('/shanghai-cooperation/:id/get-free', FormValidator.buy_shanghai_cooperation(), middleware.isLoggedIn, HomeCtrl.GET_FREE_SHANGHAI_COOPERATION);
        this.get('/shanghai-cooperation/history', middleware.isLoggedIn, HomeCtrl.SHANGHAI_COOPERATION_HISTORY);
        this.get('/shanghai-cooperation/earn-history', middleware.isLoggedIn, HomeCtrl.SHANGHAI_COOPERATION_EARN_HISTORY);
        this.get('/shanghai-cooperation/bonus-history', middleware.isLoggedIn, HomeCtrl.SHANGHAI_COOPERATION_BONUS_HISTORY);
        // Gold Appreciation Package Routes
        this.get('/gold-appreciation-packages', middleware.isLoggedIn, HomeCtrl.GOLD_APPRECIATION_PACKAGE);
        this.get('/free-gold-appreciation-packages', middleware.isLoggedIn, HomeCtrl.FREE_GOLD_APPRECIATION_PACKAGE);
        this.post('/gold-appreciation-packages/:id/buy', FormValidator.buy_gold_appreciation_package(), middleware.isLoggedIn, HomeCtrl.BUY_GOLD_APPRECIATION_PACKAGE);
        this.post('/gold-appreciation-packages/:id/get-free', FormValidator.buy_gold_appreciation_package(), middleware.isLoggedIn, HomeCtrl.GET_FREE_GOLD_APPRECIATION_PACKAGE);
        this.get('/gold-appreciation-packages/history', middleware.isLoggedIn, HomeCtrl.GOLD_APPRECIATION_PACKAGE_HISTORY);
        this.get('/gold-appreciation-packages/earn-history', middleware.isLoggedIn, HomeCtrl.GOLD_APPRECIATION_PACKAGE_EARN_HISTORY);
        this.get('/gold-appreciation-packages/bonus-history', middleware.isLoggedIn, HomeCtrl.GOLD_APPRECIATION_PACKAGE_BONUS_HISTORY);
        this.get('/gold-appreciation-packages/fragments', middleware.isLoggedIn, HomeCtrl.GOLD_APPRECIATION_PACKAGE_FRAGMENTS);
        this.post('/gold-appreciation-packages/fragments/exchange', middleware.isLoggedIn, HomeCtrl.EXCHANGE_GOLD_APPRECIATION_PACKAGE_FRAGMENT);
        // Personal Reserve Plan Routes
        this.get('/personal-reserve-packages', middleware.isLoggedIn, HomeCtrl.PERSONAL_RESERVE_PACKAGE);
        this.post('/personal-reserve-packages/:id/buy', FormValidator.buy_personal_reserve_package(), middleware.isLoggedIn, HomeCtrl.BUY_PERSONAL_RESERVE_PACKAGE);
        this.get('/personal-reserve-packages/history', middleware.isLoggedIn, HomeCtrl.PERSONAL_RESERVE_PACKAGE_HISTORY);
        this.get('/personal-reserve-packages/earn-history', middleware.isLoggedIn, HomeCtrl.PERSONAL_RESERVE_PACKAGE_EARN_HISTORY);
        this.get('/personal-reserve-packages/bonus-history', middleware.isLoggedIn, HomeCtrl.PERSONAL_RESERVE_PACKAGE_BONUS_HISTORY);
        // Asset Distribution Plan Routes
        this.get('/asset-distribution-packages', middleware.isLoggedIn, HomeCtrl.ASSET_DISTRIBUTION_PACKAGE);
        this.post('/asset-distribution-packages/:id/buy', FormValidator.buy_asset_distribution_package(), middleware.isLoggedIn, HomeCtrl.BUY_ASSET_DISTRIBUTION_PACKAGE);
        this.get('/asset-distribution-packages/history', middleware.isLoggedIn, HomeCtrl.ASSET_DISTRIBUTION_PACKAGE_HISTORY);
        this.get('/asset-distribution-packages/earn-history', middleware.isLoggedIn, HomeCtrl.ASSET_DISTRIBUTION_PACKAGE_EARN_HISTORY);
        this.get('/asset-distribution-packages/bonus-history', middleware.isLoggedIn, HomeCtrl.ASSET_DISTRIBUTION_PACKAGE_BONUS_HISTORY);
        // Asset Earn Package Routes
        this.get('/asset-earn-packages', middleware.isLoggedIn, HomeCtrl.ASSET_EARN_PACKAGE);
        this.post('/asset-earn-packages/:id/buy', FormValidator.buy_asset_earn_package(), middleware.isLoggedIn, HomeCtrl.BUY_ASSET_EARN_PACKAGE);
        this.get('/asset-earn-packages/history', middleware.isLoggedIn, HomeCtrl.ASSET_EARN_PACKAGE_HISTORY);
        this.get('/asset-earn-packages/earn-history', middleware.isLoggedIn, HomeCtrl.ASSET_EARN_PACKAGE_EARN_HISTORY);
        this.get('/asset-earn-packages/bonus-history', middleware.isLoggedIn, HomeCtrl.ASSET_EARN_PACKAGE_BONUS_HISTORY);
        // Asset Daily Release Package Routes
        this.get('/asset-daily-release-packages', middleware.isLoggedIn, HomeCtrl.ASSET_DAILY_RELEASE_PACKAGE);
        this.post('/asset-daily-release-packages/:id/buy', FormValidator.buy_asset_daily_release_package(), middleware.isLoggedIn, HomeCtrl.BUY_ASSET_DAILY_RELEASE_PACKAGE);
        this.get('/asset-daily-release-packages/history', middleware.isLoggedIn, HomeCtrl.ASSET_DAILY_RELEASE_PACKAGE_HISTORY);
        this.get('/asset-daily-release-packages/earn-history', middleware.isLoggedIn, HomeCtrl.ASSET_DAILY_RELEASE_PACKAGE_EARN_HISTORY);
        this.get('/asset-daily-release-packages/bonus-history', middleware.isLoggedIn, HomeCtrl.ASSET_DAILY_RELEASE_PACKAGE_BONUS_HISTORY);
        // SCO Interbank Routes
        this.get('/sco-interbank-packages', middleware.isLoggedIn, HomeCtrl.SCO_INTERBANK_PACKAGE);
        this.post('/sco-interbank-packages/:id/buy', FormValidator.buy_sco_interbank_package(), middleware.isLoggedIn, HomeCtrl.BUY_SCO_INTERBANK_PACKAGE);
        this.get('/sco-interbank-packages/history', middleware.isLoggedIn, HomeCtrl.SCO_INTERBANK_PACKAGE_HISTORY);
        this.get('/sco-interbank-packages/earn-history', middleware.isLoggedIn, HomeCtrl.SCO_INTERBANK_PACKAGE_EARN_HISTORY);
        this.get('/sco-interbank-packages/bonus-history', middleware.isLoggedIn, HomeCtrl.SCO_INTERBANK_PACKAGE_BONUS_HISTORY);
        this.post('/sco-interbank-packages/transfer-verified-assets-to-balance', FormValidator.transfer_sco_verified_assets_to_balance(), middleware.isLoggedIn, HomeCtrl.TRANSFER_SCO_VERIFIED_ASSETS_TO_BALANCE);
        // Approval Fund Routes
        this.get('/approval-fund-packages', middleware.isLoggedIn, HomeCtrl.APPROVAL_FUND_PACKAGE);
        this.post('/approval-fund-packages/:id/buy', FormValidator.buy_approval_fund_package(), middleware.isLoggedIn, HomeCtrl.BUY_APPROVAL_FUND_PACKAGE);
        this.get('/approval-fund-packages/history', middleware.isLoggedIn, HomeCtrl.APPROVAL_FUND_PACKAGE_HISTORY);
        this.get('/approval-fund-packages/bonus-history', middleware.isLoggedIn, HomeCtrl.APPROVAL_FUND_PACKAGE_BONUS_HISTORY);
        // Allocation Auth Routes
        this.get('/allocation-auth-packages', middleware.isLoggedIn, HomeCtrl.ALLOCATION_AUTH_PACKAGE);
        this.post('/allocation-auth-packages/:id/buy', FormValidator.buy_allocation_auth_package(), middleware.isLoggedIn, HomeCtrl.BUY_ALLOCATION_AUTH_PACKAGE);
        this.get('/allocation-auth-packages/history', middleware.isLoggedIn, HomeCtrl.ALLOCATION_AUTH_PACKAGE_HISTORY);
        this.get('/allocation-auth-packages/bonus-history', middleware.isLoggedIn, HomeCtrl.ALLOCATION_AUTH_PACKAGE_BONUS_HISTORY);
        this.post('/allocation-auth-packages/bind-bank', FormValidator.bind_allocation_auth_bank(), middleware.isLoggedIn, HomeCtrl.BIND_ALLOCATION_AUTH_BANK);
        // Priority Queueing Package Routes
        this.get('/priority-queueing-packages', middleware.isLoggedIn, HomeCtrl.PRIORITY_QUEUEING_PACKAGE);
        this.post('/priority-queueing-packages/:id/buy', FormValidator.buy_priority_queueing_package(), middleware.isLoggedIn, HomeCtrl.BUY_PRIORITY_QUEUEING_PACKAGE);
        this.get('/priority-queueing-packages/history', middleware.isLoggedIn, HomeCtrl.PRIORITY_QUEUEING_PACKAGE_HISTORY);
        this.get('/priority-queueing-packages/bonus-history', middleware.isLoggedIn, HomeCtrl.PRIORITY_QUEUEING_PACKAGE_BONUS_HISTORY);
        // Sharing Plan Package Routes
        this.get('/sharing-plan-packages', middleware.isLoggedIn, HomeCtrl.SHARING_PLAN_PACKAGE);
        this.post('/sharing-plan-packages/:id/buy', FormValidator.buy_sharing_plan_package(), middleware.isLoggedIn, HomeCtrl.BUY_SHARING_PLAN_PACKAGE);
        this.get('/sharing-plan-packages/history', middleware.isLoggedIn, HomeCtrl.SHARING_PLAN_PACKAGE_HISTORY);
        this.get('/sharing-plan-packages/earn-history', middleware.isLoggedIn, HomeCtrl.SHARING_PLAN_PACKAGE_EARN_HISTORY);
        this.get('/sharing-plan-packages/bonus-history', middleware.isLoggedIn, HomeCtrl.SHARING_PLAN_PACKAGE_BONUS_HISTORY);
        // New Chapter Package Routes
        this.get('/new-chapter-packages', middleware.isLoggedIn, HomeCtrl.NEW_CHAPTER_PACKAGE);
        this.post('/new-chapter-packages/:id/buy', FormValidator.buy_new_chapter_package(), middleware.isLoggedIn, HomeCtrl.BUY_NEW_CHAPTER_PACKAGE);
        this.get('/new-chapter-packages/history', middleware.isLoggedIn, HomeCtrl.NEW_CHAPTER_PACKAGE_HISTORY);
        this.get('/new-chapter-packages/earn-history', middleware.isLoggedIn, HomeCtrl.NEW_CHAPTER_PACKAGE_EARN_HISTORY);
        this.get('/new-chapter-packages/bonus-history', middleware.isLoggedIn, HomeCtrl.NEW_CHAPTER_PACKAGE_BONUS_HISTORY);
        // Shared Home Package Routes
        this.get('/shared-home-packages', middleware.isLoggedIn, HomeCtrl.SHARED_HOME_PACKAGE);
        this.post('/shared-home-packages/:id/buy', FormValidator.buy_shared_home_package(), middleware.isLoggedIn, HomeCtrl.BUY_SHARED_HOME_PACKAGE);
        this.get('/shared-home-packages/history', middleware.isLoggedIn, HomeCtrl.SHARED_HOME_PACKAGE_HISTORY);
        this.get('/shared-home-packages/:id/earn-history', middleware.isLoggedIn, HomeCtrl.SHARED_HOME_PACKAGE_EARN_HISTORY);
        this.get('/shared-home-packages/bonus-history', middleware.isLoggedIn, HomeCtrl.SHARED_HOME_PACKAGE_BONUS_HISTORY);
        // Connectivity Theme Package Routes
        this.get('/connectivity-theme-packages', middleware.isLoggedIn, HomeCtrl.CONNECTIVITY_THEME_PACKAGE);
        this.post('/connectivity-theme-packages/:id/buy', FormValidator.buy_connectivity_theme_package(), middleware.isLoggedIn, HomeCtrl.BUY_CONNECTIVITY_THEME_PACKAGE);
        this.get('/connectivity-theme-packages/history', middleware.isLoggedIn, HomeCtrl.CONNECTIVITY_THEME_PACKAGE_HISTORY);
        this.get('/connectivity-theme-packages/earn-history', middleware.isLoggedIn, HomeCtrl.CONNECTIVITY_THEME_PACKAGE_EARN_HISTORY);
        this.get('/connectivity-theme-packages/bonus-history', middleware.isLoggedIn, HomeCtrl.CONNECTIVITY_THEME_PACKAGE_BONUS_HISTORY);
        // Strategy Contribution Package Routes
        this.get('/strategy-contribution-packages', middleware.isLoggedIn, HomeCtrl.STRATEGY_CONTRIBUTION_PACKAGE);
        this.post('/strategy-contribution-packages/:id/buy', FormValidator.buy_strategy_contribution_package(), middleware.isLoggedIn, HomeCtrl.BUY_STRATEGY_CONTRIBUTION_PACKAGE);
        this.get('/strategy-contribution-packages/history', middleware.isLoggedIn, HomeCtrl.STRATEGY_CONTRIBUTION_PACKAGE_HISTORY);
        this.get('/strategy-contribution-packages/earn-history', middleware.isLoggedIn, HomeCtrl.STRATEGY_CONTRIBUTION_PACKAGE_EARN_HISTORY);
        this.get('/strategy-contribution-packages/bonus-history', middleware.isLoggedIn, HomeCtrl.STRATEGY_CONTRIBUTION_PACKAGE_BONUS_HISTORY);
        this.get('/strategy-contribution-packages/check-next-payment-date', middleware.isLoggedIn, HomeCtrl.STRATEGY_CONTRIBUTION_CHECK_NEXT_PAYMENT_DATE);
        this.post('/strategy-contribution-packages/:id/payment', middleware.isLoggedIn, HomeCtrl.STRATEGY_CONTRIBUTION_PAYMENT);
        this.get('/free-connectivity-theme-package', middleware.isLoggedIn, HomeCtrl.FREE_CONNECTIVITY_THEME_PACKAGE);
        this.post('/new-register-user/get-free-connectivity-theme-package', middleware.isLoggedIn, HomeCtrl.NEW_REGISTER_USER_GET_FREE_CONNECTIVITY_THEME_PACKAGE);
        this.get('/free-shared-home-package', middleware.isLoggedIn, HomeCtrl.FREE_SHARED_HOME_PACKAGE);
        this.post('/new-register-user/get-free-shared-home-package', middleware.isLoggedIn, HomeCtrl.NEW_REGISTER_USER_GET_FREE_SHARED_HOME_PACKAGE);
        this.post('/strategy-contribution-packages/history/:id/pay-all', middleware.isLoggedIn, HomeCtrl.STRATEGY_CONTRIBUTION_PAY_ALL);
        // Economic Trade Package Routes
        this.get('/economic-trade-packages', middleware.isLoggedIn, HomeCtrl.ECONOMIC_TRADE_PACKAGE);
        this.post('/economic-trade-packages/:id/buy', FormValidator.buy_economic_trade_package(), middleware.isLoggedIn, HomeCtrl.BUY_ECONOMIC_TRADE_PACKAGE);
        this.get('/economic-trade-packages/history', middleware.isLoggedIn, HomeCtrl.ECONOMIC_TRADE_PACKAGE_HISTORY);
        this.get('/economic-trade-packages/earn-history', middleware.isLoggedIn, HomeCtrl.ECONOMIC_TRADE_PACKAGE_EARN_HISTORY);
        this.get('/economic-trade-packages/bonus-history', middleware.isLoggedIn, HomeCtrl.ECONOMIC_TRADE_PACKAGE_BONUS_HISTORY);
        // Poverty Reduction Package Routes
        this.get('/poverty-reduction-packages', middleware.isLoggedIn, HomeCtrl.POVERTY_REDUCTION_PACKAGE);
        this.post('/poverty-reduction-packages/:id/buy', FormValidator.buy_poverty_reduction_package(), middleware.isLoggedIn, HomeCtrl.BUY_POVERTY_REDUCTION_PACKAGE);
        this.get('/poverty-reduction-packages/history', middleware.isLoggedIn, HomeCtrl.POVERTY_REDUCTION_PACKAGE_HISTORY);
        this.get('/poverty-reduction-packages/earn-history', middleware.isLoggedIn, HomeCtrl.POVERTY_REDUCTION_PACKAGE_EARN_HISTORY);
        this.get('/poverty-reduction-packages/bonus-history', middleware.isLoggedIn, HomeCtrl.POVERTY_REDUCTION_PACKAGE_BONUS_HISTORY);
        // Account Security Verification Routes
        this.get('/account-security-verification', middleware.isLoggedIn, HomeCtrl.ACCOUNT_SECURITY_VERIFICATION);
        this.post('/account-security-verification/pay', FormValidator.pay_for_account_security_verification(), middleware.isLoggedIn, HomeCtrl.PAY_FOR_ACCOUNT_SECURITY_VERIFICATION);
        this.post('/account-security-verification/verify', FormValidator.account_security_verification(), middleware.isLoggedIn, HomeCtrl.VERIFY_ACCOUNT_SECURITY);
        this.post('/get-account-security-vertification-coupon', middleware.isLoggedIn, HomeCtrl.GET_ACCOUNT_SECURITY_VERTIFICATION_COUPON);
        // Implementation Distribution Package Routes
        this.get('/execution-disburment-packages', middleware.isLoggedIn, HomeCtrl.EXECUTION_DISBURMENT_PACKAGE);
        this.post('/execution-disburment-packages/:id/buy', FormValidator.buy_implementation_distribution_package(), middleware.isLoggedIn, HomeCtrl.BUY_EXECUTION_DISBURMENT_PACKAGE);
        this.get('/execution-disburment-packages/history', middleware.isLoggedIn, HomeCtrl.EXECUTION_DISBURMENT_PACKAGE_HISTORY);
        // Implementation Confirmation Package Routes
        this.get('/execution-confirmation-packages', middleware.isLoggedIn, HomeCtrl.EXECUTION_CONFIRMATION_PACKAGE);
        this.post('/execution-confirmation-packages/pay', FormValidator.pay_for_execution_confirmation_package(), middleware.isLoggedIn, HomeCtrl.EXECUTION_CONFIRMATION_PACKAGE_PAY);
        this.get('/execution-confirmation-packages/history', middleware.isLoggedIn, HomeCtrl.EXECUTION_CONFIRMATION_PACKAGE_HISTORY);
        this.post('/execution-confirmation-packages/edit-verified-history', FormValidator.account_security_verification(), middleware.isLoggedIn, HomeCtrl.EDIT_ACCOUNT_SECURITY_VERTIFICATION);
        this.post('/get-execution-disburment-coupon', middleware.isLoggedIn, HomeCtrl.GET_EXECUTION_DISBURMENT_COUPON);
        this.get('/security-execution-coupon-history', middleware.isLoggedIn, HomeCtrl.SECURITY_EXECUTION_COUPON_HISTORY);
        // Bonus Shared Package Routes
        this.get('/bonus-shared-packages', middleware.isLoggedIn, HomeCtrl.BONUS_SHARED_PACKAGE);
        this.post('/bonus-shared-packages/:id/buy', FormValidator.buy_bonus_shared_package(), middleware.isLoggedIn, HomeCtrl.BUY_BONUS_SHARED_PACKAGE);
        this.get('/bonus-shared-packages/history', middleware.isLoggedIn, HomeCtrl.BONUS_SHARED_PACKAGE_HISTORY);
        this.get('/bonus-shared-packages/bonus-history', middleware.isLoggedIn, HomeCtrl.BONUS_SHARED_PACKAGE_BONUS_HISTORY);
        
        // Meeting Routes
        this.get('/meetings/active', middleware.isLoggedIn, HomeCtrl.ACTIVE_MEETING);
        this.post('/meetings/:id/check-code/:code', middleware.isLoggedIn, HomeCtrl.CHECK_MEETING_CODE);
        // this.post('/meetings/:id/join/:code', middleware.isLoggedIn, HomeCtrl.JOIN_MEETING);
        this.get('/meetings/attended', middleware.isLoggedIn, HomeCtrl.ATTENDED_MEETINGS);
        // All product
        this.get('/all-product-history', middleware.isLoggedIn, HomeCtrl.ALL_PRODUCT_HISTORY);
        this.get('/all-product-earn-history', middleware.isLoggedIn, HomeCtrl.ALL_PRODUCT_EARNING_HISTORY);
        this.get('/all-product-bonus-history', middleware.isLoggedIn, HomeCtrl.ALL_PRODUCT_BONUS_HISTORY);
        // Asset Earn History
        this.get('/assets/earn-history', middleware.isLoggedIn, HomeCtrl.ASSET_EARN_HISTORY);
        this.get('/assets/earn-summary', middleware.isLoggedIn, HomeCtrl.ASSET_SUMMARY);
        this.get('/assets/distributed-asset-history', middleware.isLoggedIn, HomeCtrl.DISTRIBUTED_ASSET_HISTORY);

        let UserController = require('../controllers/users/UserController');
        const UserCtrl = new UserController(app);
        this.post('/kyc/verify', FormValidator.verify_kyc(), middleware.isLoggedIn, UserCtrl.VERIFY_KYC);
        this.post('/kyc/get-kyc-sign-url', FormValidator.get_kyc_sign_url(), middleware.isLoggedIn, UserCtrl.GET_KYC_SIGN_URL);
        this.post('/kyc/:type/upload', middleware.isLoggedIn, UserCtrl.UPLOAD_KYC);
        this.get('/kyc/info', middleware.isLoggedIn, UserCtrl.KYC_INFO);
        // this.post('/payment-method/bind', FormValidator.bind_payment_method(), middleware.isLoggedIn, UserCtrl.BIND_PAYMENT_METHOD);
        this.post('/payment-method/get-sign-url', FormValidator.get_kyc_sign_url(), middleware.isLoggedIn, UserCtrl.GET_PAYMENT_METHOD_SIGN_URL);
        this.post('/payment-method/:type/upload', middleware.isLoggedIn, UserCtrl.UPLOAD_PAYMENT_METHOD);
        this.post('/payment-method/bind-bank', FormValidator.bind_bank(), middleware.isLoggedIn, UserCtrl.BIND_BANK);
        this.post('/payment-method/bind-alipay', FormValidator.bind_alipay(), middleware.isLoggedIn, UserCtrl.BIND_ALIPAY);
        this.post('/payment-method/bind-fenxiang', FormValidator.bind_fenxiang(), middleware.isLoggedIn, UserCtrl.BIND_FENXIANG);
        this.get('/payment-method/info', middleware.isLoggedIn, UserCtrl.PAYMENT_METHOD_INFO);
        this.post('/bind-address', FormValidator.bind_address(), middleware.isLoggedIn, UserCtrl.BIND_ADDRESS);
        this.post('/upload-profile-picture', middleware.isLoggedIn, UserCtrl.UPLOAD_PROFILE_PICTURE);
        this.get('/teams', middleware.isLoggedIn, UserCtrl.TEAM);

        let TransactionController = require('../controllers/users/TransactionController');
        let TxnCtl = new TransactionController(app);
        this.post('/recharge-callback/:orderNo/:merchantId/:userId', TxnCtl.RECHARGE_CALLBACK);
        this.get('/deposit-methods', middleware.isLoggedIn, TxnCtl.DEPOSIT_METHOD);
        this.get('/payment-channels/:method_id', middleware.isLoggedIn, TxnCtl.GET_PAYMENT_CHANNELS);
        this.post('/deposit/:channel_id', FormValidator.deposit(), middleware.isLoggedIn, TxnCtl.DEPOSIT);
        this.get('/deposit-history', middleware.isLoggedIn, TxnCtl.DEPOSIT_HISTORY);

        this.post('/withdraw-callback/:orderNo/:merchantId/:userId', TxnCtl.WITHDRAW_CALLBACK);
        this.get('/withdraw-channels/:method_id', middleware.isLoggedIn, TxnCtl.GET_WITHDRAW_CHANNELS);
        this.get('/withdraw-methods', middleware.isLoggedIn, TxnCtl.WITHDRAW_METHOD);
        this.post('/withdraw', FormValidator.withdraw(), middleware.isLoggedIn, TxnCtl.WITHDRAW_V1);
        this.post('/withdraw-by-third-party', FormValidator.withdraw(), middleware.isLoggedIn, TxnCtl.WITHDRAW_V2);
        this.get('/withdraw-history', middleware.isLoggedIn, TxnCtl.WITHDRAW_HISTORY);
        this.post('/transfer-balance-to-reserve-fund', FormValidator.transfer(), middleware.isLoggedIn, TxnCtl.TRANSFER_BALANCE_TO_RESERVE_FUND);
        // this.post('/transfer-referral-bonus-to-balance', FormValidator.transfer(), middleware.isLoggedIn, TxnCtl.TRANSFER_REFERRAL_BONUS_TO_BALANCE);
        this.get('/referral-bonus-coupons', middleware.isLoggedIn, TxnCtl.REFERRAL_BONUS_COUPONS);
        this.post('/transfer-referral-bonus-to-balance-by-coupon/:id', middleware.isLoggedIn, TxnCtl.TRANSFER_REFERRAL_BONUS_TO_BALANCE_BY_COUPON);
        // this.post('/transfer-referral-bonus-to-reserve-fund', FormValidator.transfer(), middleware.isLoggedIn, TxnCtl.TRANSFER_REFERRAL_BONUS_TO_RESERVE_FUND);
        this.post('/transfer-referral-bonus-to-reserve-fund-by-coupon/:id', middleware.isLoggedIn, TxnCtl.TRANSFER_REFERRAL_BONUS_TO_RESERVE_FUND_BY_COUPON);
        this.post('/transfer-allowance-to-balance', FormValidator.transfer(), middleware.isLoggedIn, TxnCtl.TRANSFER_ALLOWANCE_TO_BALANCE);
        // this.post('/transfer-balance-to-earn', FormValidator.transfer(), middleware.isLoggedIn, TxnCtl.TRANSFER_BALANCE_TO_EARN);
        this.post('/transfer-earn-to-balance', FormValidator.transfer(), middleware.isLoggedIn, TxnCtl.TRANSFER_EARN_TO_BALANCE);
        this.post('/transfer-gold-interest-to-balance', FormValidator.transfer(), middleware.isLoggedIn, TxnCtl.TRANSFER_GOLD_INTEREST_TO_BALANCE);
        this.get('/balance-transfers/get-receiver-account', middleware.isLoggedIn, TxnCtl.GET_RECEIVER_ACCOUNT);
        this.post('/balance-transfers/send', FormValidator.balance_transfer(), middleware.isLoggedIn, TxnCtl.TRANSFER_BALANCE);
        this.get('/balance-transfers/history', middleware.isLoggedIn, TxnCtl.BALANCE_TRANSFER_HISTORY);

        // Spring Festival Event Routes
        let SpringFestivalEventController = require('../controllers/users/SpringFestivalEventController');
        const SpringFestivalEventCtrl = new SpringFestivalEventController(app);
        this.post('/spring-festival-event/check-in', middleware.isLoggedIn, SpringFestivalEventCtrl.CHECK_IN_EVENT);
        this.post('/spring-festival-event/repair-card/:id/use', middleware.isLoggedIn, SpringFestivalEventCtrl.USE_REPAIR_CARD);
        this.get('/spring-festival-event/logs', middleware.isLoggedIn, SpringFestivalEventCtrl.CHECK_IN_LOGS);

        // Gold Plan Check-In Routes
        let GoldPlanCheckInController = require('../controllers/users/GoldPlanCheckInController');
        const GoldPlanCheckInCtrl = new GoldPlanCheckInController(app);
        this.post('/gold-plan/check-in', middleware.isLoggedIn, GoldPlanCheckInCtrl.CHECK_IN);
        this.get('/gold-plan/check-in-history', middleware.isLoggedIn, GoldPlanCheckInCtrl.CHECK_IN_HISTORY);
    }
}

module.exports = UserRoute