const bcrypt = require('bcrypt');
const saltRound = Number(process.env.SALT_ROUND) || 10;

const encryptPwd = password => bcrypt.hashSync(password, saltRound);
const decryptPwd = (password, userPwd) => {
    if (!password || !userPwd) return false;
    try {
        return bcrypt.compareSync(password, userPwd);
    } catch {
        return false;
    }
};

module.exports = {
    encryptPwd, decryptPwd
};
