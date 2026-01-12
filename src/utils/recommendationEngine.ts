import type { UserProfile, WorkoutSession, WorkoutRecommendation, Exercise } from '../types';

export class RecommendationEngine {
  private userProfile: UserProfile;
  private workoutHistory: WorkoutSession[];

  constructor(userProfile: UserProfile, workoutHistory: WorkoutSession[]) {
    this.userProfile = userProfile;
    this.workoutHistory = workoutHistory;
  }

  generateRecommendation(): WorkoutRecommendation {
    const recentWorkouts = this.getRecentWorkouts(7); // Last 7 days
    const muscleGroupRecovery = this.analyzeMuscleGroupRecovery(recentWorkouts);

    const suggestedExercises = this.selectExercises(muscleGroupRecovery);
    const reasoning = this.generateReasoning(muscleGroupRecovery);
    const intensity = this.determineIntensity(recentWorkouts);

    return {
      suggestedExercises,
      reasoning,
      estimatedDuration: this.estimateDuration(suggestedExercises),
      intensity,
      focusAreas: this.determineFocusAreas(muscleGroupRecovery),
    };
  }

  private getRecentWorkouts(days: number): WorkoutSession[] {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    return this.workoutHistory.filter(workout => {
      const workoutDate = new Date(workout.date);
      return workoutDate >= cutoffDate;
    });
  }

  private analyzeMuscleGroupRecovery(workouts: WorkoutSession[]): Map<string, number> {
    const muscleGroups = new Map<string, number>();
    const exerciseToMuscleGroup: { [key: string]: string } = {
      'bench press': 'chest',
      'squat': 'legs',
      'deadlift': 'back',
      'overhead press': 'shoulders',
      'barbell row': 'back',
      'pull-up': 'back',
      'bicep curl': 'arms',
      'tricep extension': 'arms',
      'leg press': 'legs',
      'lat pulldown': 'back',
      'dumbbell press': 'chest',
      'leg curl': 'legs',
      'leg extension': 'legs',
      'shoulder press': 'shoulders',
      'lateral raise': 'shoulders',
    };

    workouts.forEach(workout => {
      workout.exercises.forEach(exercise => {
        const muscleGroup = exerciseToMuscleGroup[exercise.name.toLowerCase()] || 'other';
        const daysSince = this.getDaysSince(workout.date);
        muscleGroups.set(muscleGroup, Math.max(muscleGroups.get(muscleGroup) || 0, daysSince));
      });
    });

    return muscleGroups;
  }

  private getDaysSince(dateString: string): number {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  private selectExercises(
    muscleRecovery: Map<string, number>
  ): Exercise[] {
    const exercises: Exercise[] = [];
    const muscleGroupExercises: { [key: string]: string[] } = {
      chest: ['Bench Press', 'Dumbbell Press', 'Incline Press'],
      back: ['Deadlift', 'Barbell Row', 'Pull-up', 'Lat Pulldown'],
      legs: ['Squat', 'Leg Press', 'Leg Curl', 'Leg Extension'],
      shoulders: ['Overhead Press', 'Shoulder Press', 'Lateral Raise'],
      arms: ['Bicep Curl', 'Tricep Extension'],
    };

    // Find muscle groups ready for training (>48 hours recovery)
    const readyMuscleGroups = Array.from(muscleRecovery.entries())
      .filter(([_, days]) => days >= 2)
      .map(([group]) => group)
      .filter(group => group !== 'other');

    // If no muscle groups are ready, recommend active recovery
    if (readyMuscleGroups.length === 0) {
      readyMuscleGroups.push('chest', 'arms');
    }

    // Select exercises for ready muscle groups
    readyMuscleGroups.slice(0, 3).forEach(muscleGroup => {
      const availableExercises = muscleGroupExercises[muscleGroup] || [];
      const selectedExercise = availableExercises[0];

      if (selectedExercise) {
        const baseWeight = this.getLastWeightForExercise(selectedExercise);
        exercises.push({
          name: selectedExercise,
          sets: this.getSetsForExperience(),
          reps: this.getRepsForGoals(),
          weight: baseWeight,
          date: new Date().toISOString(),
        });
      }
    });

    // Add complementary exercises
    if (exercises.length < 5) {
      const complementary = this.getComplementaryExercises(exercises);
      exercises.push(...complementary);
    }

    return exercises;
  }

  private getLastWeightForExercise(exerciseName: string): number {
    for (let i = this.workoutHistory.length - 1; i >= 0; i--) {
      const workout = this.workoutHistory[i];
      const exercise = workout.exercises.find(
        e => e.name.toLowerCase() === exerciseName.toLowerCase()
      );
      if (exercise) {
        return exercise.weight * 1.025; // Progressive overload: 2.5% increase
      }
    }

    // Default starting weights based on experience
    const defaultWeights = {
      beginner: 45,
      intermediate: 95,
      advanced: 135,
    };
    return defaultWeights[this.userProfile.experience] || 45;
  }

  private getSetsForExperience(): number {
    const setsMap = {
      beginner: 3,
      intermediate: 4,
      advanced: 5,
    };
    return setsMap[this.userProfile.experience] || 3;
  }

  private getRepsForGoals(): number {
    const goals = this.userProfile.goals;
    if (goals.includes('strength')) return 5;
    if (goals.includes('hypertrophy') || goals.includes('muscle gain')) return 10;
    if (goals.includes('endurance')) return 15;
    return 8; // Default
  }

  private getComplementaryExercises(currentExercises: Exercise[]): Exercise[] {
    const complementary: Exercise[] = [];
    const accessoryExercises = [
      'Bicep Curl',
      'Tricep Extension',
      'Lateral Raise',
      'Leg Curl',
    ];

    accessoryExercises.slice(0, 5 - currentExercises.length).forEach(name => {
      complementary.push({
        name,
        sets: 3,
        reps: 12,
        weight: this.getLastWeightForExercise(name) * 0.7, // Lighter weight for accessories
        date: new Date().toISOString(),
      });
    });

    return complementary;
  }

  private generateReasoning(
    muscleRecovery: Map<string, number>
  ): string {
    const reasons: string[] = [];

    const recoveredMuscles = Array.from(muscleRecovery.entries())
      .filter(([_, days]) => days >= 2)
      .map(([group]) => group);

    if (recoveredMuscles.length > 0) {
      reasons.push(
        `Your ${recoveredMuscles.join(', ')} muscle groups have had adequate recovery time (48+ hours).`
      );
    }

    if (this.workoutHistory.length > 0) {
      const lastWorkout = this.workoutHistory[this.workoutHistory.length - 1];
      const daysSinceLast = this.getDaysSince(lastWorkout.date);
      reasons.push(`It's been ${daysSinceLast} days since your last workout.`);
    }

    reasons.push(
      `This workout is designed for your ${this.userProfile.experience} level and focuses on ${this.userProfile.goals.join(', ')}.`
    );

    return reasons.join(' ');
  }

  private determineIntensity(recentWorkouts: WorkoutSession[]): 'light' | 'moderate' | 'intense' {
    if (recentWorkouts.length === 0) return 'moderate';

    const workoutCount = recentWorkouts.length;
    if (workoutCount >= 5) return 'light'; // Active recovery
    if (workoutCount >= 3) return 'moderate';
    return 'intense';
  }

  private estimateDuration(exercises: Exercise[]): number {
    // Estimate 3 minutes per set + 5 minutes warmup + 5 minutes cooldown
    const totalSets = exercises.reduce((sum, ex) => sum + ex.sets, 0);
    return totalSets * 3 + 10;
  }

  private determineFocusAreas(muscleRecovery: Map<string, number>): string[] {
    return Array.from(muscleRecovery.entries())
      .filter(([_, days]) => days >= 2)
      .map(([group]) => group)
      .slice(0, 3);
  }
}
