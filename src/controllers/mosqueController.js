const MosqueModel = require('../models/mosque');

// Get all mosques
exports.getAll = (req, res) => {
  try {
    const { region, style } = req.query;
    const mosques = MosqueModel.getAll({ region, style });
    
    res.json({
      success: true,
      count: mosques.length,
      data: mosques
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: error.message
      }
    });
  }
};

// Get single mosque
exports.getById = (req, res) => {
  try {
    const { id } = req.params;
    const mosque = MosqueModel.getById(id);
    
    if (!mosque) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'MOSQUE_NOT_FOUND',
          message: 'Mosque not found',
          message_ar: 'الجامع غير موجود'
        }
      });
    }
    
    res.json({
      success: true,
      data: mosque
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: error.message
      }
    });
  }
};

// Get visiting info for a mosque
exports.getVisitingInfo = (req, res) => {
  try {
    const { id } = req.params;
    const mosque = MosqueModel.getById(id);
    
    if (!mosque) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'MOSQUE_NOT_FOUND',
          message: 'Mosque not found'
        }
      });
    }
    
    res.json({
      success: true,
      data: {
        mosque_id: mosque.id,
        mosque_name: mosque.name,
        visiting_info: mosque.visiting_info,
        prayer_times: mosque.prayer_times,
        location: mosque.location,
        cultural_notes: {
          en: 'Please respect prayer times and dress modestly',
          ar: 'يرجى احترام أوقات الصلاة وارتداء الملابس المحتشمة'
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: error.message
      }
    });
  }
};
