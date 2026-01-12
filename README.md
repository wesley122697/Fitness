# 💪 Machines-Only Workout Tracker

An intelligent, offline-first web application for tracking machine and cable exercises with advanced readiness modeling, smart recommendations, and comprehensive insights. No free weights required - optimized for gym machines only.

## Features

### 🏋️ Machines and Cables Only
- **60+ exercises** exclusively using machines and cables (no barbells or dumbbells)
- Filter by muscle group, movement pattern, or equipment type
- Automatic exercise substitution when machines are unavailable
- Prevent injuries with safe, guided movements

### 🧠 Smart Readiness Model
- **Pre-session check-in** for muscle soreness rating (0-4 scale)
- Track non-lifting activities (basketball, StairMaster, running, etc.)
- **Time decay buckets** (0-24h, 24-48h, 48-72h) for recovery calculation
- Readiness scores per muscle group (0-100)
- Automatic volume and intensity adjustments based on fatigue

### 📊 Comprehensive Insights & KPIs
- **Training metrics**: Sessions, streaks, adherence rate
- **Volume analysis**: Sets per muscle group with imbalance detection
- **Progress tracking**: Trends, PRs, e1RM estimates per exercise
- **Fatigue signals**: Average soreness and readiness trends
- **Activity summaries**: Basketball and StairMaster load tracking
- **Key insights** (3-5 rule-based recommendations):
  - Plateau detection
  - Deload recommendations
  - Push/pull and quad/hamstring imbalances
  - Basketball/cardio overload warnings
  - Progress recognition and streak celebrations

### ⏱️ Rest Timer
- Configurable rest periods with presets (60s, 90s, 120s, 180s)
- Custom timer durations
- Auto-pause and reset functionality
- Audio notification on completion

### 💾 Offline-First Storage
- **IndexedDB** for robust local data storage
- Full export/import to JSON (complete backup)
- Migration from localStorage
- No internet required after initial load
- Backup reminder system

### 🎯 Intelligent Recommendations
- Machines-only exercise selection
- Stable progression (no randomization)
- Plateau-triggered exercise swaps
- Last performance hints (previous weight, sets, reps, RIR)
- Progressive overload with RIR-based adjustments
- Activity-aware recommendations (basketball, StairMaster factor in)

### 📈 Progress Tracking
- Visualize strength gains over time
- Track volume improvements
- e1RM calculations using Epley formula
- Trend analysis (improving, plateau, declining)

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd Fitness
```

2. Install dependencies
```bash
npm install
```

3. Start the development server
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## 📱 Running on iPhone 17 Pro Max

This app is optimized as a Progressive Web App (PWA) and works perfectly on your iPhone. Here's how to set it up:

### Method 1: Local Network Access (Recommended for Development)

1. **Find your computer's local IP address:**
   - **Mac:** Open Terminal and run `ifconfig | grep "inet "` or check System Preferences > Network
   - **Windows:** Open Command Prompt and run `ipconfig`
   - **Linux:** Run `ip addr show` or `hostname -I`
   - Look for an address like `192.168.1.x` or `10.0.0.x`

2. **Start the development server** (if not already running):
   ```bash
   npm run dev
   ```
   The server runs on `0.0.0.0:5173` to allow network access.

3. **On your iPhone:**
   - Make sure your iPhone is on the same WiFi network as your computer
   - Open Safari (must use Safari for PWA installation)
   - Navigate to `http://YOUR_IP_ADDRESS:5173` (replace YOUR_IP_ADDRESS with the IP from step 1)
   - Example: `http://192.168.1.100:5173`

4. **Install as an App:**
   - Tap the Share button (square with arrow pointing up) at the bottom
   - Scroll down and tap "Add to Home Screen"
   - Customize the name if desired (default: "FitPlan")
   - Tap "Add"
   - The app icon will appear on your home screen

5. **Launch the app:**
   - Tap the icon on your home screen
   - The app will open in full-screen mode without browser UI
   - Works offline after first load thanks to service worker caching

### Method 2: Deploy to Cloud (For Permanent Access)

For production use without running a local server:

1. **Deploy to Vercel (Free):**
   ```bash
   npm install -g vercel
   vercel login
   vercel --prod
   ```

2. **Deploy to Netlify (Free):**
   ```bash
   npm run build
   # Drag and drop the 'dist' folder to netlify.app/drop
   ```

3. **After deployment:**
   - Open the deployment URL in Safari on your iPhone
   - Follow the same "Add to Home Screen" steps above
   - Your app will be accessible from anywhere with internet

### PWA Features on iPhone

Once installed, your fitness app will have:

- ✅ Full-screen experience (no browser UI)
- ✅ Appears on home screen with custom icon
- ✅ Offline support after first load
- ✅ Fast loading with service worker caching
- ✅ Native-like feel and performance
- ✅ Data persists in local storage
- ✅ Safe area support for iPhone notch/Dynamic Island
- ✅ Optimized touch interactions

### Troubleshooting

**Can't connect on iPhone:**
- Ensure both devices are on the same WiFi network
- Check if your computer's firewall is blocking port 5173
- Try disabling VPN if active
- Restart the dev server with `npm run dev`

**App not installing:**
- Make sure you're using Safari (not Chrome or other browsers)
- Check that you're not in Private Browsing mode
- Clear Safari cache and try again

**Data not persisting:**
- Don't clear Safari data/cache
- Make sure you're not in Low Power Mode when first loading
- Export your data regularly as backup (use the export feature)

## Pre-Session Check-In Flow

The app includes a comprehensive pre-session check-in to optimize your workout recommendations:

### 1. Soreness Assessment
Rate your current soreness for each muscle group on a 0-4 scale:
- **0**: No soreness
- **1**: Mild soreness
- **2**: Moderate soreness
- **3**: High soreness
- **4**: Very high soreness

### 2. Recent Activities (Last 72 Hours)
Log any non-lifting activities that may affect your readiness:
- **Activity types**: Basketball, StairMaster, running, cycling, swimming, walking, sports, other
- **Duration**: Minutes spent
- **Effort level**: Light, moderate, or hard

### 3. Readiness Calculation
The app combines:
- Workout volume from last 72 hours (with time decay buckets)
- Your soreness ratings
- Recent activity load

...to generate readiness scores (0-100) for each muscle group and provide smart recommendations.

## Offline Storage & Backup

### IndexedDB Storage
All data is stored locally in IndexedDB:
- **User profile** (name, age, weight, goals, experience)
- **Workout sessions** (exercises, sets, reps, weights, RIR)
- **Soreness logs** (muscle group ratings by date)
- **Activity logs** (basketball, StairMaster, etc.)
- **Settings** (timer config, unavailable machines)

### Export & Import
**Export your data:**
1. Click "Export Data" to download a complete JSON backup
2. File includes all workouts, soreness, activities, and settings
3. Filename format: `fitness-backup-YYYY-MM-DD.json`

**Import your data:**
1. Click "Import Data" and select your JSON backup file
2. All existing data will be replaced
3. Confirm before importing to avoid data loss

**Recommendation**: Export your data weekly as a backup!

### Migration from LocalStorage
If you were using the older version with localStorage, your data will be automatically migrated to IndexedDB on first load. The migration preserves:
- User profile
- All workout history

## How to Use

### 1. Set Up Your Profile

Navigate to the **Profile** tab and fill in your information:
- Name
- Age
- Weight (lbs)
- Height (inches)
- Experience level (Beginner/Intermediate/Advanced)
- Fitness goals (strength, muscle gain, fat loss, endurance, etc.)
- Preferred workout days per week

### 2. Upload Your Workout Data

Navigate to the **Upload Data** tab and upload your lifting data:

#### CSV Format

Download the template and fill it with your data:

```csv
date,exercise,sets,reps,weight
2026-01-01,Bench Press,3,8,135
2026-01-01,Squat,4,10,185
2026-01-03,Deadlift,3,5,225
```

#### JSON Format

Download the example and follow this structure:

```json
[
  {
    "id": "workout-1",
    "date": "2026-01-01",
    "exercises": [
      {
        "name": "Bench Press",
        "sets": 3,
        "reps": 8,
        "weight": 135,
        "date": "2026-01-01"
      }
    ],
    "duration": 60,
    "notes": "Great workout!"
  }
]
```

### 3. View Your History

Navigate to the **History** tab to:
- See all your past workouts sorted by date
- Expand sessions to view detailed exercise information
- View total volume, workout count, and exercise statistics
- Export your data to CSV

### 4. Get Workout Recommendations

Click **Get Workout Recommendation** or navigate to the **Next Workout** tab to:
- Receive personalized exercise suggestions
- See recommended sets, reps, and weights
- View workout duration estimates
- Understand the reasoning behind recommendations
- Save recommended workouts to your history

### 5. Track Your Progress

Navigate to the **Progress** tab to:
- Visualize your strength progression over time
- Compare current performance to your best
- Track total volume improvements
- Filter by specific exercises

## Recommendation Algorithm

The app uses an advanced recommendation engine built for machines and cables only:

### Input Factors
1. **Readiness Scores** (0-100 per muscle group):
   - Recent workout volume with time decay (0-24h, 24-48h, 48-72h)
   - Soreness levels (0-4 scale)
   - Non-lifting activity load (basketball, StairMaster, etc.)

2. **Workout History**:
   - Last 7 days of training
   - Exercise progression trends
   - Plateau detection (3+ sessions without progress)

3. **User Profile**:
   - Experience level (beginner, intermediate, advanced)
   - Goals (strength, hypertrophy, endurance)
   - Unavailable machines

### Selection Logic
1. **Target Muscle Groups**:
   - Prioritize muscles with readiness score ≥ 70 ("ready")
   - Avoid muscles with score < 40 ("needs rest")
   - Group by push/pull/legs for balanced programming

2. **Exercise Selection**:
   - **Machines and cables only** (no free weights)
   - Stable progression: Use same exercise until plateau triggered
   - Plateau swap: Change exercise after 3 sessions without progress
   - Filter out unavailable machines
   - Find substitutes with same movement pattern

3. **Sets & Reps**:
   - Sets based on experience (beginner: 3, intermediate: 4, advanced: 5)
   - Reduce sets if muscle in "caution" zone (40-70 readiness)
   - Reps based on goals (strength: 5, hypertrophy: 10, endurance: 15)

4. **Weight Progression**:
   - Progressive overload based on RIR (reps in reserve):
     - RIR 0-1: Increase weight 2.5%
     - RIR 2-3: Maintain weight
     - RIR 4+: Decrease weight 5%
   - Default starting weights by experience level

5. **Intensity Adjustment**:
   - Average readiness ≥ 70: Intense
   - Average readiness 50-70: Moderate
   - Average readiness < 50: Light (recovery session)

### Output
- 5-7 exercises (main + accessories)
- Sets, reps, weight, RIR for each exercise
- Estimated duration (3 min/set + 10 min warmup/cooldown)
- Reasoning explanation
- Readiness context
- Substitution suggestions

## Technology Stack

- **React 19** - UI framework with latest features
- **TypeScript 5.9** - Type safety and developer experience
- **Vite 7** - Lightning-fast build tool and dev server
- **Tailwind CSS 4** - Utility-first styling
- **IndexedDB** - Robust client-side storage
- **Vitest 2** - Unit testing framework
- **PWA (vite-plugin-pwa)** - Progressive Web App capabilities

## Testing

Comprehensive test suite with Vitest:

```bash
# Run tests
npm test

# Run tests with UI
npm test:ui
```

**Test Coverage:**
- Exercise library (machines-only filtering, substitutions)
- Readiness model (time decay, soreness, activity load)
- Insights engine (KPI calculations, plateau detection, imbalances)
- 60+ test cases across 3 test suites

## Data Privacy & Storage

All data is stored **locally** in your browser using IndexedDB:
- ✅ Your data **never leaves your device**
- ✅ No backend servers or cloud storage
- ✅ No internet required after initial load
- ✅ Works completely offline
- ⚠️ Export backups regularly to prevent data loss
- ⚠️ Clearing browser data will delete all workouts and settings

## Building for Production

```bash
npm run build
```

The production build will be in the `dist` folder.

## Architecture

The app is built with a modular architecture:

```
src/
├── components/          # React UI components
│   ├── RestTimer.tsx
│   ├── SorenessCheckIn.tsx
│   ├── InsightsScreen.tsx
│   └── ...
├── data/               # Exercise library and static data
│   ├── exerciseLibrary.ts
│   └── __tests__/
├── utils/              # Business logic and engines
│   ├── db.ts                      # IndexedDB wrapper
│   ├── recommendationEngine.ts    # Workout recommendations
│   ├── readinessModel.ts          # Readiness calculations
│   ├── insightsEngine.ts          # KPI and insights
│   ├── substitutionEngine.ts      # Exercise substitutions
│   └── __tests__/
├── types.ts            # TypeScript definitions
└── App.tsx             # Main application
```

## Future Enhancements

Potential features for future versions:
- Backend integration for cloud sync (optional)
- Exercise form videos and instructions
- Workout templates for different split styles
- Custom exercise library additions
- Integration with fitness trackers (Apple Health, Google Fit)
- Nutrition tracking and meal planning
- Social features to share workouts (opt-in)
- Deload week automation

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the MIT License.

## Support

If you encounter any issues or have suggestions, please open an issue on GitHub.
