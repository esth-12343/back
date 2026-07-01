// backend/middlewares/authMiddleware.js
const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    const authHeader = req.header('Authorization');

    if (!authHeader) {
        return res.status(401).json({ error: req.t ? req.t('access_denied_no_token') : 'Access denied. No token provided.' });
    }

    const token = authHeader.replace(/^Bearer\s+/i, '').trim();

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (error) {
        return res.status(401).json({ error: req.t ? req.t('invalid_token') : 'Invalid token.' });
    }
};

const requireRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: req.t ? req.t('not_authenticated') : 'User not authenticated.' });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ error: req.t ? req.t('no_permission') : 'You do not have permission for this action.' });
        }

        next();
    };
};

module.exports = verifyToken;
module.exports.requireRole = requireRole;
