const mosques = require('../../data/mosques.json');

class MosqueModel {
  // Get all mosques with optional filtering
  static getAll(filters = {}) {
    let results = [...mosques];
    
    // Filter by region
    if (filters.region) {
      results = results.filter(m => m.region === filters.region);
    }
    
    // Filter by architectural style
    if (filters.style) {
      results = results.filter(m => m.architectural_style === filters.style);
    }
    
    return results;
  }
  
  // Get single mosque by ID
  static getById(id) {
    return mosques.find(m => m.id === id);
  }
  
  // Get mosques by region
  static getByRegion(region) {
    return mosques.filter(m => m.region === region);
  }
  
  // Search mosques by name
  static search(query) {
    const lowerQuery = query.toLowerCase();
    return mosques.filter(m => 
      m.name.toLowerCase().includes(lowerQuery) ||
      m.name_ar.includes(query)
    );
  }
}

module.exports = MosqueModel;