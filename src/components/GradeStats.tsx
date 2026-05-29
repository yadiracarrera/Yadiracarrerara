/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Student, AppDatabase } from '../types';
import { calculateTrimesterStats } from '../utils';
import { AlertTriangle, TrendingUp, Users, Calendar, Award, BookOpen } from 'lucide-react';

interface GradeStatsProps {
  students: Student[];
  config: AppDatabase['config'];
}

export function GradeStats({ students, config }: GradeStatsProps) {
  if (students.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-neutral-200 p-8 text-center text-neutral-500">
        <p className="text-sm">Agrega alumnos para poder ver las estadísticas y análisis del ciclo actual.</p>
      </div>
    );
  }

  // Calculate global stats
  let totalGradeSum = 0;
  let totalAttendanceSum = 0;
  let studentsWithGradeAlert = 0; // Less than 6.0
  let studentsWithAttendanceAlert = 0; // Less than 80%
  let studentsTotalCount = students.length;

  const analyzedStudents = students.map((s) => {
    const stats = calculateTrimesterStats(s, config);
    totalGradeSum += stats.trimesterAverage;
    totalAttendanceSum += stats.totalAttendanceRate;

    const hasGradeAlert = stats.trimesterAverage < 6.0;
    const hasAttendanceAlert = stats.totalAttendanceRate < 80;

    if (hasGradeAlert) studentsWithGradeAlert++;
    if (hasAttendanceAlert) studentsWithAttendanceAlert++;

    return {
      student: s,
      stats,
      hasGradeAlert,
      hasAttendanceAlert
    };
  });

  const averageClassGrade = totalGradeSum / studentsTotalCount;
  const averageClassAttendance = totalAttendanceSum / studentsTotalCount;

  // Let's find best student
  let bestStudent = analyzedStudents[0];
  analyzedStudents.forEach((st) => {
    if (st.stats.trimesterAverage > bestStudent.stats.trimesterAverage) {
      bestStudent = st;
    }
  });

  return (
    <div className="space-y-6 text-neutral-800">
      {/* Bento Grid de Estadísticas Globales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Promedio de Clase */}
        <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Promedio Grupal</span>
            <div className="bg-teal-50 text-teal-600 p-2 rounded-lg">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-neutral-900">
              {averageClassGrade.toFixed(2)}
            </span>
            <span className="text-xs text-neutral-500">/ 10</span>
          </div>
          <p className="text-xs text-neutral-400 mt-1">Escala estándar aprobatoria ≥ 6.0</p>
        </div>

        {/* Card 2: Asistencia Clase */}
        <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Asistencia Promedio</span>
            <div className="bg-blue-50 text-blue-600 p-2 rounded-lg">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-neutral-900">
              {Math.round(averageClassAttendance)}%
            </span>
            <span className="text-xs text-neutral-500">asistencias</span>
          </div>
          <p className="text-xs text-neutral-400 mt-1">Meta recomendada ≥ 80%</p>
        </div>

        {/* Card 3: Total Alumnos */}
        <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Total de Alumnos</span>
            <div className="bg-neutral-50 text-neutral-600 p-2 rounded-lg">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-neutral-900">
              {studentsTotalCount}
            </span>
            <span className="text-xs text-neutral-500">registrados</span>
          </div>
          <p className="text-xs text-neutral-400 mt-1">Activos en ciclo escolar</p>
        </div>

        {/* Card 4: Mejor Promedio */}
        <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Desempeño Destacado</span>
            <div className="bg-yellow-50 text-yellow-600 p-2 rounded-lg">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-sm font-bold block text-neutral-900 truncate">
              {bestStudent?.student.name || '-'}
            </span>
            <span className="text-xs text-neutral-500 font-semibold">
              Promedio: {bestStudent?.stats.trimesterAverage.toFixed(2)}
            </span>
          </div>
          <p className="text-xs text-neutral-400 mt-1">Mayor promedio trimestral</p>
        </div>

      </div>

      {/* Grid de Reportes de Alerta */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Alumnos en Riesgo por Calificación */}
        <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-red-500" />
              <h3 className="font-semibold text-neutral-900 text-sm">Alumnos No Aprobados (Calificación &lt; 6.0)</h3>
            </div>
            <span className="bg-red-50 text-red-700 text-xs font-semibold px-2.5 py-0.5 rounded-full">
              {studentsWithGradeAlert} alumnos
            </span>
          </div>

          {studentsWithGradeAlert === 0 ? (
            <p className="text-xs text-neutral-500 py-4 text-center">🎉 ¡Todos los alumnos tienen promedio aprobatorio!</p>
          ) : (
            <div className="space-y-3 max-h-[250px] overflow-y-auto">
              {analyzedStudents
                .filter((st) => st.hasGradeAlert)
                .map((st) => (
                  <div key={st.student.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100">
                    <div>
                      <span className="font-semibold text-xs block text-neutral-900">{st.student.name}</span>
                      <span className="text-[10px] text-neutral-500">Matrícula: {st.student.rollNumber || '-'}</span>
                    </div>
                    <span className="text-sm font-bold text-red-600 bg-white px-2 py-1 rounded border border-red-200">
                      {st.stats.trimesterAverage.toFixed(1)}
                    </span>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Alumnos en Riesgo por Inasistencia */}
        <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              <h3 className="font-semibold text-neutral-900 text-sm">Alerta de Inasistencias (&lt; 80% Asistencia)</h3>
            </div>
            <span className="bg-amber-50 text-amber-700 text-xs font-semibold px-2.5 py-0.5 rounded-full">
              {studentsWithAttendanceAlert} alumnos
            </span>
          </div>

          {studentsWithAttendanceAlert === 0 ? (
            <p className="text-xs text-neutral-500 py-4 text-center">🎉 ¡Todos los alumnos cumplen con el 80% mínimo de asistencia exigida!</p>
          ) : (
            <div className="space-y-3 max-h-[250px] overflow-y-auto">
              {analyzedStudents
                .filter((st) => st.hasAttendanceAlert)
                .map((st) => (
                  <div key={st.student.id} className="flex items-center justify-between p-3 bg-amber-50 rounded-lg border border-amber-100">
                    <div>
                      <span className="font-semibold text-xs block text-neutral-900">{st.student.name}</span>
                      <span className="text-[10px] text-neutral-500">Faltas: {st.stats.attendanceCounts.F} de {st.stats.attendanceCounts.total} días tomados</span>
                    </div>
                    <span className="text-sm font-bold text-amber-600 bg-white px-2 py-1 rounded border border-amber-200">
                      {st.stats.totalAttendanceRate}%
                    </span>
                  </div>
                ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
