// app.js - Main Application Integration
// ================================================================

import { UserManager, RecyclingManager, RewardsManager, BinsManager } from './firebase-config.js';
import { WasteClassifier, CameraManager, RecyclingWorkflow } from './ai-classifier.js';
import { GPSTracker, BinIoTSimulator } from './gps-tracker.js';

class EcoTourismApp {
  constructor() {
    this.userManager = new UserManager(); this.recyclingManager = new RecyclingManager(this.userManager);
    this.rewardsManager = new RewardsManager(this.userManager); this.binsManager = new BinsManager();
    this.workflow = null; this.gpsTracker = new GPSTracker();
    this.currentUser = null; this.currentBin = null; this.isInitialized = false;
  }

  async init() {
    try {
      console.log('Initializing Smart Eco-Tourism App...');
      this.currentUser = await this.userManager.loginAnonymous();
      this.workflow = new RecyclingWorkflow(this.userManager, this.recyclingManager);
      await this.workflow.init();
      this.gpsTracker.startTracking();
      this.gpsTracker.onPositionChange(pos => this.onPositionUpdate(pos));
      this.userManager.listenToUserData(data => this.updateDashboard(data));
      await this.loadRewards(); await this.loadBins();
      this.isInitialized = true; console.log('App ready!');
    } catch (error) { console.error('Init error:', error); }
  }

  async handleQRScan(qrData) {
    try {
      const [prefix, binId, ...locParts] = qrData.split(':');
      if (prefix !== 'BIN') throw new Error('Invalid QR');
      this.currentBin = { id: binId, location: locParts.join(':') };
      this.workflow.setBinContext(binId, this.currentBin.location);
      this.showCameraModal();
    } catch (error) { console.error('QR error:', error); }
  }

  showCameraModal() {
    const modal = document.getElementById('camera-modal');
    const video = document.getElementById('camera-video');
    if (modal) { modal.classList.remove('hidden'); modal.classList.add('flex'); }
    this.workflow.camera.startCamera(video, 'environment').then(() => console.log('Camera on')).catch(e => { console.error(e); this.closeCameraModal(); });
  }

  closeCameraModal() { const modal = document.getElementById('camera-modal'); this.workflow.camera.stopCamera(); if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); } }

  async processWasteItem() {
    const video = document.getElementById('camera-video');
    const result = await this.workflow.processRecyclingItem(video);
    if (result.success) { this.showRecyclingSuccess(result); setTimeout(() => this.closeCameraModal(), 3000); }
    else { this.showManualSelection(result); }
  }

  showRecyclingSuccess(result) { alert(`${result.message}\n+${result.points} pts!`); }

  showManualSelection(result) {
    const type = prompt('AI uncertain. Type: plastic_bottle / glass_bottle / paper / metal_can / organic / trash');
    if (type) this.manualClassify(type);
  }

  async manualClassify(itemType) {
    const result = await this.recyclingManager.logRecyclingActivity(itemType, 0.5, this.currentBin.id, this.currentBin.location);
    this.showRecyclingSuccess({ success: true, itemType, points: result.points, impact: { plastic: 0, energy: 1.5, co2: 3.0 } });
    setTimeout(() => this.closeCameraModal(), 3000);
  }

  updateDashboard(data) {
    const update = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    if (data.stats) { update('user-points', data.stats.totalPoints); update('user-level', data.stats.level); update('user-recycled', data.stats.itemsRecycled); update('user-streak', data.stats.currentStreak); }
    if (data.impact) { update('impact-plastic', data.impact.plasticRecycled.toFixed(1)); update('impact-energy', Math.round(data.impact.energySaved)); update('impact-co2', data.impact.co2Prevented.toFixed(1)); update('impact-trees', Math.round(data.impact.treesEquivalent)); }
  }

  async loadRewards() { try { const rewards = await this.rewardsManager.getAvailableRewards(); console.log('Rewards:', rewards.length); } catch (e) { console.error(e); } }

  async loadBins() {
    try {
      this.gpsTracker.initMap('map-container');
      this.binsManager.listenToBins(bins => { this.gpsTracker.addBinMarkers(bins); this.renderBinsList(bins); });
    } catch (e) { console.error(e); }
  }

  renderBinsList(bins) {
    const list = document.getElementById('bins-list'); if (!list) return;
    const colors = { available: 'bg-emerald-100 text-emerald-600', almost_full: 'bg-amber-100 text-amber-600', full: 'bg-red-100 text-red-600', maintenance: 'bg-gray-100 text-gray-600' };
    list.innerHTML = bins.slice(0, 5).map(bin => `
      <div class="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl hover:bg-emerald-50 transition-colors cursor-pointer">
        <div class="w-12 h-12 ${colors[bin.status] || colors.available} rounded-full flex items-center justify-center flex-shrink-0"><i class="fas fa-recycle"></i></div>
        <div class="flex-1">
          <div class="font-semibold text-gray-800">${bin.location.address}</div>
          <div class="text-sm text-gray-500"><span class="${bin.status === 'available' ? 'text-emerald-600' : 'text-amber-600'}">${bin.status}</span></div>
        </div>
        <button onclick="app.gpsTracker.navigateToBin(${bin.location.lat}, ${bin.location.lng})" class="bg-emerald-600 text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-emerald-700 transition-colors"><i class="fas fa-directions"></i></button>
      </div>
    `).join('');
  }

  onPositionUpdate(position) { this.gpsTracker.updateUserOnMap(position); }
  dispose() { this.gpsTracker.dispose(); this.workflow.dispose(); }
}

const app = new EcoTourismApp();
document.addEventListener('DOMContentLoaded', () => app.init());
window.addEventListener('beforeunload', () => app.dispose());
export default app;
