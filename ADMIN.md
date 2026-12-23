# Admin's API Documentation

### Base URL
``` js
const baseURL = 'http://127.0.0.1:2580/api';
```

### Response Format
``` json
{
    "code": 1000,
    "success": true,
    "message": "Success",
    "data": {}, // Object Or Array
    "errors": {} // When response code is 1002
}
```

### Request Data Sample
``` js
const url = `${baseURL}/endpoint`;
axios.post(url, {
    data: "encrypted data"
});
```

### Request Params Sample
``` js
const url = `${baseURL}/endpoint?data=${encryptedParams}`
// Example
axios.post(url, {
    params: {
        data: "encrypted params"
    }
})
```

### Authorization Header
``` json
{
    "Accept": "application/json",
    "Content-Type": "application/json",
    "Authorization": "Berear {token}"
}
```

### AES
``` js
const encrypt = (phrase, KEY, IV) => {
    let key = CryptoJS.enc.Utf8.parse(KEY);
    let iv = CryptoJS.enc.Utf8.parse(IV);

    let srcs = CryptoJS.enc.Utf8.parse(phrase);
    const encrypted = CryptoJS.AES.encrypt(srcs, key, {
        iv: iv,
        mode: CryptoJS.mode.ECB,
        padding: CryptoJS.pad.Pkcs7
    });

    return CryptoJS.enc.Base64.stringify(encrypted.ciphertext);
}

const decrypt = (phrase, KEY, IV) => {
    let key = CryptoJS.enc.Utf8.parse(KEY)
    let iv = CryptoJS.enc.Utf8.parse(IV)

    let base64 = CryptoJS.enc.Base64.parse(phrase);
    let src = CryptoJS.enc.Base64.stringify(base64);

    const decrypt = CryptoJS.AES.decrypt(src, key, {
        iv: iv,
        mode: CryptoJS.mode.ECB,
        padding: CryptoJS.pad.Pkcs7
    });

    const decryptedStr = decrypt.toString(CryptoJS.enc.Utf8);

    return decryptedStr.toString();
}
```

### Recaptcha
``` js
// [GET]
const url = `${baseURL}/get-recaptcha`;
```

### Login
``` js
// [GET] Check account enable 2FA
const url = `${baseURL}/check-2fa-enabled?phone=${phoneNumber}`;

// [POST]
const url = `${baseURL}/login`;
const data = {
    phone: "13914736900",
    password: "Sai@1234",
    uuid: "cab2d2b8-8439-47dd-b1f9-f25c0aee6842",
    verification_code: "c37MR"
}
```
### OSS File Path
``` js
// [GET]
const url = `${baseURL}/get-file-path`;
```
### Profile
``` js
// [GET]
const url = `${baseURL}/profile`;
```
### Logout
``` js
// [POST] 
const url = `${baseURL}/logout`;
```

### Configurations
``` js
// [GET] Config List
const url = `${baseURL}/configs`;

// [POST] Update
const url = `${baseURL}/configs/${configID}/update`;
const data = {
    title: "Title",
    val: 3,
    description: "Description"
}
```

### Certificates
``` js
// [GET] List
const url = `${baseURL}/certificates`;
const params = {
    page: 1,
    perPage: 10,
    status: 0, // 0 => Disabled | | 1 => Enabled
    startTime: '2025-11-06 00:00:00',
    endTime: '2025-11-06 23:59:59',
}

// [POST] create
const url = `${baseURL}/certificates/create`;
const data = {
    title: "Cert Name",
    pic: ""
}

// [POST] Update
const url = `${baseURL}/certificates/${certID}/update`;
const data = {
    title: "Cert Name",
    pic: ""
}

// [POST] Switch Status
const url = `${baseURL}/certificates/${certID}/update-status`;
const data = {
    status: 0 // 0 => Disabled | 1 => Enabled
}

// [POST] Upload
const url = `${baseURL}/certificates/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [POST] Delete
const url = `${baseURL}/certificates/${certID}/delete`;
```
### Deposit | Withdraw
``` js
// [GET] Deposit List
const url = `${baseURL}/deposit-list`;
const params = { 
    page: 1, 
    perPage: 10,
    phone: '',
    viewInferior: 0, // 1 => view all child
    status: 0, // 0 => PENDIGN | 1 => SUCCESS | 2 => FAILED
    startTime: '2025-11-06 00:00:00',
    endTime: '2025-11-06 23:59:59',
}

// [POST] Approve
const url = `${baseURL}/deposit-list/${depositID}/approve`;

// [POST] Denied
const url = `${baseURL}/deposit-list/${depositID}/reject`;

// [GET] Withdraw List
const url = `${baseURL}/withdraw-list`;
const params = { 
    page: 1, 
    perPage: 10,
    phone: '',
    viewInferior: 0, // 1 => view all child
    status: 0, // 0 => PENDIGN | 1 => SUCCESS | 2 => FAILED
    startTime: '2025-11-06 00:00:00',
    endTime: '2025-11-06 23:59:59',
}

// [POST] 提现驳回
const url = `${baseURL}/withdraw-list/${withdrawID}/reject`;

// [GET] Export Withdraw
const url = `${baseURL}/export-withdraw`;
const params = {
    phone: '',
    viewInferior: 0, // 1 => view all child
    status: 0, // 0 => PENDIGN | 1 => SUCCESS | 2 => FAILED
    startTime: '2025-11-06 00:00:00',
    endTime: '2025-11-06 23:59:59',
}

// [POST] Export Withdraw by phone numbers
const url = `${baseURL}/export-withdraw-by-phone_numbers`;
const data = {
    phone_numbers: [],
    status: 0, // 0 => PENDIGN | 1 => SUCCESS | 2 => FAILED (Optional)
}

// [POST] Import Withdraw
const url = `${baseURL}/import-withdraw`;
const formData = new FormData();
formData.append('file', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);
```
### Earn
``` js
// [GET] History
const url = `${baseURL}/earns`;
const params = { 
    page: 1, 
    perPage: 10,
    phone: '',
    startTime: '2025-11-06 00:00:00',
    endTime: '2025-11-06 23:59:59', 
}
```
### Impeachment 弹劾
``` js
// [GET] List
const url = `${baseURL}/impeaches`;
const params = { 
    page: 1, 
    perPage: 10,
    phone: '',
    type: 0, // 1 => 降薪 | 2 => 停职 | 3 => 封禁
    startTime: '2025-11-06 00:00:00',
    endTime: '2025-11-06 23:59:59', 
}

// [POST] Upldate
const url = `${baseURL}/impeaches/${impeachID}/update`;
const data = {
    status: "APPROVED" // DENIED
}
```
### Informations 素材列表
``` js
// [GET] List
const url = `${baseURL}/informations`;
const params = { 
    page: 1, 
    perPage: 10,
    status: 0, // 0 => Disabled | 1 => Enabled
    startTime: '2025-11-06 00:00:00',
    endTime: '2025-11-06 23:59:59', 
}

// [POST] Create
const url = `${baseURL}/informations/create`;
const data = {
    title: 'Information',
    content: 'HTML content',
    pic: ""
}

// [POST] Update
const url = `${baseURL}/informations/${infoID}/update`;
const data = {
    title: 'Information',
    content: 'HTML content',
    pic: ""
}

// [POST] Switch Status
const url = `${baseURL}/informations/${infoID}/update-status`;
const data = {
    status: 0 // 0 => Disabled | 1 => Enabled
}

// [POST] Upload
const url = `${baseURL}/informations/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [POST] Delete
const url = `${baseURL}/informations/${infoID}/delete`;
```
### Inheritance 转入继承
``` js
// [GET] List
const url = `${baseURL}/inherits`;
const params = { 
    page: 1, 
    perPage: 10,
    status: '', // 'PENDING','APPROVED','DENIED'
    startTime: '2025-11-06 00:00:00',
    endTime: '2025-11-06 23:59:59', 
}

// [POST] Update
const url = `${baseURL}/inherits/${inheritID}/update`;
const data = {
    status: 'APPROVED' // DENIED
}
```
### 共济基金记录
``` js
// [GET] List
const url = `${baseURL}/masonic-fund-history`;
const params = { 
    page: 1, 
    perPage: 10,
    phone: '',
    startTime: '2025-11-06 00:00:00',
    endTime: '2025-11-06 23:59:59',
    isImport: 0, // 0 => No | 1 => Yes
    status: '', // PENDING,APPROVED,DENIED
}

// [POST] Substract Fund
const url = `${baseURL}/masonic-fund/substract`;
const formData = new FormData();
formData.append('file', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [GET] Temp History
const url = `${baseURL}/masonic-fund/temp-history`;
const params = { 
    page: 1, 
    perPage: 10
}

// [POST] Update Status
const url = `${baseURL}/masonic-fund-history/${id}/update-status`;
const data = {
    status: 'APPROVED' // DENIED
}

// [POST] Approved by excel
const url = `${baseURL}/masonic-fund-history/approve-by-excel`;
const formData = new FormData();
formData.append('file', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// 共济基金预审终身礼包
// [GET] Product List
const url = `${baseURL}/masonic-packages`;

// [POST] Upload Product Cover Image
const url = `${baseURL}/masonic-packages/${packageId}/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [POST] Create Product
const url = `${baseURL}/masonic-packages/create`;
const data = {
    product_name: '',
    price: 100,
    daily_earn: 10,
    masonic_fund: 100, // optional
    is_release_authorize_letter: 0, // 1 是 0 否
    purchase_limit: 'NONE', // 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
    quantity_limit: 0, // optional 限购数量
    total_quantity: 100, // 总发售数量
    buy_one_get_quantity: 0, // default 0 | 0表示不赠送
    status: 1, // 1-在售, 2-下架, 3-售罄
}

// [POST] Update Product
const url = `${baseURL}/masonic-packages/${packageId}/update`;
const data = {
    product_name: '',
    price: 100,
    daily_earn: 10,
    masonic_fund: 100, // optional
    is_release_authorize_letter: 0, // 1 是 0 否
    purchase_limit: 'NONE', // 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
    quantity_limit: 0, // optional 限购数量
    total_quantity: 100, // 总发售数量
    buy_one_get_quantity: 0, // default 0 | 0表示不赠送
    status: 1, // 1-在售, 2-下架, 3-售罄
}

// [GET] 购买记录
const url = `${baseURL}/masonic-package/history`;
const params = {
    page: 1,
    perPage: 10,
    phone: ''
}

// [GET] 推荐奖励记录
const url = `${baseURL}/masonic-package/bonus-history`;
const params = {
    page: 1,
    perPage: 10,
    phone: ''
}

// [GET] 收益记录
const url = `${baseURL}/masonic-package/earn-history`;
const params = {
    page: 1,
    perPage: 10,
    phone: ''
}

// 联储黄金礼包
// [GET] Package List
const url = `${baseURL}/federal-reserve-gold-packages`;

// [POST] CREATE
const url = `${baseURL}/federal-reserve-gold-packages/create`;
const data = {
    product_name: '',
    price: 0,
    period: 90,
    reserve_earn: 2000,
    personal_gold: 100,
    purchase_limit: 0,
    quantity_limit: 0,
    total_quantity: 0,
    description: '',
    status: 1, // 1-在售, 2-下架, 3-售罄
    can_new_registered_user_get_free: 1, // 新注册用户是否可以免费领取 default 0
}

// [POST] UPDATE
const url = `${baseURL}/federal-reserve-gold-packages/${pkgID}/update`;
const data = {
    product_name: '',
    price: 0,
    period: 90,
    reserve_earn: 2000,
    personal_gold: 100,
    purchase_limit: 0,
    quantity_limit: 0,
    total_quantity: 0,
    description: '',
    status: 1, // 1-在售, 2-下架, 3-售罄
}

// [POST] Upload Product Cover Image
const url = `${baseURL}/federal-reserve-gold-packages/${packageId}/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [GET] Package History
const url = `${baseURL}/federal-reserve-gold-package/history`;
const params = {
    phone: '',
    packageId: '',
    startTime: '',
    endTime: ''
}

// [POST] Release Package History
// type: 0-储备收益, 1-个人黄金, 2-本金返还
const url = `${baseURL}/federal-reserve-gold-package/history/${historyID}/release/${type}`;

// [GET] 推荐奖励记录
const url = `${baseURL}/federal-reserve-gold-package/bonus-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET] 收益记录
const url = `${baseURL}/federal-reserve-gold-package/earn-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}
```
### News
``` js
// [GET] Get OSS Sign
const url = `${baseURL}/oss/get-sign-url`;
const data = {
    id: 100,
    filename: '1768312345678.png',
    content_type: 'image/png'
}

// [GET] List
const url = `${baseURL}/news`;
const params = { 
    page: 1, 
    perPage: 10,
    type: 0, // 1 => 能量论坛 | 2 => 上合资讯 | 3 => 上合中心
    status: 0, // 0 => Disabled | 1 => Enabled
    startTime: '2025-11-06 00:00:00',
    endTime: '2025-11-06 23:59:59', 
}

// [POST] Create
const url = `${baseURL}/news/create`;
const data = {
    type: 1, // 1 => 能量论坛 | 2 => 上合资讯 | 3 => 上合中心
    title: 'Information',
    content: 'HTML content',
    pic: ""
}

// [POST] Update
const url = `${baseURL}/news/${newsID}/update`;
const data = {
    type: 2,
    title: 'Information',
    content: 'HTML content',
    pic: ""
}

// [POST] Update Status
const url = `${baseURL}/news/${newsID}/update-status`;
const data = {
    status: 'APPROVED' // DENIED
}

// [POST] Upload
const url = `${baseURL}/news/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [POST] Delete
const url = `${baseURL}/news/${newsID}/delete`;

// [GET] Reported List
const url = `${baseURL}/news/reported-list`;
const params = {
    page: 1,
    perPage: 10,
    startTime: '',
    endTime: ''
}

// [POST] Update report status
const url = `${baseURL}/news-reports/:id/update-status`;
const data = {
    status: 'APPROVED' // DENIED
}
```
### Notifications
``` js
// [GET] List
const url = `${baseURL}/notifications`;
const params = { 
    page: 1, 
    perPage: 10,
    type: 0, // 1 => 平台公告 | 2 => 平台通知 | 3 => 站内信
    status: 0, // 0 => Disabled | 1 => Enabled
    startTime: '2025-11-06 00:00:00',
    endTime: '2025-11-06 23:59:59', 
}

// [POST] Create
const url = `${baseURL}/notifications/create`;
const data = {
    type: 1, // 1 => 平台公告 | 2 => 平台通知 | 3 => 站内信
    title: 'Information',
    content: 'HTML content'
}

// [POST] Update
const url = `${baseURL}/notifications/${notiId}/update`;
const data = {
    type: 2,
    title: 'Information',
    content: 'HTML content'
}

// [POST] Switch Status
const url = `${baseURL}/notifications/${notiId}/update-status`;
const data = {
    status: 0 // 0 => Disabled | 1 => Enabled
}

// [POST] Delete
const url = `${baseURL}/notifications/${notiId}/delete`;
```
### Ranks 军职列表
``` js
// [GET] Rank List
const url = `${baseURL}/ranks`;

// [POST] Update
const url = `${baseURL}/ranks/${rankID}/update`;
const data = {
    name: '', // optional
    number_of_impeach: 0, // can impeach count per month
    point: 1000, // 经验值
    allowance: 500, // 津贴
    allowance_rate: 98, // pay rate
    salary_rate: 50, // pay rate
    welcome_message: "Welcome"
}

// [POST] Upload
const url = `${baseURL}/ranks/${rankID}/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);
```
### Rewards
``` js
// [GET] Types
const url = `${baseURL}/reward-types`;

// [POST] Switch 是否能量论坛
const url = `${baseURL}/reward-types/${Id}/set-as-energy-forum`;
const data = {
    is_energy_forum: 1, // 0: 否, 1: 是
}

// [POST] Update
const url = `${baseURL}/reward-types/${typeID}/update`;
const data = {
    total_count: 0,
    remain_count: 0,
    range_min: 0, // random number range between 1 and 100
    range_max: 0,
    amount_min: 0, // optional
    amount_max: 0, // optional
}

// [POST] Update Status
const url = `${baseURL}/reward-types/${typeID}/update-status`;
const data = {
    status: 0, // 0: 禁用, 1: 启用
}

// [GET] History
const url = `${baseURL}/reward-history`;
const params = { 
    page: 1, 
    perPage: 10,
    phone: '',
    startTime: '2025-11-06 00:00:00',
    endTime: '2025-11-06 23:59:59',
    isUsed: 0, // 0 => No | 1 => Yes
}

// [POST] Add Reward
const url = `${baseURL}/rewards/add-reward`;
const data = {
    user_id: 34, // opitonal
    is_all_user: 0, // optional but priority
    reward_id: 8,
    amount: 1000
}

// [POST] Delete Reward
const url = `${baseURL}/rewards/10/delete-reward`;

// [POST] Delete Multiple
const url = `${baseURL}/rewards/delete-multiple-rewards`;
const data = {
    ids: []
}

// [POST] Delete All Admin Added Rewards
const url = `${baseURL}/rewards/delete-all-rewards`;

// Referral Reward Setting
// [GET] List
const url = `${baseURL}/referral-reward-settings`;

// [POST] Create
const url = `${baseURL}/referral-reward-settings/create`;
const data = {
    name: '10% coupon',
    amount: 10,
    total_count: 1000
}

// [POST] Update
const url = `${baseURL}/referral-reward-settings/${id}/update`;
const data = {
    name: '10% coupon',
    amount: 10,
    total_count: 1000
}

// [POST] Delete
const url = `${baseURL}/referral-reward-settings/${id}/delete`;
```
### Tickets
``` js
// [GET] List
const url = `${baseURL}/tickets`;

// [POST] Update
const url = `${baseURL}/tickets/${ticketID}/update`;
const data = { price: 100 }

// [GET] History
const url = `${baseURL}/ticket-history`;
const params = { 
    page: 1, 
    perPage: 10,
    status: 0, // 0 => PENDING | 1 => APPROVED | 2 => DENIED
    phone: '',
    startTime: '2025-11-06 00:00:00',
    endTime: '2025-11-06 23:59:59', 
}
```

### Wallet's Transfer
``` js
// [GET]
const url = `${baseURL}/transfers`;
const params = { 
    page: 1, 
    perPage: 10,
    walletType: 0,
    phone: '',
    startTime: '2025-11-06 00:00:00',
    endTime: '2025-11-06 23:59:59',  
}
// wallet_type 
// 1 => 储备金 | 2 => 余额 | 3 => 推荐金 | 4 => 共济基金 | 5 => 军职津贴 | 6 => 预压津贴 | 7 => 余额宝 | 8 => 黄金息 | 9 => 缴纳保证金
// status => NORMAL,PENDING,APPROVED,DENIED

// [POST] Update Status
const url = `${baseURL}/transfer/${transferID}/update-status`;
const data = {
    status: 'APPROVED' // 'DENIED'
}
```

### User
``` js
// [GET] User List
const url = `${baseURL}/users`;
const params = {
    page: 1,
    perPage: 10,
    type: 1, // 1 => Admin | 2 => User
    phone: "13914725800",
    status: 0, // 0 => Disbaled | 1 => Enabled
    isInternalAccount: 0, // 0 => No | 1 => No
    politicalVettingStatus: '', // 政审状态 'PENDING','APPROVED','DENIED'
    viewChild: 0, // 1 => Adjacent Child | 2 => All Child
    startTime: '2025-11-06 00:00:00',
    endTime: '2025-11-06 23:59:59',
}

// [GET] KYC List
const url = `${baseURL}/kyc-list`;
const params = {
    page: 1,
    perPage: 10,
    phone: "13914725800",
    status: "NORMAL", // 'NORMAL','PENDING','APPROVED','DENIED'
    nrc_name: "",
    nrc_number: "",
    startTime: '2025-11-06 00:00:00',
    endTime: '2025-11-06 23:59:59',
}

// [GET] Payment methods
const url = `${baseURL}/payment-methods`;
const params = {
    page: 1,
    perPage: 10,
    phone: "13914725800",
    bank_status: "", // 'NORMAL','PENDING','APPROVED','DENIED'
    alipay_status: "", // 'NORMAL','PENDING','APPROVED','DENIED'
    startTime: '2025-11-06 00:00:00',
    endTime: '2025-11-06 23:59:59',
}

// [POST] Update Bank
const url = `${baseURL}/payment-methods/${$Id}/update-bank`;
const data = {
    bank_card_number: '', // 银行卡号
    bank_card_name: '', // 开户姓名
    bank_card_phone_number: '', // 预留手机号
    open_bank_name: '', // 开户银行
}

// [POST] Update Alipay
const url = `${baseURL}/payment-methods/${Id}/update-alipay`;
const data = {
    ali_account_name: '',
    ali_account_number: ''
}

// [POST] Update Fenxiang
const url = `${baseURL}/payment-methods/${Id}/update-fenxiang`;
const data = {
    fenxiang_account_name: '',
    fenxiang_account_number: ''
}

// [POST] Get payment method oss sign url
const url = `${baseURL}/payment-methods/get-sign-url`;
const data = {
    user_id: 1,
    filename: '',
    content_type: ''
}

// [POST] Update payment method picture link
const url = `${baseURL}/payment-methods/${methodId}/update-pic-link`;
const data = {
    user_id: 1,
    file_url: '/uploads/...',
    method_type: 'bank_card_pic' // ali_qr_code_pic, ali_home_page_screenshot
}

// [GET] User's Certificate
const url = `${baseURL}/user-certificates`;
const params = {
    page: 1,
    perPage: 10,
    phone: "",
    startTime: '2025-11-06 00:00:00',
    endTime: '2025-11-06 23:59:59',
}

// [GET] 购买授权书记录
const url = `${baseURL}/users/buy-authorization-letter-history`;
const params = {
    page: 1,
    perPage: 10,
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET] User's Bonuses
const url = `${baseURL}/user-bonuses`;
const params = {
    page: 1,
    perPage: 10,
    phone: "",
    startTime: '2025-11-06 00:00:00',
    endTime: '2025-11-06 23:59:59',
}

// [GET] User's Rank Points
const url = `${baseURL}/user-rank-points`;
const params = {
    page: 1,
    perPage: 10,
    phone: "",
    startTime: '2025-11-06 00:00:00',
    endTime: '2025-11-06 23:59:59',
}

// [POST] Switch User's Status
const url = `${baseURL}/users/${userID}/update-status`;
const data = {
    status: 0, // 0 => Disabled | 1 => Enabled
    // disabled_all_child: 1, // only for status 0,
    effected_to_all_child: 1,
}

// [POST] Delete KYC
const url = `${baseURL}/kyc/${Id}/delete-kyc`;

// [POST] Update KYC status
const url = `${baseURL}/kyc/${kycID}/update-kyc-status`;
const data = {
    status: "APPROVED" // DENIED
}

// [POST] APPROVED multiple
const url = `${baseURL}/kyc/approved-multiple`;
const data = {
    ids: [1,2,3]
}

// [POST] DENIED multiple
const url = `${baseURL}/kyc/denied-multiple`;
const data = {
    ids: [1,2,3]
}

// [POST] Update KYC
const url = `${baseURL}/kyc/${kycID}/update-kyc`;
const data = {
    nrc_name: '',
    nrc_number: '',
}

// [POST] Get KYC oss sign url
const url = `${baseURL}/kyc/get-sign-url`;
const data = {
    user_id: 1,
    filename: '',
    content_type: ''
}

// [POST] Update KYC picture link
const url = `${baseURL}/kyc/${methodId}/update-pic-link`;
const data = {
    user_id: 1,
    file_url: '/uploads/...',
    type: 'front' // front, hold, back
}

// [POST] Update bank status
const url = `${baseURL}/payment-methods/${methodID}/update-bank-status`;
const data = {
    status: "APPROVED" // DENIED
}

// [POST] Update Alipay Status
const url = `${baseURL}/payment-methods/${methodID}/update-alipay-status`;
const data = {
    status: "APPROVED" // DENIED
}

// [POST] 可白名单设置用户中奖次数
const url = `${baseURL}/users/${userID}/set-win-whitelist`;
const data = {
    win_per_day: 0
}

// [POST] 修改密码
const url = `${baseURL}/users/${userID}/change-password`;
const data = {
    // login_password: '',
    password: '' // 密码至少需要8个字符
}

// [POST] 修改支付密码
const url = `${baseURL}/users/${userID}/change-payment-password`;
const data = {
    payment_password: ''
}

// [POST] Update Agreement Status
const url = `${baseURL}/users/${userID}/update-agreement-status`;
const data = {
    agreement_status: '' // APPROVED, DENIED
}

// [POST] Update Agreement Status 政审状态
const url = `${baseURL}/users/${userID}/update-political-vetting-status`;
const data = {
    political_vetting_status: '' // APPROVED, DENIED
}

// [POST] Set to internal Account
const url = `${baseURL}/users/${userID}/set-to-internal-account`;

// [GET] Child Summary
const url = `${baseURL}/users/child-summary`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET] 
const url = `${baseURL}/users/${userID}/superior-internal-account`;

// [GET] Allowance history
const url = `${baseURL}/users/allowance-history`;
const params = {
    page: 1,
    perPage: 10,
    startTime: '',
    endTime: '',
    phone: ''
}

// [GET] 汇总，点击注册总数
const url = `${baseURL}/users/child-register-list`;
const params = {
    page: 1,
    perPage: 10,
    phone: '',
    level: 0, // 0 means all levels [1,2,3]
    isKycVerified: 0, // '1' => verified, '0' => unverified
}

// [GET] 导出下级注册
const url = `${baseURL}/users/export-child-register-list`;
const params = {
    phone: '',
    level: 0, // 0 means all levels [1,2,3]
    isKycVerified: 0, // '1' => verified, '0' => unverified
}

// [POST] 上下分
const url = `${baseURL}/users/${userId}/update-wallet`;
const data = {
    walletType: 1, // 1 => 储备金 | 2 => 余额 | 3 => 推荐金
    addOrSubstract: 1, // 1 => add | 2 => substract
    amount: 100
}

// [POST] Update Contact Info
const url = `${baseURL}/users/${userId}/update-contact-info`;
const data = {
    contact_info: ''
}

// [GET] Cash Flow
const url = `${baseURL}/users/${userID}/cash-flow`;
const params = {
    page: 1, 
    perPage: 20,
    walletType: null, // 1 => 储备金 | 2 => 金额
}

// [POST] 更新是否可以参加春节活动
const url = `${baseURL}/users/update-can-join-spring-event`;
const data = {
    can_join_spring_event: 1, // 0 => No | 1 => Yes
    phone_numbers: []
}

// [POST] 是否可以转账钱包
const url = `${baseURL}/users/${userId}/set-can-transfer-wallet`;
const data = {
    can_transfer_wallet: 1, // 0 => No | 1 => Yes 
} 

// [POST] Setup 2FA
const url = `${baseURL}/users/${userId}/setup-2fa`;
const data = {
    email: ''
}

// [POST] Enable 2FA
const url = `${baseURL}/users/${userId}/enable-2fa`;
const data = {
    token: '' // google 6 digit OTP
}

// [POST] Disable 2FA
const url = `${baseURL}/users/${userId}/disable-2fa`;
const data = {
    token: '' // google 6 digit OTP
}

// [GET] Find User by phone
const url = `${baseURL}/users/find-user-by-phone?phone=${phoneNumber}`;

// [POST] Upload KYC
const type = 'front | back | hold';
const url = `${baseURL}/users/${userId}/upload-kyc/${type}`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [POST] Add KYC
const url = `${baseURL}/users/${userId}/add-kyc`;
const data = {
    nrc_name: "AA",
    nrc_number: "0123456789",
    nrc_front_pic: "", 
    nrc_back_pic: "", 
    nrc_hold_pic: ""
}

// [POST] Assign roles to admin
const url = `${baseURL}/users/${userId}/assign-roles`;
const data = {
    roleIds: [1,2]
}

// [POST] Generate Withdraw Active Code
const url = `${baseURL}/users/${userId}/generate-withdraw-active-code`;

const url = `${baseURL}/users/generate-withdraw-active-code-by-excel`;
const formData = new FormData();
formData.append('file', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);
```
### Logs 操作日志
``` js
// [GET]
const url = `${baseURL}/logs`;
const params = {
    page: 1,
    perPage: 10,
    type: '',
    model: '',
    admin_phone: ''
}
// type => login, create, update, delete
// model
// User => 用户
// Config => 配置
// Certifcate => 道具
// Information => 素材列表
// InheritOwner => 转让继承
// News => 新闻
// Notification => 消息
// Rank => 军职列表
// Reward => 奖品
// Ticket => 门票
// PaymentMethod => 用户支付方式
// UserKYC => 用户实名认证
```

### Gold
``` js
// [GET] Price changes percentage
const url = `${baseURL}/gold-prices/changes-percentage`;

// [POST] Update changes percentage
const url = `${baseURL}/gold-prices/update-changes-percentage`;
const data = {
    percentage: 2, // min: 0 | max: 100
}

// [GET] Gold Price History
const url = `${baseURL}/gold-prices/history`;
const params = { page: 1, perPage: 10 }

// [POST] Update reserve price
const url = `${baseURL}/gold-prices/${priceID}/update`;
const data = { reserve_price: 906.15 }

// [GET] Buy/Sell records
const url = `${baseURL}/gold-prices/user-buy-sell-records`;
const params = {
    page: 1,
    perPage: 10,
    type: 0, // 0 => All | 1 => Buy | 2 => Sell
    phone: ''
}

// [GET] Gold Interest
const url = `${baseURL}/gold-prices/interest-records`;
const params = {
    page: 1,
    perPage: 10,
    phone: '',
    startTime: '',
    endTime: ''
}
// 和衷联储黄金礼包
// [GET] 购买记录
const url = `${baseURL}/gold-packages/history`;
const params = {
    page: 1,
    perPage: 10,
    pacgageId: 1, // 1 => 和衷联储黄金初级礼包 | 2 => 和衷联储黄金中级礼包
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET] 推荐奖励记录
const url = `${baseURL}/gold-packages/bonus-history`;
const params = {
    page: 1,
    perPage: 10,
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET] 礼包返还记录
const url = `${baseURL}/gold-packages/return-history`;
const params = {
    page: 1,
    perPage: 10,
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET] 礼包回购记录
const url = `${baseURL}/gold-packages/repurchase-history`;
const params = {
    page: 1,
    perPage: 10,
    phone: '',
    startTime: '',
    endTime: ''
}

// 签到赢黄金计划
// [GET] 签到记录
const url = `${baseURL}/gold-plan/check-in-history`;
const params = {
    page: 1,
    perPage: 10,
    phone: '',
    startTime: '',
    endTime: ''
}
```
### Banner
``` js
// [GET] List
const url = `${baseURL}/banners`;
const params = { page: 1, perPage: 10 }

// [POST] Upload
const url = `${baseURL}/banners/${bannerID}/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [POST] Delete
const url = `${baseURL}/banners/${bannerID}/delete`;
```
### Dashboard
``` js
// [GET] Summary
const url = `${baseURL}/dashboard/summary`;

// [GET] DW Chart
const url = `${baseURL}/dashboard/dw-chart`;

// [GET] Recent DW List
const url = `${baseURL}/recent-dw-list`;
```

### Redempt Code
``` js
// [GET] List
const url = `${baseURL}/redempt-codes`;
const params = {
    page: 1,
    perPage: 10,
    phone: '',
    is_used: 0, // 0 => Not used | 1 => Used
    startTime: '',
    endTime: ''
}

// [POST] Create
const url = `${baseURL}/redempt-codes/create`;
const {
    type: 1, // 1 => 共济基金增加 | 2 => 共济基金发放 | 3 => 经验值增加 | 4 => 黄金券发放
    redempt_code: '',
    phone: '',
    amount: ''
}
```
### Merchant
``` js
// [GET] List
const url = `${baseURL}/merchants`;

// [POST] Update status
const url = `${baseURL}/merchants/${merchantId}/change-status`;
const data = {
    status: 1 // 0 => Disabled | 1 => Enabled
}

// [GET] Payment Methods
const url = `${baseURL}/merchants/payment-methods`;

// [GET] Channel List
const url = `${baseURL}/channels`;
const params = {
    page: 1,
    perPage: 10,
    merchantId: 1,
    paymentMethod: 1
}

// [POST] Create Channel
const url = `${baseURL}/channels/create`;
const data = {
    merchant_id: '',
    payment_method: '',
    merchant_channel: 123, // code
    channel_name: '', // 支付宝
    min_amount: 0, // optional
    max_amount: 0, // optional
}

// [POST] Update Channel
const url = `${baseURL}/channels/${channelID}/update`;
const data = {
    merchant_id: '',
    payment_method: '',
    merchant_channel: 123, // code
    channel_name: '', // 支付宝
    min_amount: 0, // optional
    max_amount: 0, // optional
}

// [POST] Change Channel Status
const url = `${baseURL}/channels/${channelID}/change-status`;
const data = {
    status: 1
}

// [POST] Sort Channel
const url = `${baseURL}/channels/${channelID}/sort`;
const data = {
    sort: 1
}
```

### Role & Permissions
``` js
// [GET] Role List
const url = `${baseURL}/roles/list`;

// [POST] Create Role
const url = `${baseURL}/roles/create`;
const data = {
    code: '',
    name: ''
}

// [POST] Update Role
const url = `${baseURL}/roles/${roleId}/update`;
const data = {
    name: ''
}

// [POST] Delete Role
const url = `${baseURL}/roles/${roleId}/delete`;

// [GET] Permission List
const url = `${baseURL}/roles/permission-list`;

// [GET] Role has permissions
const url = `${baseURL}/roles/${roleId}/permissions`;

// [GET] Assign permission
const url = `${baseURL}/roles/${roleId}/assign-permissions`;
const data = {
    permissionIds: [1,2]
}
```
### Spring Festival Event
``` js
// [GET] Joined List
const url = `${baseUrl}/spring-festival-event/joined-event-list`;
const params = {
    page: 1,
    perPage: 10,
    startTime: '',
    endTime: '',
    phone: ''
}

// [GET] Check In Logs
const url = `${baseURL}/spring-festival-event/check-in-logs`;
const params = {
    page: 1,
    perPage: 10,
    startTime: '',
    endTime: '',
    phone: ''
}

// [POST] Give Repair Card
const url = `${baseURL}/spring-festival-event/give-repair-card`;
const data = {
    phone: ''
}

// [POST] Add whitelist
const url = `${baseURL}/spring-festival-event/add-white-list`;
const data = {
    can_join_spring_event: 1, // 0 => remove from whitelist | 1 => whitelist
    users: [
        { phone_number: "xxx", day_7_rate: 10, day_14_rate: 20, day_21_rate: 30, is_check_downline_kyc: 1 },
    ]
}

// [GET] Whitelist
const url = `${baseURL}/spring-festival-event/white-list`;
const params = {
    page: 1,
    perPage: 10,
    startTime: '',
    endTime: '',
    phone: ''
}

// [POST] 补签
const url = `${baseURL}/spring-festival-event/import-check-in`;
const formData = new FormData();
formData.append('file', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);
```
### Balance Transfer
``` js
// [GET] Balance Transfer History
const url = `${baseURL}/balance-transfers`;
const params = {
    page: 1,
    perPage: 10,
    from_phone: '',
    to_phone: ''
}
```

### 上合贡献政策
``` js
// [GET] Product List
const url = `${baseURL}/policy-packages`;

// [POST] Upload Product Cover Image
const url = `${baseURL}/policy-packages/${packageId}/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [POST] Update Product
const url = `${baseURL}/policy-packages/${packageId}/update`;
const data = {
    product_name: '',
    price: 100,
    daily_earn: 10,
    masonic_fund: 100, // optional
    is_release_authorize_letter: 0, // 1 是 0 否
    purchase_limit: 'NONE', // 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
    quantity_limit: 0, // optional 限购数量
    total_quantity: 100, // 总发售数量
    buy_one_get_quantity: 0, // default 0 | 0表示不赠送
    status: 1, // 1-在售, 2-下架, 3-售罄
}

// [GET] 购买记录
const url = `${baseURL}/policy-package/history`;
const params = {
    page: 1,
    perPage: 10,
    phone: ''
}

// [GET] 推荐奖励记录
const url = `${baseURL}/policy-package/bonus-history`;
const params = {
    page: 1,
    perPage: 10,
    phone: ''
}

// [GET] 收益记录
const url = `${baseURL}/policy-package/earn-history`;
const params = {
    page: 1,
    perPage: 10,
    phone: ''
}
```

### 上海合作组织成立25周年纪念币
``` js
// [GET] Product List
const url = `${baseURL}/shanghai-cooperations`;

// [POST] Upload Product Cover Image
const url = `${baseURL}/shanghai-cooperations/${productId}/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [POST] Craate and Update Product
const url = `${baseURL}/shanghai-cooperations/create`;
const url = `${baseURL}/shanghai-cooperations/${productId}/update`;
const data = {
    product_name: '',
    price: 100,
    period: 45, // 申计周期
    exchange_value: 10, // 兑换价值
    masonic_fund: 100, // optional 共济基金
    coin: 1000, // 实体纪念币
    purchase_limit: 'NONE', // 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
    quantity_limit: 0, // optional 限购数量
    total_quantity: 100, // 总发售数量
    buy_one_get_quantity: 0, // default 0 | 0表示不赠送
    status: 1, // 1-在售, 2-下架, 3-售罄
    tag: ['全新上线', '重磅福利', '全球联动', '每日限购'],
    can_new_registered_user_get_free: 1, // 新注册用户是否可以免费领取 default 0
}

// [GET] 购买记录
const url = `${baseURL}/shanghai-cooperations/history`;
const params = {
    page: 1,
    perPage: 10,
    phone: '',
    startTime: '',
    endTime: ''
}

// [POST] 返还收益
// type => 0-共济基金返还, 1-兑换价值返还 2. 本金返还
const url = `${baseURL}/shanghai-cooperations/history/${historyId}/release/${type}`;

// [GET] 推荐奖励记录
const url = `${baseURL}/shanghai-cooperations/bonus-history`;
const params = {
    page: 1,
    perPage: 10,
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET] 收益记录
const url = `${baseURL}/shanghai-cooperations/earn-history`;
const params = {
    page: 1,
    perPage: 10,
    phone: '',
    startTime: '',
    endTime: ''
}
```

### 会议
``` js
// [GET] 列表
const url = `${baseURL}/meetings`;

// [POST] 上传
const url = `${baseURL}/meetings/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [POST] 创建
const url = `${baseURL}/meetings/create`;
const data = {
    title: '',
    cover: '',
    speaker: '',
    start_time: '',
    location: '',
    link: '',
    meeting_code: '',
    is_active: 0, // 0 => Inactive | 1 => Active | 2 => Ended
    total_release_code: 0,
}

// [POST] 更新
const url = `${baseURL}/meetings/${meetingID}/update`;
const data = {
    title: '',
    cover: '',
    speaker: '',
    start_time: '',
    location: '',
    link: '',
    meeting_code: '',
    is_active: 0, // 0 => Inactive | 1 => Active | 2 => Ended
    total_release_code: 0
}

// [POST] 删除
const url = `${baseURL}/meetings/${meetingID}/delete`;

// [GET] 会议记录
const url = `${baseURL}/meetings/attended-history`;
const params = {
    page: 1,
    perPage: 10,
    startTime: '',
    endTime: '',
    phone: ''
}
```

### Withdraw Merchant
``` js
// [GET] List
const url = `${baseURL}/withdraw-merchants`;

// [POST] Update status
const url = `${baseURL}/withdraw-merchants/${merchantId}/change-status`;
const data = {
    status: 1 // 0 => Disabled | 1 => Enabled
}

// [GET] Channel List
const url = `${baseURL}/withdraw-channels`;
const params = {
    page: 1,
    perPage: 10,
    merchantId: 1,
    withdrawMethod: '' // BANK | ALIPAY
}

// [POST] Create Channel
const url = `${baseURL}/withdraw-channels/create`;
const data = {
    merchant_id: '',
    withdraw_method: 1, // 1 => BANK | 2 => ALIPAY
    merchant_channel: '123', // code (STRING)
    channel_name: '',
    min_amount: 0, // optional
    max_amount: 0, // optional
    withdraw_count: 0,
    remain_count: 0
}

// [POST] Update Channel
const url = `${baseURL}/withdraw-channels/${channelID}/update`;
const data = {
    merchant_id: '',
    withdraw_method: 1, // 1 => BANK | 2 => ALIPAY
    merchant_channel: '123', // code (STRING)
    channel_name: '',
    min_amount: 0, // optional
    max_amount: 0, // optional
    withdraw_count: 0,
    remain_count: 0
}

// [POST] Change Channel Status
const url = `${baseURL}/withdraw-channels/${channelID}/change-status`;
const data = {
    status: 1
}

// [POST] Send Withdrawals to third-party
const url = `${baseURL}/withdraw-channels/${channelID}/send-to-third-party`;
const data = {
    sendCount: 100, // required but can be zero
    withdrawDate: '2026-05-25' // required
}
```

### 授权书
``` js
// [GET] List
const url = `${baseURL}/authorization-letters`;

// [POST] Upload
const url = `${baseURL}/authorization-letters/${letterId}/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [POST] Update
const url = `${baseURL}/authorization-letters/${letterId}/update`;
const data = {
    title: '',
    price: 0,
    gold_count: 0,
    content: '',
    can_buy: 0, // 0 or 1
    status: 0, // 0 or 1
}

// [GET] History
const url = `${baseURL}/authorization-letters/history`;
const params = {
    phone: '',
    letterId: '',
    startTime: '',
    endTime: '',
}
```

### 黄金增值
``` js
// [GET] Package List
const url = `${baseURL}/gold-appreciation-packages`;

// [POST] CREATE | UPDATE
const url = `${baseURL}/gold-appreciation-packages/create`;
const url = `${baseURL}/gold-appreciation-packages/${pkgID}/update`;
const data = {
    product_name: '',
    price: 0,
    period: 90,
    reserve_earn: 1000, // 战略储备金
    release_reserve_earn_at: '', // 战略储备金发放时间
    gold_appreciation_earn: 600, // 黄金增值金
    gold_appreciation_earn_count: 20, // 发放黄金增值金数量
    purchase_limit: 'NONE', // 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
    quantity_limit: 0, // optional 限购数量
    total_quantity: 100, // 总发售数量
    buy_one_get_quantity: 0, // default 0 | 0表示不赠送
    is_send_other_package: 0, // 是否赠送其他产品, 仅在buy_one_get_quantity大于0时有效
    send_other_package_id: 1, // 购买本产品后赠送的其他产品ID, 仅在buy_one_get_quantity大于0时有效
    give_fragment: 0, // 是否赠送碎片
    can_exchange_fragment: 1, // 是否可以兑换碎片
    description: '',
    status: 1, // 1-在售, 2-下架, 3-售罄
    can_new_registered_user_get_free: 1, // 新注册用户是否可以免费领取 default 0
}

// [POST] Upload Product Cover Image
const url = `${baseURL}/gold-appreciation-packages/${packageId}/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [GET] Package History
const url = `${baseURL}/gold-appreciation-packages/history`;
const params = {
    phone: '',
    packageId: '',
    startTime: '',
    endTime: '',
    is_internal_account: 0,
    is_returned: 1, // 1 => 战略储备金返还 | 2 => 本金返还
}

// [GET] 推荐奖励记录
const url = `${baseURL}/gold-appreciation-packages/bonus-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET] 收益记录
const url = `${baseURL}/gold-appreciation-packages/earn-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}
```

### 上合个人储备计划
``` js
// [GET] Package List
const url = `${baseURL}/personal-reserve-packages`;

// [POST] CREATE | UPDATE
const url = `${baseURL}/personal-reserve-packages/create`;
const url = `${baseURL}/personal-reserve-packages/${pkgID}/update`;
const data = {
    product_name: '',
    price: 0,
    period: 90,
    reserve_earn: 1000, // 战略储备金
    release_earn_count: 1, // 发放次数
    release_personal_gold_rate: 10, // 个人黄金释放比例
    gold_appreciation_earn_count: 20, // 发放黄金增值金数量
    is_release_authorize_letter: 1, // 是否发放授权书
    purchase_limit: 'NONE', // 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
    quantity_limit: 0, // optional 限购数量
    total_quantity: 100, // 总发售数量
    buy_one_get_quantity: 0, // default 0 | 0表示不赠送
    description: '',
    status: 1, // 1-在售, 2-下架, 3-售罄
    can_new_registered_user_get_free: 1, // 新注册用户是否可以免费领取 default 0
}

// [POST] Upload Product Cover Image
const url = `${baseURL}/personal-reserve-packages/${packageId}/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [GET] Package History
const url = `${baseURL}/personal-reserve-packages/history`;
const params = {
    phone: '',
    packageId: '',
    startTime: '',
    endTime: '',
    is_internal_account: 0,
    is_returned: 1, // 1 => 战略储备金返还 | 2 => 本金返还
}

// [GET] 推荐奖励记录
const url = `${baseURL}/personal-reserve-packages/bonus-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET] 收益记录
const url = `${baseURL}/personal-reserve-packages/earn-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}
```

### 上合资产宝分发方案
``` js
// [GET] Package List
const url = `${baseURL}/asset-distribution-packages`;

// [POST] CREATE | UPDATE
const url = `${baseURL}/asset-distribution-packages/create`;
const url = `${baseURL}/asset-distribution-packages/${pkgID}/update`;
const data = {
    product_name: '',
    price: 0,
    period: 7,
    release_extra_distribution_period: 7, // 额外分配周期
    group_identifier_number: 1, // 组标识符编号
    asset_fund: 1000, // 资产宝资金
    purchase_limit: 'NONE', // 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
    quantity_limit: 0, // optional 限购数量
    total_quantity: 100, // 总发售数量
    buy_one_get_quantity: 0, // default 0 | 0表示不赠送
    description: '',
    status: 1, // 1-在售, 2-下架, 3-售罄
    tag: ''
}

// [POST] Upload Product Cover Image
const url = `${baseURL}/asset-distribution-packages/${packageId}/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [GET] Package History
const url = `${baseURL}/asset-distribution-packages/history`;
const params = {
    phone: '',
    packageId: '',
    startTime: '',
    endTime: '',
    is_internal_account: 0,
    is_returned: 1, // 1 => 战略储备金返还 | 2 => 本金返还
}

// [GET] 推荐奖励记录
const url = `${baseURL}/asset-distribution-packages/bonus-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET] 收益记录
const url = `${baseURL}/asset-distribution-packages/earn-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET] 可额外发放金额记录
const url = `${baseURL}/asset-distribution-packages/extra-asset-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}
```

### 资产宝收益
``` js
// [GET] Package List
const url = `${baseURL}/asset-earn-packages`;

// [POST] CREATE | UPDATE
const url = `${baseURL}/asset-earn-packages/create`;
const url = `${baseURL}/asset-earn-packages/${pkgID}/update`;
const data = {
    product_name: '-',
    price: 20,
    period: 45,
    asset_fund: 5000, // 资产宝资金
    daily_earn: 300, // 每日收益
    purchase_limit: 'NONE', // 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
    quantity_limit: 0, // optional 限购数量
    total_quantity: 100, // 总发售数量
    buy_one_get_quantity: 0, // default 0 | 0表示不赠送
    description: '',
    status: 1, // 1-在售, 2-下架, 3-售罄
    tag: ''
}

// [POST] Upload Product Cover Image
const url = `${baseURL}/asset-earn-packages/${packageId}/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [GET] Package History
const url = `${baseURL}/asset-earn-packages/history`;
const params = {
    phone: '',
    packageId: '',
    startTime: '',
    endTime: '',
    is_internal_account: 0,
    is_returned: 1, // 1 => 战略储备金返还 | 2 => 本金返还
}

// [GET] 推荐奖励记录
const url = `${baseURL}/asset-earn-packages/bonus-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET] 收益记录
const url = `${baseURL}/asset-earn-packages/earn-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}
```
### 上合资产宝分发方案
``` js
// [GET] Package List
const url = `${baseURL}/asset-distribution-packages`;

// [POST] CREATE | UPDATE
const url = `${baseURL}/asset-distribution-packages/create`;
const url = `${baseURL}/asset-distribution-packages/${pkgID}/update`;
const data = {
    product_name: '',
    price: 0,
    period: 7,
    asset_fund: 1000, // 资产宝资金
    purchase_limit: 'NONE', // 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
    quantity_limit: 0, // optional 限购数量
    total_quantity: 100, // 总发售数量
    buy_one_get_quantity: 0, // default 0 | 0表示不赠送
    description: '',
    status: 1, // 1-在售, 2-下架, 3-售罄
    tag: ''
}

// [POST] Upload Product Cover Image
const url = `${baseURL}/asset-distribution-packages/${packageId}/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [GET] Package History
const url = `${baseURL}/asset-distribution-packages/history`;
const params = {
    phone: '',
    packageId: '',
    startTime: '',
    endTime: '',
    is_internal_account: 0,
    is_returned: 1, // 1 => 战略储备金返还 | 2 => 本金返还
}

// [GET] 推荐奖励记录
const url = `${baseURL}/asset-distribution-packages/bonus-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET] 收益记录
const url = `${baseURL}/asset-distribution-packages/earn-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}
```

### 资产宝日释放计划
``` js
// [GET] Package List
const url = `${baseURL}/asset-daily-release-packages`;

// [POST] CREATE | UPDATE
const url = `${baseURL}/asset-daily-release-packages/create`;
const url = `${baseURL}/asset-daily-release-packages/${pkgID}/update`;
const data = {
    product_name: '-',
    price: 20, // 认购金额
    period: 45, // 释放周期
    daily_earn: 300, // 每日释放
    group_identifier_number: 1, // 组标识符编号
    is_free_release_package: 0, // 是否免费释放产品
    purchase_limit: 'NONE', // 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
    quantity_limit: 0, // optional 限购数量
    total_quantity: 100, // 总发售数量
    buy_one_get_quantity: 0, // default 0 | 0表示不赠送
    description: '',
    status: 1, // 1-在售, 2-下架, 3-售罄
    tag: ''
}

// [POST] Upload Product Cover Image
const url = `${baseURL}/asset-daily-release-packages/${packageId}/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [GET] Package History
const url = `${baseURL}/asset-daily-release-packages/history`;
const params = {
    phone: '',
    packageId: '',
    startTime: '',
    endTime: '',
    is_internal_account: 0,
    is_returned: 1, // 1 => 战略储备金返还 | 2 => 本金返还
}

// [GET] 推荐奖励记录
const url = `${baseURL}/asset-daily-release-packages/bonus-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET] 收益记录
const url = `${baseURL}/asset-daily-release-packages/earn-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}
```

### 上合组织银联体
``` js
// [GET] Package List
const url = `${baseURL}/sco-interbank-packages`;

// [POST] CREATE | UPDATE
const url = `${baseURL}/sco-interbank-packages/create`;
const url = `${baseURL}/sco-interbank-packages/${pkgID}/update`;
const data = {
    product_name: '-',
    price: 20, // 清验资金
    period: 45, // 清验期
    transfer_out_assets_rate: 50, // 转出资产宝余额
    purchase_limit: 'NONE', // 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
    quantity_limit: 0, // optional 限购数量
    total_quantity: 100, // 总发售数量
    description: '',
    status: 1, // 1-在售, 2-下架, 3-售罄
    tag: ''
}

// [POST] Upload Product Cover Image
const url = `${baseURL}/sco-interbank-packages/${packageId}/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [GET] Package History
const url = `${baseURL}/sco-interbank-packages/history`;
const params = {
    phone: '',
    packageId: '',
    startTime: '',
    endTime: '',
    is_internal_account: 0,
    is_returned: 1, // 1 => 战略储备金返还 | 2 => 本金返还
}

// [GET] 推荐奖励记录
const url = `${baseURL}/sco-interbank-packages/bonus-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET] 收益记录
const url = `${baseURL}/sco-interbank-packages/earn-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}
```

### 银联体审批
``` js
// [GET] Package List
const url = `${baseURL}/approval-fund-packages`;

// [POST] CREATE | UPDATE
const url = `${baseURL}/approval-fund-packages/create`;
const url = `${baseURL}/approval-fund-packages/${pkgID}/update`;
const data = {
    product_name: '-',
    price: 20, // 审批费
    period: 45, // 清验周期
    approval_fund: 50000, // 审批资金
    purchase_limit: 'NONE', // 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
    quantity_limit: 0, // optional 限购数量
    total_quantity: 100, // 总发售数量
    description: '',
    status: 1, // 1-在售, 2-下架, 3-售罄
    tag: ''
}

// [GET] Package History
const url = `${baseURL}/approval-fund-packages/history`;
const params = {
    phone: '',
    packageId: '',
    startTime: '',
    endTime: '',
    is_internal_account: 0,
    is_returned: 1, // 1 => 战略储备金返还 | 2 => 本金返还
}

// [GET] 推荐奖励记录
const url = `${baseURL}/approval-fund-packages/bonus-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}
```

### 划拨授权
``` js
// [GET] Package List
const url = `${baseURL}/allocation-auth-packages`;

// [POST] CREATE | UPDATE
const url = `${baseURL}/allocation-auth-packages/create`;
const url = `${baseURL}/allocation-auth-packages/${pkgID}/update`;
const data = {
    product_name: '-',
    price: 20, // 授权费
    period: 45, // 授权周期
    auth_amount: 50000, // 授权额度
    purchase_limit: 'NONE', // 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
    quantity_limit: 0, // optional 限购数量
    total_quantity: 100, // 总发售数量
    description: '',
    status: 1, // 1-在售, 2-下架, 3-售罄
    tag: ''
}

// [GET] Package History
const url = `${baseURL}/allocation-auth-packages/history`;
const params = {
    phone: '',
    packageId: '',
    startTime: '',
    endTime: '',
    is_internal_account: 0,
    is_returned: 1, // 1 => 战略储备金返还 | 2 => 本金返还
}

// [GET] 推荐奖励记录
const url = `${baseURL}/allocation-auth-packages/bonus-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET] 银行信息列表
const url = `${baseURL}/allocation-auth-packages/bank-infos`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}

// [POST] 编辑银行信息
const url = `${baseURL}/allocation-auth-packages/bank-infos/${id}/update`;
const data = {
    card_name: '', // 姓名
    card_number: 123456789, // 卡号
    bank_name: '', // 银行
    remark: '' // optional
}
```

### 优先排列
``` js
// [GET] Package List
const url = `${baseURL}/priority-queueing-packages`;

// [POST] CREATE | UPDATE
const url = `${baseURL}/priority-queueing-packages/create`;
const url = `${baseURL}/priority-queueing-packages/${pkgID}/update`;
const data = {
    product_name: '-',
    price: 20, // 申请费
    queue_amount: 10000, // ### 优先排列
    status: 1, // 1-在售, 2-下架, 3-售罄
}

// [GET] Package History
const url = `${baseURL}/priority-queueing-packages/history`;
const params = {
    phone: '',
    packageId: '',
    startTime: '',
    endTime: '',
    is_internal_account: 0,
    is_returned: 1, // 1 => 战略储备金返还 | 2 => 本金返还
}

// [GET] 推荐奖励记录
const url = `${baseURL}/priority-queueing-packages/bonus-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET]
const url = `${baseURL}/order-priority-queue`
const params = {
    phone: '',
    order: 'ASC', // ASC (default) | DESC
};
```

### 上合共享
``` js
// [GET] Package List
const url = `${baseURL}/sharing-plan-packages`;

// [POST] CREATE | UPDATE
const url = `${baseURL}/sharing-plan-packages/create`;
const url = `${baseURL}/sharing-plan-packages/${pkgID}/update`;
const data = {
    product_name: '',
    price: 0, // 申购费
    period: 5, // 共享周期
    daily_earn: 10, // 共享每日收益
    share_amount: 10000, // 上合共享金
    purchase_limit: 'NONE', // 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
    quantity_limit: 0, // optional 限购数量
    total_quantity: 100, // 总发售数量
    buy_one_get_quantity: 0, // default 0 | 0表示不赠送
    description: '申购成功次日发放收益，期满返还本金并发放上合共享金。',
    status: 1, // 1-在售, 2-下架, 3-售罄
}

// [POST] Upload Product Cover Image
const url = `${baseURL}/sharing-plan-packages/${packageId}/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [GET] Package History
const url = `${baseURL}/sharing-plan-packages/history`;
const params = {
    phone: '',
    packageId: '',
    startTime: '',
    endTime: '',
    is_internal_account: 0,
    is_returned: 1, // 1 => 战略储备金返还 | 2 => 本金返还
}

// [GET] 推荐奖励记录
const url = `${baseURL}/sharing-plan-packages/bonus-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET] 收益记录
const url = `${baseURL}/sharing-plan-packages/earn-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}
```

### 上合组织发展新篇章
``` js
// [GET] Package List
const url = `${baseURL}/new-chapter-packages`;

// [POST] CREATE | UPDATE
const url = `${baseURL}/new-chapter-packages/create`;
const url = `${baseURL}/new-chapter-packages/${pkgID}/update`;
const data = {
    product_name: '',
    price: 0, // 申购费
    period: 5, // 共享周期
    share_dev_fund: 2000, // 共享发展金
    share_amount: 50000, // 上合共享金
    purchase_limit: 'NONE', // 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
    quantity_limit: 0, // optional 限购数量
    total_quantity: 100, // 总发售数量
    buy_one_get_quantity: 0, // default 0 | 0表示不赠送
    description: '注：共享周期内发放共享发展金至可提余额，并发放上合共享金及返还申购费。',
    status: 1, // 1-在售, 2-下架, 3-售罄
}

// [POST] Upload Product Cover Image
const url = `${baseURL}/new-chapter-packages/${packageId}/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [GET] Package History
const url = `${baseURL}/new-chapter-packages/history`;
const params = {
    phone: '',
    packageId: '',
    startTime: '',
    endTime: '',
    is_internal_account: 0,
    return_type: 0, // 1 => 共享发展金返还 | 2 => 上合共享金返还 | 3 => 本金返还
}

// [GET] 推荐奖励记录
const url = `${baseURL}/new-chapter-packages/bonus-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET] 收益记录
const url = `${baseURL}/new-chapter-packages/earn-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}

// [POST] 释放收益
const url = `${baseURL}/new-chapter-packages/history/${historyId}/release-earn`;
const data = {
    type: 1, // 1 => 共享发展金返还 | 2 => 上合共享金返还 | 3 => 本金返还
}
```

### 共建共同家园计划
``` js
// [GET] Package List
const url = `${baseURL}/shared-home-packages`;

// [POST] CREATE | UPDATE
const url = `${baseURL}/shared-home-packages/create`;
const url = `${baseURL}/shared-home-packages/${pkgID}/update`;
const data = {
    product_name: '',
    price: 0, // 申购费
    total_month: 60, // 总月数
    earn_count_per_month: 6, // 计划收益时间
    earn_amount_per_count: 30, // 每次收益金额
    total_earn_amount: 10800, // 计划收益总额
    share_amount: 50000, // 上合共享金
    purchase_limit: 'NONE', // 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
    quantity_limit: 0, // optional 限购数量
    total_quantity: 100, // 总发售数量
    buy_one_get_quantity: 0, // default 0 | 0表示不赠送
    description: '备注：申购金额在第12次发放收益时返还至可提余额。',
    status: 1, // 1-在售, 2-下架, 3-售罄
}

// [POST] Upload Product Cover Image
const url = `${baseURL}/shared-home-packages/${packageId}/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [GET] Package History
const url = `${baseURL}/shared-home-packages/history`;
const params = {
    phone: '',
    packageId: '',
    startTime: '',
    endTime: '',
    is_internal_account: 0,
}

// [GET] 推荐奖励记录
const url = `${baseURL}/shared-home-packages/bonus-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET] 收益记录
const url = `${baseURL}/shared-home-packages/earn-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}
```

### 上合互联互通计划
``` js
// [GET] Package List
const url = `${baseURL}/connectivity-theme-packages`;

// [POST] CREATE | UPDATE
const url = `${baseURL}/connectivity-theme-packages/create`;
const url = `${baseURL}/connectivity-theme-packages/${pkgID}/update`;
const data = {
    product_name: '',
    price: 0, // 申购费
    period: 120, // 发放周期
    connectivity_amount: 600, // 互联互通金
    request_investment_period: 10, // 审核周期(天)
    investment_amount: 1200, // 优质投资金
    purchase_limit: 'NONE', // 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
    quantity_limit: 0, // optional 限购数量
    total_quantity: 100, // 总发售数量
    buy_one_get_quantity: 0, // default 0 | 0表示不赠送
    description: '备注：申购完成，每月10日发放互联互通金。',
    status: 1, // 1-在售, 2-下架, 3-售罄
    tag: []
}

// [POST] Upload Product Cover Image
const url = `${baseURL}/connectivity-theme-packages/${packageId}/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [GET] Package History
const url = `${baseURL}/connectivity-theme-packages/history`;
const params = {
    phone: '',
    packageId: '',
    startTime: '',
    endTime: '',
    is_internal_account: 0,
}

// [GET] 推荐奖励记录
const url = `${baseURL}/connectivity-theme-packages/bonus-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET] 收益记录
const url = `${baseURL}/connectivity-theme-packages/earn-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}
```

### 上合发展战略贡献
``` js
// [GET] Package List
const url = `${baseURL}/strategy-contribution-packages`;

// [POST] CREATE | UPDATE
const url = `${baseURL}/strategy-contribution-packages/create`;
const url = `${baseURL}/strategy-contribution-packages/${pkgID}/update`;
const data = {
    product_name: '',
    price: 0, // 申购费
    period: 3, // 缴纳周期(天)
    payment_per_period: 100, // 每期缴纳金额
    contribute_amount: 600, // 战略贡献金
    purchase_limit: 'NONE', // 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
    quantity_limit: 0, // optional 限购数量
    total_quantity: 100, // 总发售数量
    buy_one_get_quantity: 0, // default 0 | 0表示不赠送
    description: '备注：申购完成，每月10日发放互联互通金。',
    status: 1, // 1-在售, 2-下架, 3-售罄
    tag: [], // optional (no need to add key if empty)
}

// [POST] Upload Product Cover Image
const url = `${baseURL}/strategy-contribution-packages/${packageId}/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [GET] Package History
const url = `${baseURL}/strategy-contribution-packages/history`;
const params = {
    phone: '',
    packageId: '',
    startTime: '',
    endTime: '',
    is_internal_account: 0,
}

// [GET] 推荐奖励记录
const url = `${baseURL}/strategy-contribution-packages/bonus-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET] 收益记录
const url = `${baseURL}/strategy-contribution-packages/earn-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}
```

###  多边经贸合作措施计划
``` js
// [GET] Package List
const url = `${baseURL}/economic-trade-packages`;

// [POST] CREATE | UPDATE
const url = `${baseURL}/economic-trade-packages/create`;
const url = `${baseURL}/economic-trade-packages/${pkgID}/update`;
const data = {
    product_name: '',
    price: 0, // 申购费
    release_count: 180, // 发放次数
    release_period: 20, // 发放周期(天)/次
    trade_allowance: 2000, // 多边经贸金
    trade_allowance: 20000, // 年度补助金
    purchase_limit: 'NONE', // 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
    quantity_limit: 0, // optional 限购数量
    total_quantity: 100, // 总发售数量
    buy_one_get_quantity: 0, // default 0 | 0表示不赠送
    description: '备注：申购完成，每月10日发放互联互通金。',
    status: 1, // 1-在售, 2-下架, 3-售罄
    tag: [] // optional (no need to add key if empty)
}

// [POST] Upload Product Cover Image
const url = `${baseURL}/economic-trade-packages/${packageId}/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [GET] Package History
const url = `${baseURL}/economic-trade-packages/history`;
const params = {
    phone: '',
    packageId: '',
    startTime: '',
    endTime: '',
    is_internal_account: 0,
}

// [GET] 推荐奖励记录
const url = `${baseURL}/economic-trade-packages/bonus-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET] 收益记录
const url = `${baseURL}/economic-trade-packages/earn-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}
```

###  上合组织减贫问题
``` js
// [GET] Package List
const url = `${baseURL}/poverty-reduction-packages`;

// [POST] CREATE | UPDATE
const url = `${baseURL}/poverty-reduction-packages/create`;
const url = `${baseURL}/poverty-reduction-packages/${pkgID}/update`;
const data = {
    product_name: '',
    price: 500, // 申购费
    period: 120, // 发放周期(天)
    reduction_amount: 1000, // 上合减贫金
    purchase_limit: 'NONE', // 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
    quantity_limit: 0, // optional 限购数量
    total_quantity: 100, // 总发售数量
    buy_one_get_quantity: 0, // default 0 | 0表示不赠送
    description: '备注：申购完成，每月10日发放互联互通金。',
    status: 1, // 1-在售, 2-下架, 3-售罄
    tag: [] // optional (no need to add key if empty)
}

// [POST] Upload Product Cover Image
const url = `${baseURL}/poverty-reduction-packages/${packageId}/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [GET] Package History
const url = `${baseURL}/poverty-reduction-packages/history`;
const params = {
    phone: '',
    packageId: '',
    startTime: '',
    endTime: '',
    is_internal_account: 0,
}

// [GET] 推荐奖励记录
const url = `${baseURL}/poverty-reduction-packages/bonus-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}

// [GET] 收益记录
const url = `${baseURL}/poverty-reduction-packages/earn-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}
```

### 账户安全核查
```js
// [GET]
const url = `${baseURL}/account-security-verification/history`;
const params = {
    phone: '',
    startTime: '',
    endTime: '',
    verify_status: 0, // 0-未核查, 1-已核查, 2-核查失败
}

// [GET]
const url = `${baseURL}/account-security-verification/paid-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: '',
}

// [POST] Edit
const url = `${baseURL}/account-security-verification/${historyId}/edit`;
const data = {
    kyc_name: '',
    kyc_number: '',
    kyc_phone: '',
    platform_account: '',
    platform_name: '',
    bank_user_name: '',
    bank_account_number: '',
    bank_name: '',
    verify_status: 0, // 0-未核查, 2-核查失败
}

// [POST] Approve
const url = `${baseURL}/account-security-verification/approved-multiple`;
const data = {
    ids: [], // optional | min: 1
    is_approved_all: true, // optional true, false
}


// [GET] Coupon History
const url = `${baseURL}/account-security-verification/coupon-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: '',
}
```

###  执行发放方案
``` js
// [GET] Package List
const url = `${baseURL}/execution-disburment-packages`;

// [POST] CREATE | UPDATE
const url = `${baseURL}/execution-disburment-packages/create`;
const url = `${baseURL}/execution-disburment-packages/${pkgID}/update`;
const data = {
    product_name: '',
    price: 200, // 执行费
    disburment_amount: 1000, // 执行发放金额
    purchase_limit: 'NONE', // 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
    quantity_limit: 0, // optional 限购数量
    total_quantity: 100, // 总发售数量
    buy_one_get_quantity: 0, // default 0 | 0表示不赠送
    description: '备注：申购完成，每月10日发放互联互通金。',
    status: 1, // 1-在售, 2-下架, 3-售罄
    tag: [] // optional (no need to add key if empty)
}

// [POST] Upload Product Cover Image
const url = `${baseURL}/execution-disburment-packages/${packageId}/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [GET] Package History
const url = `${baseURL}/execution-disburment-packages/history`;
const params = {
    phone: '',
    packageId: '',
    startTime: '',
    endTime: '',
    is_internal_account: 0,
}

// [GET] Confirmation History
const url = `${baseURL}/execution-confirmation-history`;
const params = {
    phone: '',
    packageId: '',
    startTime: '',
    endTime: '',
    is_internal_account: 0,
}

// [GET] Coupon History
const url = `${baseURL}/execution-disburment/coupon-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: '',
}
```

###  共享组织红利金
``` js
// [GET] Package List
const url = `${baseURL}/bonus-shared-packages`;

// [POST] CREATE | UPDATE
const url = `${baseURL}/bonus-shared-packages/create`;
const url = `${baseURL}/bonus-shared-packages/${pkgID}/update`;
const data = {
    product_name: '',
    price: 500, // 申购费
    period: 7, // 发放周期(天)
    shared_bonus: 1000, // 共享组织红利金
    purchase_limit: 'NONE', // 限购方式: NONE-不限购, DAILY-每日限购, TOTAL-累计限购
    quantity_limit: 0, // optional 限购数量
    total_quantity: 100, // 总发售数量
    buy_one_get_quantity: 0, // default 0 | 0表示不赠送
    description: '备注：申购完成，每月10日发放互联互通金。',
    status: 1, // 1-在售, 2-下架, 3-售罄
    tag: [] // optional (no need to add key if empty)
}

// [POST] Upload Product Cover Image
const url = `${baseURL}/bonus-shared-packages/${packageId}/upload`;
const formData = new FormData();
formData.append('image', file, file.name.toLocaleLowerCase());
const config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: url,
    headers: {
        'Content-Type': 'multipart/form-data'
    },
    data: formData
}
await axios(config);

// [GET] Package History
const url = `${baseURL}/bonus-shared-packages/history`;
const params = {
    phone: '',
    packageId: '',
    startTime: '',
    endTime: '',
    is_internal_account: 0,
}

// [GET] 推荐奖励记录
const url = `${baseURL}/bonus-shared-packages/bonus-history`;
const params = {
    phone: '',
    startTime: '',
    endTime: ''
}
```