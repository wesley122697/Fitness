/**
 * Exercise Substitution Engine
 * Handles finding alternatives when machines are unavailable or cause pain
 */

import type { ExerciseDefinition } from '../types';
import { findSubstitutes, getExercise } from '../data/exerciseLibrary';

export interface SubstitutionReason {
  type: 'unavailable' | 'pain' | 'plateau' | 'preference';
  description: string;
}

export interface SubstitutionResult {
  original: ExerciseDefinition;
  substitutes: ExerciseDefinition[];
  reason: SubstitutionReason;
  explanation: string;
}

/**
 * Find substitutes for an exercise with explanation
 */
export function getSubstitutions(
  exerciseIdOrName: string,
  unavailableIds: string[] = [],
  reason: SubstitutionReason = { type: 'unavailable', description: 'Machine unavailable' }
): SubstitutionResult | null {
  const original = getExercise(exerciseIdOrName);
  if (!original) return null;

  const substitutes = findSubstitutes(original.id, unavailableIds);

  const explanation = generateSubstitutionExplanation(
    original,
    substitutes,
    reason
  );

  return {
    original,
    substitutes,
    reason,
    explanation,
  };
}

/**
 * Generate human-readable substitution explanation
 */
function generateSubstitutionExplanation(
  original: ExerciseDefinition,
  substitutes: ExerciseDefinition[],
  reason: SubstitutionReason
): string {
  if (substitutes.length === 0) {
    return `No suitable substitutes found for ${original.name}. Consider skipping or using a different movement pattern.`;
  }

  const parts: string[] = [];

  // Reason
  switch (reason.type) {
    case 'unavailable':
      parts.push(`${original.name} is unavailable.`);
      break;
    case 'pain':
      parts.push(
        `${original.name} may cause discomfort due to ${reason.description}.`
      );
      break;
    case 'plateau':
      parts.push(
        `${original.name} has plateaued. Time for a variation to stimulate new progress.`
      );
      break;
    case 'preference':
      parts.push(`Swapping ${original.name} for variety.`);
      break;
  }

  // Substitutes
  if (substitutes.length === 1) {
    parts.push(
      `Recommended substitute: ${substitutes[0].name} (same ${original.movementPattern} pattern).`
    );
  } else {
    const names = substitutes.slice(0, 3).map((s) => s.name);
    parts.push(
      `Substitute options: ${names.join(', ')} (same ${original.movementPattern} pattern).`
    );
  }

  return parts.join(' ');
}

/**
 * Get best substitute (first match)
 */
export function getBestSubstitute(
  exerciseIdOrName: string,
  unavailableIds: string[] = []
): ExerciseDefinition | null {
  const result = getSubstitutions(exerciseIdOrName, unavailableIds);
  return result && result.substitutes.length > 0 ? result.substitutes[0] : null;
}

/**
 * Check if an exercise has available substitutes
 */
export function hasSubstitutes(
  exerciseIdOrName: string,
  unavailableIds: string[] = []
): boolean {
  const result = getSubstitutions(exerciseIdOrName, unavailableIds);
  return result !== null && result.substitutes.length > 0;
}

/**
 * Build a substitution map for a list of exercises
 * Returns Map<exerciseName, substituteNames[]>
 */
export function buildSubstitutionMap(
  exerciseIds: string[],
  unavailableIds: string[] = []
): Map<string, string[]> {
  const substitutionMap = new Map<string, string[]>();

  exerciseIds.forEach((id) => {
    const result = getSubstitutions(id, unavailableIds);
    if (result && result.substitutes.length > 0) {
      substitutionMap.set(
        result.original.name,
        result.substitutes.map((s) => s.name)
      );
    }
  });

  return substitutionMap;
}

/**
 * Suggest substitutes based on pain flags
 * If user reports pain in a muscle group, suggest exercises that avoid it
 */
export function getSubstitutesAvoidingMuscle(
  exerciseIdOrName: string,
  avoidMuscles: string[],
  unavailableIds: string[] = []
): ExerciseDefinition[] {
  const original = getExercise(exerciseIdOrName);
  if (!original) return [];

  const substitutes = findSubstitutes(original.id, unavailableIds);

  // Filter out substitutes that heavily involve the painful muscle
  return substitutes.filter((sub) => {
    const involvesPainfulMuscle = sub.primaryMuscles.some((m) =>
      avoidMuscles.includes(m)
    );
    return !involvesPainfulMuscle;
  });
}
