const adhanRecordings = require('../../data/adhan.json');

class AdhanModel {
  // Get all adhan recordings with optional filtering
  static getAll(filters = {}) {
    let results = [...adhanRecordings];
    
    // Filter by mosque
    if (filters.mosque_id) {
      results = results.filter(a => a.mosque_id === filters.mosque_id);
    }
    
    // Filter by tabaa (maqam)
    if (filters.tabaa) {
      results = results.filter(a => 
        a.cultural_metadata.tabaa === filters.tabaa
      );
    }
    
    // Filter by prayer time
    if (filters.prayer_time) {
      results = results.filter(a => a.prayer_time === filters.prayer_time);
    }
    
    // Filter by tempo
    if (filters.tempo) {
      results = results.filter(a => 
        a.cultural_metadata.tempo === filters.tempo
      );
    }
    
    return results;
  }
  
  // Get single adhan by ID
  static getById(id) {
    return adhanRecordings.find(a => a.id === id);
  }
  
  // Get adhan by mosque
  static getByMosque(mosqueId) {
    return adhanRecordings.filter(a => a.mosque_id === mosqueId);
  }
}

module.exports = AdhanModel;