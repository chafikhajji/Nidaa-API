const AdhanModel = require('../models/adhan');

// Get all adhan recordings
exports.getAll = (req, res) => {
  try {
    const { mosque_id, tabaa, prayer_time, tempo } = req.query;
    const recordings = AdhanModel.getAll({ 
      mosque_id, 
      tabaa, 
      prayer_time, 
      tempo 
    });
    
    res.json({
      success: true,
      count: recordings.length,
      data: recordings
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

// Get single adhan recording
exports.getById = (req, res) => {
  try {
    const { id } = req.params;
    const adhan = AdhanModel.getById(id);
    
    if (!adhan) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'ADHAN_NOT_FOUND',
          message: 'Adhan recording not found',
          message_ar: 'التسجيل غير موجود'
        }
      });
    }
    
    res.json({
      success: true,
      data: adhan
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

// Stream adhan audio (returns audio URL)
exports.streamAudio = (req, res) => {
  try {
    const { id } = req.params;
    const adhan = AdhanModel.getById(id);
    
    if (!adhan) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'ADHAN_NOT_FOUND',
          message: 'Adhan recording not found'
        }
      });
    }
    
    res.json({
      success: true,
      data: {
        adhan_id: adhan.id,
        mosque_id: adhan.mosque_id,
        imam: adhan.imam_name,
        prayer_time: adhan.prayer_time,
        audio: adhan.audio,
        streaming_url: adhan.audio.url,
        cultural_context: {
          tabaa: adhan.cultural_metadata.tabaa,
          tempo: adhan.cultural_metadata.tempo,
          style: adhan.cultural_metadata.regional_style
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