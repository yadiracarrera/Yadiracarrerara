/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppDatabase, Student, StudentPartialData, PartialConfig } from './types';

// Initial default configuration and data for realistic testing
export const INITIAL_DATABASE: AppDatabase = {
  students: [
    {
      id: 'student-1',
      name: 'Sofía Rodríguez García',
      rollNumber: '2026001',
      partials: {
        1: {
          activities: { 'act-1': 9, 'act-2': 10, 'act-3': 8 },
          evaluations: { 'eval-1': 8.5 },
          attendance: { '2026-05-18': 'A', '2026-05-19': 'A', '2026-05-20': 'A', '2026-05-21': 'A', '2026-05-22': 'A' }
        },
        2: {
          activities: { 'act-4': 10, 'act-5': 9 },
          evaluations: { 'eval-2': 9.0 },
          attendance: { '2026-06-01': 'A', '2026-06-02': 'A', '2026-06-03': 'A', '2026-06-04': 'F', '2026-06-05': 'A' }
        },
        3: {
          activities: { 'act-6': 9 },
          evaluations: { 'eval-3': 9.5 },
          attendance: { '2026-07-01': 'A', '2026-07-02': 'A', '2026-07-03': 'A' }
        }
      }
    },
    {
      id: 'student-2',
      name: 'Alejandro Morales Ortiz',
      rollNumber: '2026002',
      partials: {
        1: {
          activities: { 'act-1': 8, 'act-2': 7, 'act-3': 9 },
          evaluations: { 'eval-1': 7.0 },
          attendance: { '2026-05-18': 'A', '2026-05-19': 'F', '2026-05-20': 'A', '2026-05-21': 'A', '2026-05-22': 'J' }
        },
        2: {
          activities: { 'act-4': 8, 'act-5': 8 },
          evaluations: { 'eval-2': 7.5 },
          attendance: { '2026-06-01': 'A', '2026-06-02': 'A', '2026-06-03': 'F', '2026-06-04': 'J', '2026-06-05': 'A' }
        },
        3: {
          activities: { 'act-6': 8 },
          evaluations: { 'eval-3': 8.0 },
          attendance: { '2026-07-01': 'A', '2026-07-02': 'F', '2026-07-03': 'A' }
        }
      }
    },
    {
      id: 'student-3',
      name: 'Mateo Gutiérrez Luna',
      rollNumber: '2026003',
      partials: {
        1: {
          activities: { 'act-1': 10, 'act-2': 10, 'act-3': 10 },
          evaluations: { 'eval-1': 9.8 },
          attendance: { '2026-05-18': 'A', '2026-05-19': 'A', '2026-05-20': 'A', '2026-05-21': 'A', '2026-05-22': 'A' }
        },
        2: {
          activities: { 'act-4': 9, 'act-5': 10 },
          evaluations: { 'eval-2': 10 },
          attendance: { '2026-06-01': 'A', '2026-06-02': 'A', '2026-06-03': 'A', '2026-06-04': 'A', '2026-06-05': 'A' }
        },
        3: {
          activities: { 'act-6': 10 },
          evaluations: { 'eval-3': 10 },
          attendance: { '2026-07-01': 'A', '2026-07-02': 'A', '2026-07-03': 'A' }
        }
      }
    },
    {
      id: 'student-4',
      name: 'Camila Flores Navarro',
      rollNumber: '2026004',
      partials: {
        1: {
          activities: { 'act-1': 6, 'act-2': 8, 'act-3': 7 },
          evaluations: { 'eval-1': 6.5 },
          attendance: { '2026-05-18': 'A', '2026-05-19': 'A', '2026-05-20': 'F', '2026-05-21': 'A', '2026-05-22': 'A' }
        },
        2: {
          activities: { 'act-4': 7, 'act-5': 6 },
          evaluations: { 'eval-2': 6.0 },
          attendance: { '2026-06-01': 'A', '2026-06-02': 'F', '2026-06-03': 'A', '2026-06-04': 'A', '2026-06-05': 'F' }
        },
        3: {
          activities: { 'act-6': 7 },
          evaluations: { 'eval-3': 7.0 },
          attendance: { '2026-07-01': 'A', '2026-07-02': 'A', '2026-07-03': 'A' }
        }
      }
    },
    {
      id: 'student-5',
      name: 'Santiago Méndez Castro',
      rollNumber: '2026005',
      partials: {
        1: {
          activities: { 'act-1': 9, 'act-2': 8, 'act-3': 9 },
          evaluations: { 'eval-1': 8.0 },
          attendance: { '2026-05-18': 'A', '2026-05-19': 'A', '2026-05-20': 'A', '2026-05-21': 'A', '2026-05-22': 'A' }
        },
        2: {
          activities: { 'act-4': 8, 'act-5': 9 },
          evaluations: { 'eval-2': 8.5 },
          attendance: { '2026-06-01': 'J', '2026-06-02': 'A', '2026-06-03': 'A', '2026-06-04': 'A', '2026-06-05': 'A' }
        },
        3: {
          activities: { 'act-6': 9 },
          evaluations: { 'eval-3': 9.0 },
          attendance: { '2026-07-01': 'A', '2026-07-02': 'A', '2026-07-03': 'A' }
        }
      }
    }
  ],
  config: {
    partials: {
      1: {
        activities: [
          { id: 'act-1', name: 'Tarea 1: Resumen', maxScore: 10 },
          { id: 'act-2', name: 'Tarea 2: Ejercicios', maxScore: 10 },
          { id: 'act-3', name: 'Proyecto de Indagación', maxScore: 10 }
        ],
        evaluations: [
          { id: 'eval-1', name: 'Examen Parcial 1', maxScore: 10 }
        ],
        dates: ['2026-05-18', '2026-05-19', '2026-05-20', '2026-05-21', '2026-05-22'],
        weights: { activities: 40, evaluations: 60 }
      },
      2: {
        activities: [
          { id: 'act-4', name: 'Tarea 3: Mapa Mental', maxScore: 10 },
          { id: 'act-5', name: 'Exposición Oral', maxScore: 10 }
        ],
        evaluations: [
          { id: 'eval-2', name: 'Examen Parcial 2', maxScore: 10 }
        ],
        dates: ['2026-06-01', '2026-06-02', '2026-06-03', '2026-06-04', '2026-06-05'],
        weights: { activities: 40, evaluations: 60 }
      },
      3: {
        activities: [
          { id: 'act-6', name: 'Proyecto Final Trimestral', maxScore: 10 }
        ],
        evaluations: [
          { id: 'eval-3', name: 'Examen Parcial 3', maxScore: 10 }
        ],
        dates: ['2026-07-01', '2026-07-02', '2026-07-03'],
        weights: { activities: 40, evaluations: 60 }
      }
    },
    subjectsName: 'Química Celular y Ambiental 1',
    teacherName: 'Profr(a). David Pérez García',
    schoolName: 'Colegio Universitario Vanguardia (UVP)',
    schoolYear: '2025-2026'
  }
};

/**
 * Calculates student's average and attendance for a specific partial
 */
export function calculatePartialStats(
  studentData: StudentPartialData,
  config: PartialConfig
) {
  // 1. Calculate Activities Average
  let actSum = 0;
  let actMaxSum = 0;
  let gradedActivitiesCount = 0;

  config.activities.forEach((col) => {
    const score = studentData.activities[col.id];
    if (score !== undefined && score !== null && !isNaN(score)) {
      actSum += score;
      actMaxSum += col.maxScore;
      gradedActivitiesCount++;
    }
  });

  // Scale of activities average (0 to 10)
  const actAvg10 = actMaxSum > 0 ? (actSum / actMaxSum) * 10 : 0;

  // 2. Calculate Evaluations Average
  let evalSum = 0;
  let evalMaxSum = 0;
  let gradedEvCount = 0;

  config.evaluations.forEach((col) => {
    const score = studentData.evaluations[col.id];
    if (score !== undefined && score !== null && !isNaN(score)) {
      evalSum += score;
      evalMaxSum += col.maxScore;
      gradedEvCount++;
    }
  });

  // Scale of evaluations average (0 to 10)
  const evalAvg10 = evalMaxSum > 0 ? (evalSum / evalMaxSum) * 10 : 0;

  // 3. Composite Grade based on weights
  let finalGrade = 0;
  const wAct = config.weights.activities / 100;
  const wEval = config.weights.evaluations / 100;

  if (gradedActivitiesCount > 0 && gradedEvCount > 0) {
    finalGrade = (actAvg10 * wAct) + (evalAvg10 * wEval);
  } else if (gradedActivitiesCount > 0) {
    // Only activities graded, fallback to purely activities
    finalGrade = actAvg10;
  } else if (gradedEvCount > 0) {
    // Only evaluations graded, fallback to purely evaluations
    finalGrade = evalAvg10;
  } else {
    finalGrade = 0;
  }

  // 4. Attendance
  let totalDates = config.dates.length;
  let presentDays = 0;
  let absentDays = 0;
  let justifiedDays = 0;
  let registeredDays = 0;

  config.dates.forEach((dateStr) => {
    const status = studentData.attendance[dateStr];
    if (status) {
      registeredDays++;
      if (status === 'A') {
        presentDays++;
      } else if (status === 'F') {
        absentDays++;
      } else if (status === 'J') {
        justifiedDays++;
      }
    }
  });

  // For attendance percent, absences with justification shouldn't penalize or count as present.
  // In Mexican schools, 'Justificado' usually justifies the absence so it doesn't count against minimums.
  // We can calculate attendance rate as (Present + Justified) / (Registered).
  // If registeredDays is 0, default to 100%.
  const attendanceRate = registeredDays > 0 
    ? ((presentDays + justifiedDays) / registeredDays) * 100 
    : 100;

  return {
    activityAvg: actAvg10,
    evaluationAvg: evalAvg10,
    finalGrade: Number(finalGrade.toFixed(2)),
    attendanceRate: Math.round(attendanceRate),
    attendanceCount: {
      A: presentDays,
      F: absentDays,
      J: justifiedDays,
      total: registeredDays
    }
  };
}

/**
 * Calculates student's cumulative statistics for the entire trimester (3 partials)
 */
export function calculateTrimesterStats(student: Student, config: AppDatabase['config']) {
  const statsPart1 = calculatePartialStats(student.partials[1], config.partials[1]);
  const statsPart2 = calculatePartialStats(student.partials[2], config.partials[2]);
  const statsPart3 = calculatePartialStats(student.partials[3], config.partials[3]);

  // General Average of the 3 partials
  const trimesterAverage = (statsPart1.finalGrade + statsPart2.finalGrade + statsPart3.finalGrade) / 3;

  // General Attendance rate
  const totalA = statsPart1.attendanceCount.A + statsPart2.attendanceCount.A + statsPart3.attendanceCount.A;
  const totalF = statsPart1.attendanceCount.F + statsPart2.attendanceCount.F + statsPart3.attendanceCount.F;
  const totalJ = statsPart1.attendanceCount.J + statsPart2.attendanceCount.J + statsPart3.attendanceCount.J;
  const totalDays = statsPart1.attendanceCount.total + statsPart2.attendanceCount.total + statsPart3.attendanceCount.total;

  const totalAttendanceRate = totalDays > 0 
    ? ((totalA + totalJ) / totalDays) * 100 
    : 100;

  return {
    partials: {
      1: statsPart1,
      2: statsPart2,
      3: statsPart3
    },
    trimesterAverage: Number(trimesterAverage.toFixed(2)),
    totalAttendanceRate: Math.round(totalAttendanceRate),
    attendanceCounts: { A: totalA, F: totalF, J: totalJ, total: totalDays }
  };
}

/**
 * Generates Google Apps Script (GAS) code template which the teacher can write in Extenstions -> Apps Script
 */
export function getAppsScriptCode(): string {
  return `/**
 * Google Apps Script para sincronizar el Registro Escolar de Alumnos
 * Configurar como "Web App" (Ejecutar como: 'Yo' / Acceso: 'Cualquiera')
 */

function doPost(e) {
  try {
    var rawData = e.postData.contents;
    var payload = JSON.parse(rawData);
    
    var spreadSheet = SpreadsheetApp.getActiveSpreadsheet();
    
    // Guardar copia de seguridad en una hoja "BASE_DATOS_JSON"
    var dbSheet = spreadSheet.getSheetByName("BASE_DATOS_JSON");
    if (!dbSheet) {
      dbSheet = spreadSheet.insertSheet("BASE_DATOS_JSON");
    }
    dbSheet.clear();
    dbSheet.appendRow(["Backup de Seguridad (No modificar manualmente)"]);
    dbSheet.appendRow([new Date()]);
    dbSheet.appendRow([rawData]);
    
    // Generar la hoja resumen "Alumnos y Promedios"
    writeResumenSheet(spreadSheet, payload);
    
    // Generar las hojas por Parcial
    writeParcialSheet(spreadSheet, payload, 1);
    writeParcialSheet(spreadSheet, payload, 2);
    writeParcialSheet(spreadSheet, payload, 3);
    
    return ContentService.createTextOutput(JSON.stringify({ 
      status: "success", 
      message: "Sincronización completa. Base de datos y 4 reportes generados con éxito." 
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ 
      status: "error", 
      message: "Error al guardar los datos: " + error.toString() 
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  try {
    var spreadSheet = SpreadsheetApp.getActiveSpreadsheet();
    var dbSheet = spreadSheet.getSheetByName("BASE_DATOS_JSON");
    if (dbSheet) {
      var rawData = dbSheet.getRange(3, 1).getValue();
      if (rawData) {
        return ContentService.createTextOutput(rawData)
          .setMimeType(ContentService.MimeType.JSON);
      }
    }
    return ContentService.createTextOutput(JSON.stringify({ status: "empty", message: "No hay registros guardados." }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function writeResumenSheet(ss, db) {
  var sheetName = "Resumen General";
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  sheet.clear();
  
  // Encabezados Informativos
  sheet.getRange("A1").setValue("REGISTRO DE ALUMNOS - CONFIGURACIÓN CENTRALIZADA").setFontWeight("bold").setFontSize(14);
  sheet.getRange("A2").setValue("Materia:").setFontWeight("bold");
  sheet.getRange("B2").setValue(db.config.subjectsName);
  sheet.getRange("D2").setValue("Docente:").setFontWeight("bold");
  sheet.getRange("E2").setValue(db.config.teacherName);
  sheet.getRange("A3").setValue("Escuela:").setFontWeight("bold");
  sheet.getRange("B3").setValue(db.config.schoolName);
  sheet.getRange("D3").setValue("Ciclo Escolar:").setFontWeight("bold");
  sheet.getRange("E3").setValue(db.config.schoolYear);
  sheet.getRange("A4").setValue("Última Sincronización:").setFontWeight("bold");
  sheet.getRange("B4").setValue(new Date().toLocaleString());
  
  // Tabla de Alumnos
  var headers = ["Matrícula", "Nombre Completo", "Promedio Parcial 1", "Promedio Parcial 2", "Promedio Parcial 3", "Promedio Trimestral", "Asistencia %"];
  var row = 6;
  sheet.getRange(row, 1, 1, headers.length).setValues([headers]).setFontWeight("bold").setBackground("#e0f2fe");
  
  db.students.forEach(function(student) {
    row++;
    var stats1 = calculateGASStats(student.partials["1"], db.config.partials["1"]);
    var stats2 = calculateGASStats(student.partials["2"], db.config.partials["2"]);
    var stats3 = calculateGASStats(student.partials["3"], db.config.partials["3"]);
    
    var prom1 = stats1.finalGrade;
    var prom2 = stats2.finalGrade;
    var prom3 = stats3.finalGrade;
    var promTri = Number(((prom1 + prom2 + prom3) / 3).toFixed(2));
    
    var rate1 = stats1.attendanceRate;
    var rate2 = stats2.attendanceRate;
    var rate3 = stats3.attendanceRate;
    var rateTri = Math.round((rate1 + rate2 + rate3) / 3);
    
    sheet.getRange(row, 1, 1, headers.length).setValues([[
      student.rollNumber || "-",
      student.name,
      prom1,
      prom2,
      prom3,
      promTri,
      rateTri + "%"
    ]]);
  });
  
  sheet.autoResizeColumns(1, headers.length);
}

function writeParcialSheet(ss, db, partialNum) {
  var sheetName = "Parcial " + partialNum;
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  sheet.clear();
  
  var config = db.config.partials[partialNum.toString()];
  
  sheet.getRange("A1").setValue("DETALLE DE EVALUACIÓN - PARCIAL " + partialNum).setFontWeight("bold").setFontSize(14);
  sheet.getRange("A2").setValue("Materia:").setFontWeight("bold");
  sheet.getRange("B2").setValue(db.config.subjectsName);
  sheet.getRange("E2").setValue("Ponderación:").setFontWeight("bold");
  sheet.getRange("F2").setValue("Actividades (" + config.weights.activities + "%), Evaluaciones (" + config.weights.evaluations + "%)");
  
  // Headers row
  var headers = ["Matrícula", "Alumno"];
  
  // Add activities headers
  config.activities.forEach(function(act) {
    headers.push(act.name + " (" + act.maxScore + "pts)");
  });
  headers.push("Prom. Actividades (10)");
  
  // Add evaluations headers
  config.evaluations.forEach(function(ev) {
    headers.push(ev.name + " (" + ev.maxScore + "pts)");
  });
  headers.push("Prom. Evaluaciones (10)");
  
  // Add Attendance header
  headers.push("Fechas Registradas");
  headers.push("% Asistencia");
  headers.push("Calificación Final");
  
  var row = 4;
  sheet.getRange(row, 1, 1, headers.length).setValues([headers]).setFontWeight("bold").setBackground("#f0fdf4");
  
  db.students.forEach(function(student) {
    row++;
    var studentPartial = student.partials[partialNum.toString()];
    var values = [student.rollNumber || "-", student.name];
    
    // Math activities
    var actSum = 0;
    var actMaxSum = 0;
    config.activities.forEach(function(act) {
      var score = studentPartial.activities[act.id];
      if (score === undefined || score === null) score = "-";
      else {
        actSum += score;
        actMaxSum += act.maxScore;
      }
      values.push(score);
    });
    var actAvg = actMaxSum > 0 ? (actSum / actMaxSum) * 10 : 0;
    values.push(Number(actAvg.toFixed(2)));
    
    // Math evaluations
    var evSum = 0;
    var evMaxSum = 0;
    config.evaluations.forEach(function(ev) {
      var score = studentPartial.evaluations[ev.id];
      if (score === undefined || score === null) score = "-";
      else {
        evSum += score;
        evMaxSum += ev.maxScore;
      }
      values.push(score);
    });
    var evAvg = evMaxSum > 0 ? (evSum / evMaxSum) * 10 : 0;
    values.push(Number(evAvg.toFixed(2)));
    
    // Attendance math
    var totalDates = config.dates.length;
    var presentDays = 0;
    var absentDays = 0;
    var justifiedDays = 0;
    var registeredDays = 0;
    config.dates.forEach(function(dateStr) {
      var status = studentPartial.attendance[dateStr];
      if (status) {
        registeredDays++;
        if (status === "A") presentDays++;
        else if (status === "F") absentDays++;
        else if (status === "J") justifiedDays++;
      }
    });
    var attendanceRate = registeredDays > 0 ? ((presentDays + justifiedDays) / registeredDays) * 100 : 100;
    
    values.push(registeredDays + "/" + totalDates);
    values.push(Math.round(attendanceRate) + "%");
    
    // Final composite grade
    var finalGrade = (actAvg * (config.weights.activities / 100)) + (evAvg * (config.weights.evaluations / 100));
    values.push(Number(finalGrade.toFixed(2)));
    
    sheet.getRange(row, 1, 1, headers.length).setValues([values]);
  });
  
  sheet.autoResizeColumns(1, headers.length);
}

function calculateGASStats(studentData, config) {
  var actSum = 0, actMaxSum = 0, actCount = 0;
  config.activities.forEach(function(col) {
    var score = studentData.activities[col.id];
    if (score !== undefined && score !== null && !isNaN(score)) {
      actSum += score;
      actMaxSum += col.maxScore;
      actCount++;
    }
  });
  var actAvg = actMaxSum > 0 ? (actSum / actMaxSum) * 10 : 0;

  var evalSum = 0, evalMaxSum = 0, evCount = 0;
  config.evaluations.forEach(function(col) {
    var score = studentData.evaluations[col.id];
    if (score !== undefined && score !== null && !isNaN(score)) {
      evalSum += score;
      evalMaxSum += col.maxScore;
      evCount++;
    }
  });
  var evalAvg = evalMaxSum > 0 ? (evalSum / evalMaxSum) * 10 : 0;

  var finalGrade = 0;
  var wAct = config.weights.activities / 100;
  var wEval = config.weights.evaluations / 100;

  if (actCount > 0 && evCount > 0) {
    finalGrade = (actAvg * wAct) + (evalAvg * wEval);
  } else if (actCount > 0) {
    finalGrade = actAvg;
  } else if (evCount > 0) {
    finalGrade = evalAvg;
  }

  var presentDays = 0, missingDays = 0, justifiedDays = 0, registeredDays = 0;
  config.dates.forEach(function(dateStr) {
    var status = studentData.attendance[dateStr];
    if (status) {
      registeredDays++;
      if (status === "A") presentDays++;
      else if (status === "F") missingDays++;
      else if (status === "J") justifiedDays++;
    }
  });
  var attendanceRate = registeredDays > 0 ? ((presentDays + justifiedDays) / registeredDays) * 100 : 100;

  return {
    finalGrade: Number(finalGrade.toFixed(2)),
    attendanceRate: Math.round(attendanceRate)
  };
}
`;
}

/**
 * Builds a completely self-contained responsive HTML Report that can be downloaded.
 * This is beautiful and styled with a clean design, printable via window.print(),
 * allowing the user to download an offline report they can save as offline-HTML-report.html!
 */
export function generatePrintableReport(db: AppDatabase): string {
  const studentsRows = db.students.map((student) => {
    const stats_trimester = calculateTrimesterStats(student, db.config);
    return `
      <tr style="border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 10px; font-weight: 500;">${student.rollNumber || '-'}</td>
        <td style="padding: 10px; font-weight: 600; color: #1e293b;">${student.name}</td>
        <td style="padding: 10px; text-align: center;">${stats_trimester.partials[1].finalGrade.toFixed(1)}</td>
        <td style="padding: 10px; text-align: center;">${stats_trimester.partials[2].finalGrade.toFixed(1)}</td>
        <td style="padding: 10px; text-align: center;">${stats_trimester.partials[3].finalGrade.toFixed(1)}</td>
        <td style="padding: 10px; text-align: center; font-weight: bold; color: ${stats_trimester.trimesterAverage >= 6 ? '#0f766e' : '#be123c'}">${stats_trimester.trimesterAverage.toFixed(1)}</td>
        <td style="padding: 10px; text-align: center; font-weight: 500;">${stats_trimester.totalAttendanceRate}%</td>
      </tr>
    `;
  }).join('');

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Boleta General de Evaluaciones - Trimester Report</title>
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      color: #334155;
      line-height: 1.5;
      padding: 40px;
      margin: 0;
      background-color: #f8fafc;
    }
    .container {
      max-width: 900px;
      margin: 0 auto;
      background: white;
      padding: 40px;
      box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
      border-radius: 12px;
      border-top: 6px solid #0f766e;
    }
    .header {
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    .header h1 {
      margin: 0 0 10px 0;
      color: #0f766e;
      font-size: 24px;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
      font-size: 14px;
    }
    .meta-item span {
      font-weight: bold;
      color: #1e293b;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 30px;
      font-size: 14px;
    }
    th {
      background-color: #f1f5f9;
      color: #475569;
      font-weight: 600;
      padding: 12px 10px;
      text-align: left;
      border-bottom: 2px solid #cbd5e1;
    }
    .btn-print {
      display: inline-block;
      background-color: #0f766e;
      color: white;
      padding: 10px 20px;
      text-decoration: none;
      font-weight: bold;
      border-radius: 6px;
      margin-bottom: 20px;
      cursor: pointer;
      border: none;
    }
    .btn-print:hover {
      background-color: #0d5e57;
    }
    @media print {
      body {
        background-color: white;
        padding: 0;
      }
      .container {
        box-shadow: none;
        padding: 0;
        border-radius: 0;
        border-top: none;
      }
      .btn-print {
        display: none;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <button class="btn-print" onclick="window.print()">Imprimir / Guardar en PDF</button>
    <div class="header">
      <h1>Reporte General de Resultados y Evaluación</h1>
      <div class="meta-grid">
        <div class="meta-item"><span>Escuela:</span> ${db.config.schoolName}</div>
        <div class="meta-item"><span>Materia:</span> ${db.config.subjectsName}</div>
        <div class="meta-item"><span>Docente:</span> ${db.config.teacherName}</div>
        <div class="meta-item"><span>Ciclo de Evaluación:</span> Trimestre Escolar (${db.config.schoolYear})</div>
      </div>
    </div>
    
    <table>
      <thead>
        <tr>
          <th>Matrícula</th>
          <th>Estudiante</th>
          <th style="text-align: center;">Parcial 1</th>
          <th style="text-align: center;">Parcial 2</th>
          <th style="text-align: center;">Parcial 3</th>
          <th style="text-align: center;">Promedio Final</th>
          <th style="text-align: center;">Asistencia Total</th>
        </tr>
      </thead>
      <tbody>
        ${studentsRows}
      </tbody>
    </table>
    
    <div style="margin-top: 60px; display: flex; justify-content: space-around; text-align: center; font-size: 14px;">
      <div style="border-top: 1px solid #94a3b8; width: 220px; padding-top: 10px;">
        Firma del Docente<br>
        <strong>${db.config.teacherName}</strong>
      </div>
      <div style="border-top: 1px solid #94a3b8; width: 220px; padding-top: 10px;">
        Sello de la Institución
      </div>
    </div>
  </div>
</body>
</html>`;
}
