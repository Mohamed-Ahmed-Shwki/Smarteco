// gps-tracker.js - Real-time GPS Tracking & Map Integration
// ================================================================

class GPSTracker {
  constructor() { this.watchId = null; this.currentPosition = null; this.callbacks = []; this.isTracking = false; this.map = null; this.userMarker = null; this.accuracyCircle = null; this.binMarkers = []; }
  startTracking(options = {}) {
    if (!navigator.geolocation) throw new Error('Geolocation not supported');
    this.watchId = navigator.geolocation.watchPosition(p => this.onPositionUpdate(p), e => console.error(e), { enableHighAccuracy: true, timeout: 10000, maximumAge: 0, ...options });
    this.isTracking = true;
  }
  stopTracking() { if (this.watchId !== null) { navigator.geolocation.clearWatch(this.watchId); this.watchId = null; this.isTracking = false; } }
  async getCurrentPosition() { return new Promise((resolve, reject) => { navigator.geolocation.getCurrentPosition(p => { this.currentPosition = this.formatPosition(p); resolve(this.currentPosition); }, e => reject(e), { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }); }); }
  formatPosition(p) { return { lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy, altitude: p.coords.altitude, heading: p.coords.heading, speed: p.coords.speed, timestamp: p.timestamp }; }
  onPositionUpdate(position) { const f = this.formatPosition(position); this.currentPosition = f; this.callbacks.forEach(cb => cb(f)); this.updateUserOnMap(f); }
  onPositionChange(callback) { this.callbacks.push(callback); return () => { this.callbacks = this.callbacks.filter(cb => cb !== callback); }; }
  calculateDistance(lat1, lng1, lat2, lng2) { const R = 6371, dLat = (lat2 - lat1) * Math.PI / 180, dLng = (lng2 - lng1) * Math.PI / 180, a = Math.sin(dLat/2)**2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng/2)**2; return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); }

  initMap(mapContainerId, options = {}) {
    if (typeof L === 'undefined') throw new Error('Leaflet.js required');
    const opts = { center: [29.9792, 31.1342], zoom: 13, ...options };
    this.map = L.map(mapContainerId).setView([opts.center[0], opts.center[1]], opts.zoom);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap', maxZoom: 19 }).addTo(this.map);
    this.userMarker = L.marker([0, 0], { icon: L.divIcon({ className: 'user-location-marker', html: '<div style="width:20px;height:20px;background:#10b981;border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.3);"></div>', iconSize: [20, 20], iconAnchor: [10, 10] }) }).addTo(this.map);
    this.accuracyCircle = L.circle([0, 0], { radius: 0, color: '#10b981', fillColor: '#10b981', fillOpacity: 0.1 }).addTo(this.map);
    return this.map;
  }

  createBinIcon(status) {
    const colors = { available: '#10b981', almost_full: '#f59e0b', full: '#ef4444', maintenance: '#6b7280' };
    const color = colors[status] || colors.available;
    return L.divIcon({ className: 'bin-marker', html: `<div style="width:36px;height:36px;background:${color};border:3px solid white;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.3);"><i class="fas fa-recycle" style="color:white;font-size:16px;"></i></div>`, iconSize: [36, 36], iconAnchor: [18, 18], popupAnchor: [0, -18] });
  }

  updateUserOnMap(position) { if (!this.map || !this.userMarker) return; this.userMarker.setLatLng([position.lat, position.lng]); this.accuracyCircle.setLatLng([position.lat, position.lng]); this.accuracyCircle.setRadius(position.accuracy); }

  addBinMarkers(bins) {
    if (!this.map) return;
    if (this.binMarkers) this.binMarkers.forEach(m => this.map.removeLayer(m));
    this.binMarkers = [];
    bins.forEach(bin => {
      const marker = L.marker([bin.location.lat, bin.location.lng], { icon: this.createBinIcon(bin.status) }).addTo(this.map);
      marker.bindPopup(`<div style="text-align:center;min-width:200px;"><h3 style="margin:0 0 8px 0;color:#1f2937;">${bin.location.address}</h3><div style="display:flex;gap:8px;justify-content:center;"><span style="background:${bin.status === 'available' ? '#10b981' : '#f59e0b'};color:white;padding:4px 12px;border-radius:20px;font-size:12px;">${bin.status}</span><span style="background:#e5e7eb;color:#374151;padding:4px 12px;border-radius:20px;font-size:12px;">${bin.capacity.current}%</span></div></div>`);
      this.binMarkers.push(marker);
    });
  }

  navigateToBin(lat, lng) { window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank'); }
  listenToBinUpdates(binsManager, callback) { binsManager.listenToBins(bins => { this.addBinMarkers(bins); callback(bins); }); }
  formatDistance(km) { return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`; }
  dispose() { this.stopTracking(); if (this.map) { this.map.remove(); this.map = null; } this.callbacks = []; }
}

class BinIoTSimulator {
  constructor(binsManager) { this.binsManager = binsManager; this.interval = null; }
  startSimulation() { this.interval = setInterval(() => console.log('Simulating bin updates...'), 30000); }
  stopSimulation() { if (this.interval) { clearInterval(this.interval); this.interval = null; } }
}

export { GPSTracker, BinIoTSimulator };
