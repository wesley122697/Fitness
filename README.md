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
