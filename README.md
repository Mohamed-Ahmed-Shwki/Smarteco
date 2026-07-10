# 🌿 Smart Eco-Tourism Bin

> A web application that encourages tourists to recycle by rewarding them with points redeemable for local experiences.

## ✨ Features

- ♻️ **AI Waste Classification** - TensorFlow.js classifies waste items in real-time
- 🗺️ **GPS Bin Locator** - Find nearest smart recycling bins on interactive map
- 🎁 **Rewards System** - Earn Green Points and redeem for tourist experiences
- 📊 **Impact Tracker** - Track your environmental contribution
- 🌍 **Bilingual** - English & Arabic support
- 📱 **Mobile-First** - Optimized for smartphones

## 🚀 Quick Start

### Option 1: Open Directly (Static Demo)
Simply open `index.html` in your browser. This runs in demo mode without Firebase.

### Option 2: Full Setup with Firebase

1. **Create Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com)
   - Create new project: `smart-eco-tourism`
   - Enable Firestore Database (test mode)
   - Enable Authentication → Anonymous sign-in

2. **Update Config**
   ```javascript
   // In firebase-config.js, replace:
   const firebaseConfig = {
     apiKey: "YOUR_ACTUAL_API_KEY",
     authDomain: "your-project.firebaseapp.com",
     // ... rest of your config
   };
   ```

3. **Install & Run**
   ```bash
   npm install
   npm run dev
   ```

## 📁 Project Structure

```
smart-eco-tourism-bin/
├── index.html           # Main HTML file
├── app.js               # Main application logic
├── firebase-config.js   # Database operations
├── ai-classifier.js     # AI waste classification
├── gps-tracker.js       # GPS & map integration
├── package.json         # Dependencies
└── README.md            # This file
```

## 🛠️ Technologies

| Technology | Purpose |
|------------|---------|
| HTML5/CSS3/JS | Frontend |
| Tailwind CSS | Styling |
| Chart.js | Data visualization |
| Leaflet.js | Interactive maps |
| Firebase | Database & Auth |
| TensorFlow.js | AI classification |

## 📝 License

MIT License

---

Made with 💚 for a greener planet
