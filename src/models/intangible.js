const intangible = require('../../data/intangible.json');

class IntangibleModel {
  static getAll(filters = {}) {
    let results = [...intangible];
    
    if (filters.status) {
      results = results.filter(i => i.status === filters.status);
    }
    
    if (filters.type) {
      results = results.filter(i => i.type === filters.type);
    }
    
    if (filters.urgency_min) {
      results = results.filter(i => i.urgency_level >= parseInt(filters.urgency_min));
    }
    
    return results;
  }
  
  static getById(id) {
    return intangible.find(i => i.id === id);
  }
  
  static getEndangered() {
    return intangible.filter(i => i.status === 'endangered' || i.urgency_level >= 4);
  }
}

module.exports = IntangibleModel;