const crypto = require('crypto');
function authMiddleware(req, res, next) {
  const expectedToken = process.env.APP_ACCESS_TOKEN;
  const receivedToken = req.get('X-App-Token');
  if (!expectedToken) {
    return res.status(500).json({
      success: false,
      message: 'Server access token is not configured.',
    });
  }

  if (!receivedToken) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Token is missing.',
    });
  }

  const expected = Buffer.from(expectedToken);
  const received = Buffer.from(receivedToken);

  if (
    expected.length !== received.length ||
    !crypto.timingSafeEqual(expected, received)
  ) {
    return res.status(403).json({
      success: false,
      message: 'Invalid access token.',
    });
  }

  next();
}

module.exports = authMiddleware;