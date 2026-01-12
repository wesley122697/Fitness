# 💪 Fitness Workout Planner

An interactive web application that helps you track your lifting data and get personalized workout recommendations based on your profile and workout history.

## Features

- **User Profile Management**: Set up your personal information including age, weight, height, experience level, and fitness goals
- **Data Upload**: Upload your workout history via CSV or JSON files
- **Workout History**: View and analyze all your past workouts with detailed metrics
- **Smart Recommendations**: Get AI-powered workout recommendations based on:
  - Your fitness goals
  - Experience level
  - Recent workout history
  - Muscle group recovery times
  - Progressive overload principles
- **Progress Tracking**: Visualize your strength gains and volume progression over time
- **Data Export**: Export your workout data to CSV format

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

The app uses a smart recommendation engine that considers:

1. **Muscle Recovery**: Ensures muscle groups have at least 48 hours recovery time
2. **Progressive Overload**: Automatically suggests 2.5% weight increases
3. **Experience Level**: Adjusts sets and reps based on your experience
4. **Goals**: Tailors rep ranges to your specific goals:
   - Strength: 5 reps
   - Muscle Gain: 10 reps
   - Endurance: 15 reps
5. **Training Frequency**: Adjusts intensity based on recent workout volume
6. **Balance**: Suggests complementary exercises for a well-rounded workout

## Technology Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **LocalStorage** - Data persistence

## Data Storage

All data is stored locally in your browser using LocalStorage. This means:
- Your data never leaves your device
- No internet connection required after initial load
- Clearing browser data will reset the app
- Use the export feature to backup your data

## Building for Production

```bash
npm run build
```

The production build will be in the `dist` folder.

## Future Enhancements

Potential features for future versions:
- Backend integration for cloud storage
- Mobile app version
- Exercise form videos and instructions
- Workout templates for different goals
- Social features to share workouts
- Integration with fitness trackers
- Nutrition tracking
- Rest timer functionality

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the MIT License.

## Support

If you encounter any issues or have suggestions, please open an issue on GitHub.
