function adminKey(req, res, next) {
    const expected = process.env.ADMIN_API_KEY;
    if (!expected) return res.status(500).json({ message: 'Server misconfigured: ADMIN_API_KEY not set' });
    const provided = req.header('X-Admin-Key');
    if (!provided || provided !== expected) return res.status(401).json({ message: 'Unauthorized' });
    return next();
}

module.exports = adminKey;

