const IntangibleModel = require('../models/intangible');

exports.getAll = (req, res) => {
  try {
    const { status, type, urgency_min } = req.query;
    const practices = IntangibleModel.getAll({ status, type, urgency_min });
    
    res.json({
      success: true,
      count: practices.length,
      data: practices
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error.message }
    });
  }
};

exports.getById = (req, res) => {
  try {
    const { id } = req.params;
    const practice = IntangibleModel.getById(id);
    
    if (!practice) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'PRACTICE_NOT_FOUND',
          message: 'Intangible heritage practice not found',
          message_ar: 'الممارسة التراثية غير موجودة'
        }
      });
    }
    
    res.json({ success: true, data: practice });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error.message }
    });
  }
};

exports.getEndangered = (req, res) => {
  try {
    const practices = IntangibleModel.getEndangered();
    
    res.json({
      success: true,
      count: practices.length,
      urgent_preservation_needed: practices.length,
      data: practices
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: error.message }
    });
  }
};