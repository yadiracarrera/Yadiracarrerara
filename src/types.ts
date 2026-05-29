/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ActivityCol {
  id: string; // e.g., 'act_1'
  name: string; // e.g., 'Tarea 1'
  maxScore: number; // e.g., 10
}

export interface EvaluationCol {
  id: string; // e.g., 'eval_1'
  name: string; // e.g., 'Examen Parcial'
  maxScore: number; // e.g., 10
}

export interface PartialConfig {
  activities: ActivityCol[];
  evaluations: EvaluationCol[];
  dates: string[]; // array of 'YYYY-MM-DD' dates for attendance tracking
  weights: {
    activities: number; // e.g., 40 (for 40%)
    evaluations: number; // e.g., 60 (for 60%)
  };
}

export interface StudentPartialData {
  activities: Record<string, number>; // activityId -> score (0 to maxScore)
  evaluations: Record<string, number>; // evaluationId -> score (0 to maxScore)
  attendance: Record<string, 'A' | 'F' | 'J'>; // dateStr -> A (Asistencia), F (Falta), J (Justificado)
}

export interface Student {
  id: string;
  name: string;
  rollNumber?: string; // Boleta o Matrícula
  partials: {
    1: StudentPartialData;
    2: StudentPartialData;
    3: StudentPartialData;
  };
}

export interface AppDatabase {
  students: Student[];
  config: {
    partials: {
      1: PartialConfig;
      2: PartialConfig;
      3: PartialConfig;
    };
    subjectsName: string; // e.g., "Matemáticas 1"
    teacherName: string;  // e.g., "Profr. Juan Pérez"
    schoolName: string;   // e.g., "Escuela Primaria Federal Arriaga"
    schoolYear: string;   // e.g., "2025-2026"
  };
}

export interface SyncConfig {
  appsScriptUrl: string;
  lastSynced: string | null;
}
