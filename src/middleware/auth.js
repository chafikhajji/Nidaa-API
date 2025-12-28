// API Key Authentication Middleware
exports.apiKeyAuth = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  
  if (!apiKey) {
    return res.status(401).json({
      error: {
        code: 'NO_API_KEY',
        message: 'API key is required',
        message_ar: 'مفتاح API مطلوب',
        hint: 'Include x-api-key in request headers'
      }
    });
  }
  
  if (apiKey !== process.env.API_KEY) {
    return res.status(401).json({
      error: {
        code: 'INVALID_API_KEY',
        message: 'Invalid API key',
        message_ar: 'مفتاح API غير صالح'
      }
    });
  }
  
  next();
};