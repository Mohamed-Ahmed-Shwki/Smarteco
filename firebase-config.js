// firebase-config.js - Firebase Configuration & Database Operations
// ================================================================

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "smart-eco-tourism.firebaseapp.com",
  projectId: "smart-eco-tourism",
  storageBucket: "smart-eco-tourism.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};

class UserManager {
  constructor() { this.currentUser = null; this.unsubscribe = null; }
  async loginAnonymous() {
    this.currentUser = { uid: 'demo_user_' + Math.random().toString(36).substr(2, 9) };
    console.log('Demo user:', this.currentUser.uid); return this.currentUser;
  }
  listenToUserData(callback) {
    callback({ stats: { totalPoints: 1250, level: 'Gold', itemsRecycled: 47, currentStreak: 12 }, impact: { plasticRecycled: 12.5, energySaved: 45, co2Prevented: 28.3, treesEquivalent: 3 } });
  }
}

class RecyclingManager {
  constructor(userManager) { this.userManager = userManager; }
  async logRecyclingActivity(itemType, aiConfidence, binId, location) {
    const pointsMap = { 'plastic_bottle': 15, 'glass_bottle': 20, 'paper': 10, 'metal_can': 18, 'organic': 8, 'trash': 5 };
    return { points: pointsMap[itemType] || 5, itemType };
  }
}

class RewardsManager {
  constructor(userManager) { this.userManager = userManager; }
  async getAvailableRewards(category = 'all') {
    return [
      { id: 'r1', name: { en: 'Pyramids Ticket', ar: 'تذكرة الأهرامات' }, category: 'attraction', pointsCost: 500 },
      { id: 'r2', name: { en: 'Egyptian Coffee', ar: 'قهوة مصرية' }, category: 'food', pointsCost: 150 },
      { id: 'r3', name: { en: 'Eco Tote Bag', ar: 'حقيبة صديقة للبيئة' }, category: 'souvenir', pointsCost: 300 }
    ];
  }
  async redeemReward(rewardId) {
    return { qrCode: `REW-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}` };
  }
}

class BinsManager {
  constructor() { this.binsUnsubscribe = null; }
  listenToBins(callback) {
    callback([
      { id: 'bin_001', location: { lat: 29.9792, lng: 31.1342, address: 'Pyramids of Giza' }, status: 'available', capacity: { current: 45 } },
      { id: 'bin_002', location: { lat: 30.0478, lng: 31.2336, address: 'Egyptian Museum' }, status: 'available', capacity: { current: 30 } },
      { id: 'bin_003', location: { lat: 30.0459, lng: 31.2622, address: 'Khan El-Khalili' }, status: 'almost_full', capacity: { current: 80 } },
      { id: 'bin_004', location: { lat: 30.0456, lng: 31.2243, address: 'Cairo Tower' }, status: 'available', capacity: { current: 25 } }
    ]);
  }
  calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371, dLat = (lat2 - lat1) * Math.PI / 180, dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2)**2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng/2)**2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  }
}

export { UserManager, RecyclingManager, RewardsManager, BinsManager };
