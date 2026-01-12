import type { WorkoutSession, Exercise } from '../types';

export class FileParser {
  static parseCSV(content: string): WorkoutSession[] {
    const lines = content.trim().split('\n');
    if (lines.length < 2) {
      throw new Error('CSV file is empty or invalid');
    }

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    const workoutSessions: WorkoutSession[] = [];
    const sessionMap = new Map<string, Exercise[]>();

    // Expected headers: date, exercise, sets, reps, weight
    const requiredHeaders = ['date', 'exercise', 'sets', 'reps', 'weight'];
    const hasAllHeaders = requiredHeaders.every(h => headers.includes(h));

    if (!hasAllHeaders) {
      throw new Error(
        `CSV must contain headers: ${requiredHeaders.join(', ')}. Found: ${headers.join(', ')}`
      );
    }

    const dateIdx = headers.indexOf('date');
    const exerciseIdx = headers.indexOf('exercise');
    const setsIdx = headers.indexOf('sets');
    const repsIdx = headers.indexOf('reps');
    const weightIdx = headers.indexOf('weight');

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const values = line.split(',').map(v => v.trim());

      const date = values[dateIdx];
      const exercise: Exercise = {
        name: values[exerciseIdx],
        sets: parseInt(values[setsIdx]) || 0,
        reps: parseInt(values[repsIdx]) || 0,
        weight: parseFloat(values[weightIdx]) || 0,
        date,
      };

      if (!sessionMap.has(date)) {
        sessionMap.set(date, []);
      }
      sessionMap.get(date)!.push(exercise);
    }

    // Convert map to sessions
    sessionMap.forEach((exercises, date) => {
      workoutSessions.push({
        id: `${date}-${Math.random().toString(36).substr(2, 9)}`,
        date,
        exercises,
      });
    });

    return workoutSessions.sort((a, b) =>
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
  }

  static parseJSON(content: string): WorkoutSession[] {
    try {
      const data = JSON.parse(content);

      // Validate structure
      if (!Array.isArray(data)) {
        throw new Error('JSON must contain an array of workout sessions');
      }

      return data.map((session, index) => ({
        id: session.id || `session-${index}-${Date.now()}`,
        date: session.date,
        exercises: session.exercises || [],
        duration: session.duration,
        notes: session.notes,
      }));
    } catch (error) {
      throw new Error(`Failed to parse JSON: ${error}`);
    }
  }

  static downloadTemplate(): void {
    const template = `date,exercise,sets,reps,weight
2026-01-01,Bench Press,3,8,135
2026-01-01,Squat,4,10,185
2026-01-01,Barbell Row,3,8,115
2026-01-03,Overhead Press,3,8,95
2026-01-03,Deadlift,3,5,225
2026-01-03,Pull-up,3,10,0`;

    const blob = new Blob([template], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workout_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }

  static exportToCSV(sessions: WorkoutSession[]): void {
    const rows = ['date,exercise,sets,reps,weight'];

    sessions.forEach(session => {
      session.exercises.forEach(exercise => {
        rows.push(
          `${session.date},${exercise.name},${exercise.sets},${exercise.reps},${exercise.weight}`
        );
      });
    });

    const csv = rows.join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workout_history_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }
}
