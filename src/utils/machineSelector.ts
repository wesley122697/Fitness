import type {
  Machine,
  MuscleGroup,
  WorkoutSession,
  MuscleRecovery,
  UserProfile,
  PlannedSession,
  PlannedExercise
} from '../types';

// Recovery time in hours before a muscle group is ready
const RECOVERY_HOURS = 48;

// Get recovery status for all muscle groups based on workout history
export function getMuscleGroupRecovery(history: WorkoutSession[]): Map<MuscleGroup, MuscleRecovery> {
  const recoveryMap = new Map<MuscleGroup, MuscleRecovery>();
  const now = new Date();

  const muscleGroups: MuscleGroup[] = [
    'Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps',
    'Legs', 'Core', 'Glutes', 'Calves', 'Forearms', 'Full Body'
  ];

  // Initialize all muscle groups
  for (const mg of muscleGroups) {
    recoveryMap.set(mg, {
      muscleGroup: mg,
      lastWorked: null,
      hoursSince: Infinity,
      status: 'READY'
    });
  }

  // Find last workout date for each muscle group
  for (const session of history) {
    const sessionDate = new Date(session.date);

    for (const exercise of session.exercises) {
      const muscleGroup = exercise.muscleGroup || 'Full Body';
      const current = recoveryMap.get(muscleGroup)!;

      if (!current.lastWorked || sessionDate > current.lastWorked) {
        current.lastWorked = sessionDate;
      }
    }
  }

  // Calculate hours since last workout and status
  for (const [, recovery] of recoveryMap) {
    if (recovery.lastWorked) {
      recovery.hoursSince = (now.getTime() - recovery.lastWorked.getTime()) / (1000 * 60 * 60);

      if (recovery.hoursSince >= RECOVERY_HOURS) {
        recovery.status = 'READY';
      } else if (recovery.hoursSince >= RECOVERY_HOURS * 0.75) {
        recovery.status = 'ALMOST_READY';
      } else {
        recovery.status = 'RECOVERING';
      }
    }
  }

  return recoveryMap;
}

// Select target muscle groups for next session
export function selectTargetMuscleGroups(
  recovery: Map<MuscleGroup, MuscleRecovery>,
  userGoals: string[] = [],
  userExperience: UserProfile['experience'] = 'intermediate'
): MuscleGroup[] {
  // Get muscle groups sorted by readiness and least recently trained
  const readyGroups = Array.from(recovery.values())
    .filter(r => r.status === 'READY' || r.status === 'ALMOST_READY')
    .sort((a, b) => {
      // Priority 1: Ready > Almost Ready
      if (a.status === 'READY' && b.status !== 'READY') return -1;
      if (b.status === 'READY' && a.status !== 'READY') return 1;
      // Priority 2: Longest time since last workout
      return b.hoursSince - a.hoursSince;
    })
    .map(r => r.muscleGroup);

  // Filter based on user goals
  const priorityGroups: MuscleGroup[] = [];

  if (userGoals.includes('strength') || userGoals.includes('Strength')) {
    priorityGroups.push('Chest', 'Back', 'Legs', 'Shoulders');
  }
  if (userGoals.includes('hypertrophy') || userGoals.includes('Hypertrophy') || userGoals.includes('muscle')) {
    priorityGroups.push('Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Legs');
  }
  if (userGoals.includes('endurance') || userGoals.includes('Endurance')) {
    priorityGroups.push('Legs', 'Core', 'Back');
  }
  if (userGoals.includes('weight loss') || userGoals.includes('Weight Loss')) {
    priorityGroups.push('Legs', 'Back', 'Core', 'Chest');
  }

  // Reorder ready groups based on priority
  let targetGroups: MuscleGroup[];
  if (priorityGroups.length > 0) {
    const prioritized = readyGroups.filter(g => priorityGroups.includes(g));
    const nonPrioritized = readyGroups.filter(g => !priorityGroups.includes(g));
    targetGroups = [...prioritized, ...nonPrioritized];
  } else {
    targetGroups = readyGroups;
  }

  // Return 1-2 muscle groups based on experience
  const groupCount = userExperience === 'beginner' ? 1 : 2;
  return targetGroups.slice(0, groupCount);
}

// Get the next machine to use
export function getNextMachine(
  targetMuscleGroups: MuscleGroup[],
  machines: Machine[],
  recentHistory: WorkoutSession[]
): Machine | null {
  if (machines.length === 0) {
    return null;
  }

  // Get recently used machines (last 3 sessions)
  const recentMachines = new Set<string>();
  const recentSessions = recentHistory.slice(0, 3);
  for (const session of recentSessions) {
    for (const exercise of session.exercises) {
      if (exercise.machine) {
        recentMachines.add(exercise.machine);
      }
    }
  }

  // Filter machines for target muscle groups
  let candidates = machines.filter(m =>
    targetMuscleGroups.includes(m.muscleGroup) &&
    m.available !== false
  );

  // If no candidates for target groups, expand to all available
  if (candidates.length === 0) {
    candidates = machines.filter(m => m.available !== false);
  }

  // Prefer machines not recently used
  const notRecentlyUsed = candidates.filter(m => !recentMachines.has(m.name));
  if (notRecentlyUsed.length > 0) {
    candidates = notRecentlyUsed;
  }

  // Count usage frequency in history
  const usageCount = new Map<string, number>();
  for (const session of recentHistory) {
    for (const exercise of session.exercises) {
      if (exercise.machine) {
        usageCount.set(exercise.machine, (usageCount.get(exercise.machine) || 0) + 1);
      }
    }
  }

  // Sort by usage count (prefer underused machines)
  candidates.sort((a, b) => {
    const countA = usageCount.get(a.name) || 0;
    const countB = usageCount.get(b.name) || 0;
    if (countA !== countB) return countA - countB;
    // Alphabetical tie-breaker for determinism
    return a.name.localeCompare(b.name);
  });

  return candidates[0] || null;
}

// Calculate progressive weight based on history
export function calculateProgressiveWeight(
  machineName: string,
  exerciseName: string,
  history: WorkoutSession[],
  targetReps: number
): { weight: number; previousWeight: number | null; isNew: boolean } {
  // Find last performance of this exercise on this machine
  let lastPerformance: { weight: number; reps: number; sets: number } | null = null;

  for (const session of history) {
    for (const exercise of session.exercises) {
      if (exercise.machine === machineName && exercise.name === exerciseName) {
        lastPerformance = {
          weight: exercise.weight,
          reps: exercise.reps,
          sets: exercise.sets
        };
        break;
      }
    }
    if (lastPerformance) break;
  }

  if (!lastPerformance) {
    return { weight: 0, previousWeight: null, isNew: true };
  }

  // If completed target reps, increase weight by 2.5%
  let newWeight = lastPerformance.weight;
  if (lastPerformance.reps >= targetReps) {
    newWeight = Math.round(lastPerformance.weight * 1.025 * 2) / 2; // Round to nearest 2.5
  }

  return {
    weight: newWeight,
    previousWeight: lastPerformance.weight,
    isNew: false
  };
}

// Get sets/reps based on experience and goals
export function getSetsRepsForProfile(
  experience: UserProfile['experience'],
  goals: string[]
): { sets: number; reps: number } {
  let sets = 3;
  let reps = 10;

  // Adjust sets based on experience
  switch (experience) {
    case 'beginner':
      sets = 3;
      break;
    case 'intermediate':
      sets = 4;
      break;
    case 'advanced':
      sets = 5;
      break;
  }

  // Adjust reps based on goals
  if (goals.includes('strength') || goals.includes('Strength')) {
    reps = 5;
  } else if (goals.includes('hypertrophy') || goals.includes('Hypertrophy') || goals.includes('muscle')) {
    reps = 10;
  } else if (goals.includes('endurance') || goals.includes('Endurance')) {
    reps = 15;
  }

  return { sets, reps };
}

// Get complementary exercises for a machine/muscle group
export function getComplementaryExercises(
  primaryMachine: Machine,
  machines: Machine[],
  targetMuscleGroups: MuscleGroup[],
  excludeMachines: string[] = []
): Machine[] {
  return machines
    .filter(m =>
      m.name !== primaryMachine.name &&
      !excludeMachines.includes(m.name) &&
      (targetMuscleGroups.includes(m.muscleGroup) ||
       isComplementaryMuscle(primaryMachine.muscleGroup, m.muscleGroup)) &&
      m.available !== false
    )
    .slice(0, 4);
}

// Check if two muscle groups are complementary (commonly trained together)
function isComplementaryMuscle(primary: MuscleGroup, secondary: MuscleGroup): boolean {
  const complementaryPairs: Record<MuscleGroup, MuscleGroup[]> = {
    'Chest': ['Triceps', 'Shoulders'],
    'Back': ['Biceps', 'Core'],
    'Shoulders': ['Triceps', 'Chest'],
    'Biceps': ['Back', 'Forearms'],
    'Triceps': ['Chest', 'Shoulders'],
    'Legs': ['Glutes', 'Calves', 'Core'],
    'Core': ['Back', 'Legs'],
    'Glutes': ['Legs', 'Core'],
    'Calves': ['Legs'],
    'Forearms': ['Biceps'],
    'Full Body': []
  };

  return complementaryPairs[primary]?.includes(secondary) || false;
}

// Generate complete next session plan
export function generateNextSession(
  history: WorkoutSession[],
  machines: Machine[],
  userProfile: UserProfile | Partial<UserProfile>
): PlannedSession {
  const profile = {
    experience: userProfile.experience || 'intermediate',
    goals: userProfile.goals || ['hypertrophy']
  };

  // Step 1: Get muscle recovery status
  const recovery = getMuscleGroupRecovery(history);

  // Step 2: Select target muscle groups
  const targetMuscleGroups = selectTargetMuscleGroups(
    recovery,
    profile.goals,
    profile.experience as UserProfile['experience']
  );

  // Step 3: Select next machine
  const nextMachine = getNextMachine(targetMuscleGroups, machines, history);

  // Step 4: Get sets/reps based on profile
  const { sets, reps } = getSetsRepsForProfile(
    profile.experience as UserProfile['experience'],
    profile.goals
  );

  // Step 5: Generate exercise plan
  const exercises: PlannedExercise[] = [];
  const usedMachines: string[] = [];

  // Primary exercise on recommended machine
  if (nextMachine) {
    const primaryExercise = nextMachine.exercises?.[0] || `${nextMachine.name} Exercise`;
    const progressive = calculateProgressiveWeight(nextMachine.name, primaryExercise, history, reps);

    exercises.push({
      machine: nextMachine.name,
      exercise: primaryExercise,
      sets,
      reps,
      weight: progressive.weight,
      muscleGroup: nextMachine.muscleGroup,
      isNew: progressive.isNew,
      previousWeight: progressive.previousWeight || undefined
    });
    usedMachines.push(nextMachine.name);
  }

  // Add complementary exercises
  if (nextMachine) {
    const complementary = getComplementaryExercises(nextMachine, machines, targetMuscleGroups, usedMachines);

    for (const machine of complementary) {
      const exerciseName = machine.exercises?.[0] || `${machine.name} Exercise`;
      const progressive = calculateProgressiveWeight(machine.name, exerciseName, history, reps);

      exercises.push({
        machine: machine.name,
        exercise: exerciseName,
        sets: Math.max(sets - 1, 2),
        reps,
        weight: progressive.weight,
        muscleGroup: machine.muscleGroup,
        isNew: progressive.isNew,
        previousWeight: progressive.previousWeight || undefined
      });
      usedMachines.push(machine.name);

      if (exercises.length >= 6) break;
    }
  }

  // Calculate estimated duration (5 min per exercise average)
  const estimatedDuration = exercises.length * 5 + 10; // +10 for warm-up

  // Determine intensity based on total sets
  const totalSets = exercises.reduce((sum, e) => sum + e.sets, 0);
  let intensity: 'light' | 'moderate' | 'intense' = 'moderate';
  if (totalSets < 12) intensity = 'light';
  else if (totalSets > 20) intensity = 'intense';

  // Build reasoning
  const reasoning = buildReasoning(targetMuscleGroups, nextMachine, recovery, history);

  return {
    date: new Date().toISOString().split('T')[0],
    exercises,
    estimatedDuration,
    intensity,
    targetMuscleGroups,
    reasoning
  };
}

// Build human-readable reasoning for the recommendation
function buildReasoning(
  targetMuscleGroups: MuscleGroup[],
  nextMachine: Machine | null,
  recovery: Map<MuscleGroup, MuscleRecovery>,
  history: WorkoutSession[]
): string {
  const parts: string[] = [];

  // Target muscle groups reasoning
  const groupNames = targetMuscleGroups.join(' and ');
  parts.push(`Today's focus: ${groupNames}.`);

  // Recovery reasoning
  for (const mg of targetMuscleGroups) {
    const rec = recovery.get(mg);
    if (rec && rec.lastWorked) {
      const days = Math.floor(rec.hoursSince / 24);
      parts.push(`${mg} was last trained ${days} day${days !== 1 ? 's' : ''} ago and is fully recovered.`);
    } else {
      parts.push(`${mg} has no recent history - time to train it!`);
    }
  }

  // Machine reasoning
  if (nextMachine) {
    parts.push(`Starting with ${nextMachine.name} for ${nextMachine.muscleGroup}.`);
  }

  // Check for incomplete last session
  if (history.length > 0 && history[0].completed === false) {
    parts.push('Note: Your last session was incomplete. Consider finishing those exercises first.');
  }

  return parts.join(' ');
}

// Get machine rotation order based on history
export function getMachineRotation(history: WorkoutSession[]): string[] {
  const machineOrder: string[] = [];
  const seen = new Set<string>();

  for (const session of history) {
    for (const exercise of session.exercises) {
      if (exercise.machine && !seen.has(exercise.machine)) {
        machineOrder.push(exercise.machine);
        seen.add(exercise.machine);
      }
    }
  }

  return machineOrder;
}
