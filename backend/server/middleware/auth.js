const jwt = require('jsonwebtoken');

function requireAdmin(req, res, next) {
  const token = req.cookies.psp_admin_token;
  if (!token) return res.status(401).json({ message: 'Please log in to continue.' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== 'admin') return res.status(403).json({ message: 'Admin access required.' });
    req.admin = payload;
    next();
  } catch {
    res.clearCookie('psp_admin_token');
    return res.status(401).json({ message: 'Your session has expired. Please log in again.' });
  }
}
module.exports = requireAdmin;
