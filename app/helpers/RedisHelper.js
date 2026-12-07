const { Config } = require("../models");
const { errLogger } = require("./Logger");

const prefix = process.env.REDIS_PREFIX;

class Helper {
    constructor (app) {
        this.redis = app.get('redis');
    }

    setLock = async (key, value, expireInSec = 2) => {
        try {
            var newKey = key;
            if (prefix) {
                newKey = `${prefix}_${key}`;
            }
            // console.log(`\x1b[33m[REDIS]:\x1b[0m [SET LOCK] ${newKey}`);
            return await this.redis.set(newKey, value, 'NX', 'EX', expireInSec);
        } catch (error) {
            console.error('RedisHelper setLock error:', error);
        }
    }

    releaseLock = async (key, value) => {
        const script = `
            if redis.call("GET", KEYS[1]) == ARGV[1]
            then
                return redis.call("DEL", KEYS[1])
            else
                return 0
            end
        `;

        var newKey = key;
        if (prefix) {
            newKey = `${prefix}_${key}`;
        }
        return this.redis.eval(script, 1, newKey, value);
    }

    setValue = async (key, value, expireInSec = 0) => {
        try {
            var newKey = key;
            if (prefix) {
                newKey = `${prefix}_${key}`;
            }
            // console.log(`\x1b[33m[REDIS]:\x1b[0m [SET] ${newKey}`);
            if (expireInSec > 0) {
                return await this.redis.set(newKey, value, 'EX', expireInSec);
            } else {
                return await this.redis.set(newKey, value);
            }
        } catch (error) {
            console.error('RedisHelper setValue error:', error);
        }
    }

    getValue = async (key) => {
        try {
            var newKey = key;
            if (prefix) {
                newKey = `${prefix}_${key}`;
            }
            // console.log(`\x1b[33m[REDIS]:\x1b[0m [GET] ${newKey}`);
            return await this.redis.get(newKey);
        } catch (error) {
            console.error('RedisHelper getValue error:', error);
        }
    }

    deleteKey = async (key) => {
        try {
            var newKey = key;
            if (prefix) {
                newKey = `${prefix}_${key}`;
            }
            // console.log(`\x1b[33m[REDIS]:\x1b[0m [DELETE] ${newKey}`);
            return await this.redis.del(newKey);
        } catch (error) {
            console.error('RedisHelper deleteKey error:', error);
        }
    }

    deleteKeys = async (keys, batchSize = 1000) => {
        if (!keys || !keys.length) return 0;

        const newKeys = keys.map(key => this.prefix ? `${prefix}_${key}` : key);
        let deletedCount = 0;

        for (let i = 0; i < newKeys.length; i += batchSize) {
            deletedCount += await this.redis.del(
                ...newKeys.slice(i, i + batchSize)
            );
        }

        return deletedCount;
    };

    decrementValue = async (key) => {
        try {
            var newKey = key;
            if (prefix) {
                newKey = `${prefix}_${key}`;
            }
            return await this.redis.decr(newKey);
        }
        catch (error) {
            errLogger('RedisHelper decrementValue error:', error);
        }
    }

    incrementValue = async (key) => {
        try {
            var newKey = key;
            if (prefix) {
                newKey = `${prefix}_${key}`;
            }
            return await this.redis.incr(newKey);
        }
        catch (error) {
            errLogger('RedisHelper incrementValue error:', error);
        }
    }

    checkKeyExist = async (key) => {
        try {
            var newKey = key;
            if (prefix) {
                newKey = `${prefix}_${key}`;
            }
            const exist = await this.redis.exists(newKey);
            return exist === 1;
        } catch (error) {
            console.error('RedisHelper checkKeyExist error:', error);
            return false;
        }
    }

    rPushValue = async (key, value) => {
        try {
            var newKey = key;
            if (prefix) {
                newKey = `${prefix}_${key}`;
            }
            return await this.redis.rpush(newKey, value);
        } catch (error) {
            console.error('RedisHelper rPushValue error:', error);
        }
    }

    lPopValue = async (key) => {
        try {
            var newKey = key;
            if (prefix) {
                newKey = `${prefix}_${key}`;
            }
            return await this.redis.lpop(newKey);
        } catch (error) {
            console.error('RedisHelper lPopValue error:', error);
        }
    }

    lRangeValue = async (key, start, end) => {
        try {
            var newKey = key;
            if (prefix) {
                newKey = `${prefix}_${key}`;
            }
            return await this.redis.lrange(newKey, start, end);
        } catch (error) {
            console.error('RedisHelper lRangeValue error:', error);
        }
    }

    sAddValue = async (key, value) => {
        try {
            var newKey = key;
            if (prefix) {
                newKey = `${prefix}_${key}`;
            }
            return await this.redis.sadd(newKey, value);
        } catch (error) {
            console.error('RedisHelper sAddValue error:', error);
        }
    }

    sisMember = async (key, value) => {
        try {
            var newKey = key;
            if (prefix) {
                newKey = `${prefix}_${key}`;
            }
            const isMember = await this.redis.sismember(newKey, value);
            return isMember === 1;
        } catch (error) {
            console.error('RedisHelper sisMember error:', error);
            return false;
        }
    }

    sMembers = async (key) => {
        try {
            var newKey = key;
            if (prefix) {
                newKey = `${prefix}_${key}`;
            }
            return await this.redis.smembers(newKey);
        } catch (error) {
            console.error('RedisHelper sMember error:', error);
            return [];
        }
    }

    randomString = (length) => {
        var result = '';
        var characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        var charactersLength = characters.length;
        for (var i = 0; i < length; i++) {
            result += characters.charAt(Math.floor(Math.random() * charactersLength));
        }
        return result;
    }

    randomNumber = (length) => {
        var result = '';
        var characters = '0123456789';
        var charactersLength = characters.length;
        for (var i = 0; i < length; i++) {
            result += characters.charAt(Math.floor(Math.random() * charactersLength));
        }
        return result;
    }

    generateRecaptcha = async (key) => {
        try {
            var check = false;
            var recaptcha = '';

            recaptcha = this.randomNumber(5);
            this.setValue(key, recaptcha.toLocaleLowerCase(), 5 * 60);

            // while (check == false) {
            //     recaptcha = this.randomNumber(5);
            //     const exist = await this.getValue(key);

            //     if (!exist) {
            //         check = true;
            //         await this.setValue(key, recaptcha.toLocaleLowerCase(), 5 * 60);
            //     } else {
            //         check = false;
            //     }
            // }
            return recaptcha;
        } catch (error) {
            return '';
        }
    }

    get_referral_bonus_lv = async (lv) => {
        let bonus = await this.getValue(`referral_bonus_lv${lv}`);
        if (!bonus) {
            const conf = await Config.findOne({ where: { key: `referral_bonus_lv${lv}` }, attributes: ['val'] });
            if (conf) {
                bonus = Number(conf.val);
                await this.setValue(`referral_bonus_lv${lv}`, bonus);
            } else {
                switch (lv) {
                    case 1:
                        bonus = 10;
                        break;
                    case 2:
                        bonus = 5;
                        break;
                    case 3:
                        bonus = 1;
                        break;
                
                    default:
                        bonus = 0;
                        break;
                }
            }
        }
        return bonus;
    }
}

module.exports = Helper;