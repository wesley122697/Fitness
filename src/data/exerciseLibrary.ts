import type { ExerciseDefinition } from '../types';

// Re-export ExerciseDefinition for convenience
export type { ExerciseDefinition } from '../types';

/**
 * Comprehensive exercise library - MACHINES AND CABLES ONLY
 * No free weights (barbells, dumbbells) allowed per requirements
 */

export const EXERCISE_LIBRARY: ExerciseDefinition[] = [
  // CHEST - Machine exercises
  {
    id: 'chest-press-machine',
    name: 'Chest Press Machine',
    equipment: 'machine',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'shoulders'],
    movementPattern: 'push',
    difficulty: 'beginner',
    instructions: 'Sit with back flat against pad, push handles forward until arms are extended.',
  },
  {
    id: 'incline-chest-press-machine',
    name: 'Incline Chest Press Machine',
    equipment: 'machine',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'shoulders'],
    movementPattern: 'push',
    difficulty: 'beginner',
    instructions: 'Target upper chest with angled press motion.',
  },
  {
    id: 'decline-chest-press-machine',
    name: 'Decline Chest Press Machine',
    equipment: 'machine',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps'],
    movementPattern: 'push',
    difficulty: 'beginner',
    instructions: 'Target lower chest with downward angle.',
  },
  {
    id: 'pec-deck-fly',
    name: 'Pec Deck Fly Machine',
    equipment: 'machine',
    primaryMuscles: ['chest'],
    secondaryMuscles: [],
    movementPattern: 'push',
    difficulty: 'beginner',
    instructions: 'Bring arms together in front of chest, focus on squeezing pecs.',
  },

  // CHEST - Cable exercises
  {
    id: 'cable-chest-fly',
    name: 'Cable Chest Fly',
    equipment: 'cable',
    primaryMuscles: ['chest'],
    secondaryMuscles: [],
    movementPattern: 'push',
    difficulty: 'intermediate',
    instructions: 'Stand between cables, bring handles together in front of chest.',
  },
  {
    id: 'cable-chest-press',
    name: 'Cable Chest Press',
    equipment: 'cable',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'shoulders'],
    movementPattern: 'push',
    difficulty: 'intermediate',
    instructions: 'Press cables forward from chest height.',
  },
  {
    id: 'cable-crossover',
    name: 'Cable Crossover',
    equipment: 'cable',
    primaryMuscles: ['chest'],
    secondaryMuscles: [],
    movementPattern: 'push',
    difficulty: 'intermediate',
    instructions: 'High to low cable fly variation.',
  },

  // BACK - Machine exercises
  {
    id: 'lat-pulldown-machine',
    name: 'Lat Pulldown Machine',
    equipment: 'machine',
    primaryMuscles: ['back'],
    secondaryMuscles: ['biceps'],
    movementPattern: 'pull',
    difficulty: 'beginner',
    instructions: 'Pull bar down to chest, squeeze shoulder blades together.',
  },
  {
    id: 'seated-row-machine',
    name: 'Seated Row Machine',
    equipment: 'machine',
    primaryMuscles: ['back'],
    secondaryMuscles: ['biceps', 'shoulders'],
    movementPattern: 'pull',
    difficulty: 'beginner',
    instructions: 'Pull handles to torso, maintain neutral spine.',
  },
  {
    id: 'chest-supported-row',
    name: 'Chest Supported Row Machine',
    equipment: 'machine',
    primaryMuscles: ['back'],
    secondaryMuscles: ['biceps'],
    movementPattern: 'pull',
    difficulty: 'beginner',
    instructions: 'Lie chest on pad, row handles to sides of torso.',
  },
  {
    id: 'assisted-pullup-machine',
    name: 'Assisted Pull-up Machine',
    equipment: 'machine',
    primaryMuscles: ['back'],
    secondaryMuscles: ['biceps'],
    movementPattern: 'pull',
    difficulty: 'intermediate',
    instructions: 'Kneel on platform, pull yourself up until chin over bar.',
  },
  {
    id: 'reverse-fly-machine',
    name: 'Reverse Fly Machine',
    equipment: 'machine',
    primaryMuscles: ['back'],
    secondaryMuscles: ['shoulders'],
    movementPattern: 'pull',
    difficulty: 'beginner',
    instructions: 'Facing machine, pull handles back to work rear delts and upper back.',
  },

  // BACK - Cable exercises
  {
    id: 'cable-lat-pulldown',
    name: 'Cable Lat Pulldown',
    equipment: 'cable',
    primaryMuscles: ['back'],
    secondaryMuscles: ['biceps'],
    movementPattern: 'pull',
    difficulty: 'beginner',
    instructions: 'Pulldown with various grip attachments.',
  },
  {
    id: 'cable-seated-row',
    name: 'Cable Seated Row',
    equipment: 'cable',
    primaryMuscles: ['back'],
    secondaryMuscles: ['biceps'],
    movementPattern: 'pull',
    difficulty: 'beginner',
    instructions: 'Row cable to lower abs, squeeze back.',
  },
  {
    id: 'cable-straight-arm-pulldown',
    name: 'Cable Straight Arm Pulldown',
    equipment: 'cable',
    primaryMuscles: ['back'],
    secondaryMuscles: [],
    movementPattern: 'pull',
    difficulty: 'intermediate',
    instructions: 'Keep arms straight, pull cable down to hips.',
  },
  {
    id: 'cable-face-pull',
    name: 'Cable Face Pull',
    equipment: 'cable',
    primaryMuscles: ['back'],
    secondaryMuscles: ['shoulders'],
    movementPattern: 'pull',
    difficulty: 'intermediate',
    instructions: 'Pull rope attachment to face, externally rotate shoulders.',
  },

  // LEGS - Machine exercises
  {
    id: 'leg-press-machine',
    name: 'Leg Press Machine',
    equipment: 'machine',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['hamstrings'],
    movementPattern: 'legs',
    difficulty: 'beginner',
    instructions: 'Push platform away with feet, control descent.',
  },
  {
    id: 'leg-extension-machine',
    name: 'Leg Extension Machine',
    equipment: 'machine',
    primaryMuscles: ['quads'],
    secondaryMuscles: [],
    movementPattern: 'legs',
    difficulty: 'beginner',
    instructions: 'Extend legs until straight, isolates quadriceps.',
  },
  {
    id: 'leg-curl-machine',
    name: 'Leg Curl Machine',
    equipment: 'machine',
    primaryMuscles: ['hamstrings'],
    secondaryMuscles: [],
    movementPattern: 'legs',
    difficulty: 'beginner',
    instructions: 'Curl legs toward glutes, isolates hamstrings.',
  },
  {
    id: 'seated-leg-curl',
    name: 'Seated Leg Curl Machine',
    equipment: 'machine',
    primaryMuscles: ['hamstrings'],
    secondaryMuscles: [],
    movementPattern: 'legs',
    difficulty: 'beginner',
    instructions: 'Seated variation of leg curl.',
  },
  {
    id: 'hack-squat-machine',
    name: 'Hack Squat Machine',
    equipment: 'machine',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['hamstrings'],
    movementPattern: 'legs',
    difficulty: 'intermediate',
    instructions: 'Squat with back against pad, push through heels.',
  },
  {
    id: 'smith-machine-squat',
    name: 'Smith Machine Squat',
    equipment: 'machine',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['hamstrings'],
    movementPattern: 'legs',
    difficulty: 'intermediate',
    instructions: 'Squat on guided rails for stability.',
  },
  {
    id: 'hip-abduction-machine',
    name: 'Hip Abduction Machine',
    equipment: 'machine',
    primaryMuscles: ['glutes'],
    secondaryMuscles: [],
    movementPattern: 'legs',
    difficulty: 'beginner',
    instructions: 'Push legs outward against resistance.',
  },
  {
    id: 'hip-adduction-machine',
    name: 'Hip Adduction Machine',
    equipment: 'machine',
    primaryMuscles: ['adductors'],
    secondaryMuscles: [],
    movementPattern: 'legs',
    difficulty: 'beginner',
    instructions: 'Bring legs together against resistance.',
  },
  {
    id: 'glute-kickback-machine',
    name: 'Glute Kickback Machine',
    equipment: 'machine',
    primaryMuscles: ['glutes'],
    secondaryMuscles: ['hamstrings'],
    movementPattern: 'legs',
    difficulty: 'beginner',
    instructions: 'Push leg back against pad to work glutes.',
  },
  {
    id: 'seated-calf-raise-machine',
    name: 'Seated Calf Raise Machine',
    equipment: 'machine',
    primaryMuscles: ['calves'],
    secondaryMuscles: [],
    movementPattern: 'legs',
    difficulty: 'beginner',
    instructions: 'Raise heels while seated with weight on knees.',
  },
  {
    id: 'standing-calf-raise-machine',
    name: 'Standing Calf Raise Machine',
    equipment: 'machine',
    primaryMuscles: ['calves'],
    secondaryMuscles: [],
    movementPattern: 'legs',
    difficulty: 'beginner',
    instructions: 'Raise heels while standing with weight on shoulders.',
  },

  // LEGS - Cable exercises
  {
    id: 'cable-pull-through',
    name: 'Cable Pull Through',
    equipment: 'cable',
    primaryMuscles: ['glutes', 'hamstrings'],
    secondaryMuscles: [],
    movementPattern: 'legs',
    difficulty: 'intermediate',
    instructions: 'Hip hinge movement with cable between legs.',
  },
  {
    id: 'cable-leg-kickback',
    name: 'Cable Leg Kickback',
    equipment: 'cable',
    primaryMuscles: ['glutes'],
    secondaryMuscles: ['hamstrings'],
    movementPattern: 'legs',
    difficulty: 'beginner',
    instructions: 'Kick leg back with ankle strap attachment.',
  },

  // SHOULDERS - Machine exercises
  {
    id: 'shoulder-press-machine',
    name: 'Shoulder Press Machine',
    equipment: 'machine',
    primaryMuscles: ['shoulders'],
    secondaryMuscles: ['triceps'],
    movementPattern: 'push',
    difficulty: 'beginner',
    instructions: 'Press handles overhead from shoulder height.',
  },
  {
    id: 'lateral-raise-machine',
    name: 'Lateral Raise Machine',
    equipment: 'machine',
    primaryMuscles: ['shoulders'],
    secondaryMuscles: [],
    movementPattern: 'push',
    difficulty: 'beginner',
    instructions: 'Raise arms to sides using machine pads.',
  },

  // SHOULDERS - Cable exercises
  {
    id: 'cable-lateral-raise',
    name: 'Cable Lateral Raise',
    equipment: 'cable',
    primaryMuscles: ['shoulders'],
    secondaryMuscles: [],
    movementPattern: 'push',
    difficulty: 'intermediate',
    instructions: 'Raise cable handle to side with single handle.',
  },
  {
    id: 'cable-front-raise',
    name: 'Cable Front Raise',
    equipment: 'cable',
    primaryMuscles: ['shoulders'],
    secondaryMuscles: [],
    movementPattern: 'push',
    difficulty: 'intermediate',
    instructions: 'Raise cable handle to front to shoulder height.',
  },
  {
    id: 'cable-rear-delt-fly',
    name: 'Cable Rear Delt Fly',
    equipment: 'cable',
    primaryMuscles: ['shoulders'],
    secondaryMuscles: ['back'],
    movementPattern: 'pull',
    difficulty: 'intermediate',
    instructions: 'Pull cables across body to work rear delts.',
  },

  // ARMS - Machine exercises
  {
    id: 'tricep-extension-machine',
    name: 'Tricep Extension Machine',
    equipment: 'machine',
    primaryMuscles: ['triceps'],
    secondaryMuscles: [],
    movementPattern: 'push',
    difficulty: 'beginner',
    instructions: 'Extend arms against resistance to work triceps.',
  },
  {
    id: 'bicep-curl-machine',
    name: 'Bicep Curl Machine',
    equipment: 'machine',
    primaryMuscles: ['biceps'],
    secondaryMuscles: [],
    movementPattern: 'pull',
    difficulty: 'beginner',
    instructions: 'Curl handles to shoulders using machine.',
  },
  {
    id: 'preacher-curl-machine',
    name: 'Preacher Curl Machine',
    equipment: 'machine',
    primaryMuscles: ['biceps'],
    secondaryMuscles: [],
    movementPattern: 'pull',
    difficulty: 'beginner',
    instructions: 'Curl with arms supported on angled pad.',
  },

  // ARMS - Cable exercises
  {
    id: 'cable-tricep-pushdown',
    name: 'Cable Tricep Pushdown',
    equipment: 'cable',
    primaryMuscles: ['triceps'],
    secondaryMuscles: [],
    movementPattern: 'push',
    difficulty: 'beginner',
    instructions: 'Push cable attachment down until arms straight.',
  },
  {
    id: 'cable-overhead-tricep-extension',
    name: 'Cable Overhead Tricep Extension',
    equipment: 'cable',
    primaryMuscles: ['triceps'],
    secondaryMuscles: [],
    movementPattern: 'push',
    difficulty: 'intermediate',
    instructions: 'Extend arms overhead with rope attachment.',
  },
  {
    id: 'cable-bicep-curl',
    name: 'Cable Bicep Curl',
    equipment: 'cable',
    primaryMuscles: ['biceps'],
    secondaryMuscles: [],
    movementPattern: 'pull',
    difficulty: 'beginner',
    instructions: 'Curl cable handle to shoulders.',
  },
  {
    id: 'cable-hammer-curl',
    name: 'Cable Hammer Curl',
    equipment: 'cable',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['forearms'],
    movementPattern: 'pull',
    difficulty: 'beginner',
    instructions: 'Curl with rope attachment using neutral grip.',
  },

  // CORE - Machine exercises
  {
    id: 'ab-crunch-machine',
    name: 'Ab Crunch Machine',
    equipment: 'machine',
    primaryMuscles: ['abs'],
    secondaryMuscles: [],
    movementPattern: 'core',
    difficulty: 'beginner',
    instructions: 'Crunch forward against resistance.',
  },
  {
    id: 'torso-rotation-machine',
    name: 'Torso Rotation Machine',
    equipment: 'machine',
    primaryMuscles: ['abs', 'obliques'],
    secondaryMuscles: [],
    movementPattern: 'core',
    difficulty: 'beginner',
    instructions: 'Rotate torso against resistance.',
  },
  {
    id: 'back-extension-machine',
    name: 'Back Extension Machine',
    equipment: 'machine',
    primaryMuscles: ['lower back'],
    secondaryMuscles: ['glutes'],
    movementPattern: 'core',
    difficulty: 'beginner',
    instructions: 'Extend spine against pad.',
  },

  // CORE - Cable exercises
  {
    id: 'cable-crunch',
    name: 'Cable Crunch',
    equipment: 'cable',
    primaryMuscles: ['abs'],
    secondaryMuscles: [],
    movementPattern: 'core',
    difficulty: 'beginner',
    instructions: 'Kneel and crunch down with rope attachment.',
  },
  {
    id: 'cable-wood-chop',
    name: 'Cable Wood Chop',
    equipment: 'cable',
    primaryMuscles: ['abs', 'obliques'],
    secondaryMuscles: [],
    movementPattern: 'core',
    difficulty: 'intermediate',
    instructions: 'Diagonal chopping motion across body.',
  },
  {
    id: 'cable-pallof-press',
    name: 'Cable Pallof Press',
    equipment: 'cable',
    primaryMuscles: ['abs', 'obliques'],
    secondaryMuscles: [],
    movementPattern: 'core',
    difficulty: 'intermediate',
    instructions: 'Anti-rotation exercise, press cable straight out.',
  },
];

/**
 * Get all exercises that use only machines and cables
 */
export function getMachinesOnlyExercises(): ExerciseDefinition[] {
  return EXERCISE_LIBRARY.filter(
    (ex) => ex.equipment === 'machine' || ex.equipment === 'cable'
  );
}

/**
 * Get exercises by muscle group (machines and cables only)
 */
export function getExercisesByMuscle(muscleGroup: string): ExerciseDefinition[] {
  return getMachinesOnlyExercises().filter(
    (ex) =>
      ex.primaryMuscles.includes(muscleGroup) ||
      ex.secondaryMuscles.includes(muscleGroup)
  );
}

/**
 * Get exercises by movement pattern (machines and cables only)
 */
export function getExercisesByPattern(pattern: string): ExerciseDefinition[] {
  return getMachinesOnlyExercises().filter((ex) => ex.movementPattern === pattern);
}

/**
 * Get exercise by ID or name
 */
export function getExercise(idOrName: string): ExerciseDefinition | undefined {
  const normalized = idOrName.toLowerCase();
  return EXERCISE_LIBRARY.find(
    (ex) => ex.id === normalized || ex.name.toLowerCase() === normalized
  );
}

/**
 * Find substitute exercises with same movement pattern and similar muscles
 */
export function findSubstitutes(
  exerciseId: string,
  unavailableIds: string[] = []
): ExerciseDefinition[] {
  const exercise = getExercise(exerciseId);
  if (!exercise) return [];

  // Filter for same pattern, similar muscles, machines/cables only, and not unavailable
  return getMachinesOnlyExercises().filter((ex) => {
    if (ex.id === exercise.id) return false;
    if (unavailableIds.includes(ex.id)) return false;

    // Must match movement pattern
    if (ex.movementPattern !== exercise.movementPattern) return false;

    // Must share at least one primary muscle
    const sharedPrimary = ex.primaryMuscles.some((m) =>
      exercise.primaryMuscles.includes(m)
    );

    return sharedPrimary;
  });
}

/**
 * All muscle groups available in the library
 */
export const MUSCLE_GROUPS = [
  'chest',
  'back',
  'quads',
  'hamstrings',
  'glutes',
  'calves',
  'shoulders',
  'triceps',
  'biceps',
  'forearms',
  'abs',
  'obliques',
  'lower back',
  'adductors',
] as const;

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];
