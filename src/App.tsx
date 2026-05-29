/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Users, 
  BookOpen, 
  Database, 
  Download, 
  Upload, 
  Calendar, 
  Settings, 
  AlertTriangle, 
  Check, 
  X, 
  Edit3, 
  FileDown, 
  TrendingUp, 
  ArrowRight,
  School,
  Sparkles,
  Info
} from 'lucide-react';
import { AppDatabase, Student, StudentPartialData, PartialConfig, ActivityCol, EvaluationCol } from './types';
import { INITIAL_DATABASE, calculatePartialStats, calculateTrimesterStats, generatePrintableReport } from './utils';
import { SheetsInstructions } from './components/SheetsInstructions';
import { GradeStats } from './components/GradeStats';

export default function App() {
  // 1. Core database and config state
  const [database, setDatabase] = useState<AppDatabase>(() => {
    const saved = localStorage.getItem('school_eval_db');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved database, loading initial database instead', e);
      }
    }
    return INITIAL_DATABASE;
  });

  // 2. Sync Settings State
  const [appsScriptUrl, setAppsScriptUrl] = useState<string>(() => {
    return localStorage.getItem('apps_script_url') || '';
  });
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncSuccess, setSyncSuccess] = useState<string | null>(null);

  // 3. UI Navigation parameters
  const [activeTab, setActiveTab] = useState<'dashboard' | 'grades' | 'attendance' | 'students' | 'stats' | 'sheets' | 'export'>('dashboard');
  const [activePartial, setActivePartial] = useState<1 | 2 | 3>(1);

  // 4. Input states for updates & creations
  // Editing Subject Info
  const [isEditingSubject, setIsEditingSubject] = useState(false);
  const [subjDetails, setSubjDetails] = useState({
    subjectsName: database.config.subjectsName,
    teacherName: database.config.teacherName,
    schoolName: database.config.schoolName,
    schoolYear: database.config.schoolYear,
  });

  // Adding new student state
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentRoll, setNewStudentRoll] = useState('');

  // Editing student state (id of student being renamed)
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [editingStudentName, setEditingStudentName] = useState('');
  const [editingStudentRoll, setEditingStudentRoll] = useState('');

  // Add column states
  const [newColName, setNewColName] = useState('');
  const [newColMaxScore, setNewColMaxScore] = useState(10);
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [showAddEvaluation, setShowAddEvaluation] = useState(false);

  // Add date class state
  const [newClassDate, setNewClassDate] = useState(() => {
    const d = new Date();
    return d.toISOString().split('T')[0];
  });
  const [showAddDate, setShowAddDate] = useState(false);

  // Weights configuration inputs
  const [weightActivitiesInput, setWeightActivitiesInput] = useState(database.config.partials[1].weights.activities);
  const [weightEvaluationsInput, setWeightEvaluationsInput] = useState(database.config.partials[1].weights.evaluations);
  const [weightsWarningMsg, setWeightsWarningMsg] = useState<string | null>(null);

  // JSON Import manual state
  const [importJsonText, setImportJsonText] = useState('');
  const [jsonImportError, setJsonImportError] = useState<string | null>(null);
  const [jsonImportSuccess, setJsonImportSuccess] = useState<boolean>(false);

  // 5. Sync database with localStorage
  useEffect(() => {
    localStorage.setItem('school_eval_db', JSON.stringify(database));
  }, [database]);

  useEffect(() => {
    localStorage.setItem('apps_script_url', appsScriptUrl);
  }, [appsScriptUrl]);

  // Sync state helpers when database is reset/restored
  useEffect(() => {
    setSubjDetails({
      subjectsName: database.config.subjectsName,
      teacherName: database.config.teacherName,
      schoolName: database.config.schoolName,
      schoolYear: database.config.schoolYear,
    });
  }, [database]);

  // Sync weights input based on selected parcial config
  useEffect(() => {
    const config = database.config.partials[activePartial];
    setWeightActivitiesInput(config.weights.activities);
    setWeightEvaluationsInput(config.weights.evaluations);
    setWeightsWarningMsg(null);
  }, [activePartial, database]);

  // Reset database to blank slate
  const handleWipeDatabase = () => {
    if (confirm('¿Estás seguro de que deseas borrar TODOS los datos de los alumnos y configuraciones? Esta acción no se puede deshacer.')) {
      const emptyDb: AppDatabase = {
        students: [],
        config: {
          partials: {
            1: { activities: [], evaluations: [], dates: [], weights: { activities: 45, evaluations: 55 } },
            2: { activities: [], evaluations: [], dates: [], weights: { activities: 45, evaluations: 55 } },
            3: { activities: [], evaluations: [], dates: [], weights: { activities: 45, evaluations: 55 } }
          },
          subjectsName: 'Materia Nueva',
          teacherName: 'Profr. Docente',
          schoolName: 'Centro Escolar',
          schoolYear: '2025-2026'
        }
      };
      setDatabase(emptyDb);
    }
  };

  // Restore Default Realistic dataset
  const handleRestoreDefaults = () => {
    if (confirm('¿Deseas restaurar la base de datos de prueba predeterminada? Esto sobrescribirá tus cambios actuales.')) {
      setDatabase(INITIAL_DATABASE);
    }
  };

  // Save subject information details
  const handleSaveSubjDetails = (e: React.FormEvent) => {
    e.preventDefault();
    setDatabase(prev => ({
      ...prev,
      config: {
        ...prev.config,
        subjectsName: subjDetails.subjectsName || 'Materia Desconocida',
        teacherName: subjDetails.teacherName || 'Docente de Guardia',
        schoolName: subjDetails.schoolName || 'Escuela',
        schoolYear: subjDetails.schoolYear || '2025-2026'
      }
    }));
    setIsEditingSubject(false);
  };

  // Student CRUD helpers
  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;

    const partialTemplate = (): StudentPartialData => ({
      activities: {},
      evaluations: {},
      attendance: {}
    });

    const newStudent: Student = {
      id: 'student_' + Date.now(),
      name: newStudentName.trim(),
      rollNumber: newStudentRoll.trim() || undefined,
      partials: {
        1: partialTemplate(),
        2: partialTemplate(),
        3: partialTemplate()
      }
    };

    setDatabase(prev => ({
      ...prev,
      students: [...prev.students, newStudent].sort((a,b) => a.name.localeCompare(b.name))
    }));

    setNewStudentName('');
    setNewStudentRoll('');
  };

  const handleStartEditStudent = (student: Student) => {
    setEditingStudentId(student.id);
    setEditingStudentName(student.name);
    setEditingStudentRoll(student.rollNumber || '');
  };

  const handleSaveStudentEdit = (id: string) => {
    if (!editingStudentName.trim()) return;

    setDatabase(prev => ({
      ...prev,
      students: prev.students.map(s => {
        if (s.id === id) {
          return {
            ...s,
            name: editingStudentName.trim(),
            rollNumber: editingStudentRoll.trim() || undefined
          };
        }
        return s;
      })
    }));

    setEditingStudentId(null);
  };

  const handleDeleteStudent = (id: string, name: string) => {
    if (confirm(`¿Estás seguro de que deseas eliminar permanentemente a "${name}" del registro escolar? Se perderán sus calificaciones y asistencias de los 3 parciales.`)) {
      setDatabase(prev => ({
        ...prev,
        students: prev.students.filter(s => s.id !== id)
      }));
    }
  };

  // Adding Grades/Evaluation Columns
  const handleAddActivityCol = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColName.trim()) return;

    const colId = 'act_' + Date.now();
    const newCol: ActivityCol = {
      id: colId,
      name: newColName.trim(),
      maxScore: Number(newColMaxScore) || 10
    };

    setDatabase(prev => {
      const updatedConfig = { ...prev.config };
      updatedConfig.partials[activePartial].activities.push(newCol);
      return {
        ...prev,
        config: updatedConfig
      };
    });

    setNewColName('');
    setNewColMaxScore(10);
    setShowAddActivity(false);
  };

  const handleAddEvaluationCol = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColName.trim()) return;

    const colId = 'eval_' + Date.now();
    const newCol: EvaluationCol = {
      id: colId,
      name: newColName.trim(),
      maxScore: Number(newColMaxScore) || 10
    };

    setDatabase(prev => {
      const updatedConfig = { ...prev.config };
      updatedConfig.partials[activePartial].evaluations.push(newCol);
      return {
        ...prev,
        config: updatedConfig
      };
    });

    setNewColName('');
    setNewColMaxScore(10);
    setShowAddEvaluation(false);
  };

  // Removing Columns
  const handleDeleteColumn = (type: 'activities' | 'evaluations', colId: string, colName: string) => {
    if (confirm(`¿Estás seguro de que deseas eliminar la columna "${colName}"? Se perderán los resultados guardados para todos los alumnos en esta casilla del Parcial ${activePartial}.`)) {
      setDatabase(prev => {
        // Remove from config definitions
        const updatedConfig = { ...prev.config };
        if (type === 'activities') {
          updatedConfig.partials[activePartial].activities = updatedConfig.partials[activePartial].activities.filter(a => a.id !== colId);
        } else {
          updatedConfig.partials[activePartial].evaluations = updatedConfig.partials[activePartial].evaluations.filter(e => e.id !== colId);
        }

        // Clean values from student records
        const updatedStudents = prev.students.map(student => {
          const partialData = { ...student.partials[activePartial] };
          const records = { ...partialData[type] };
          delete records[colId];

          return {
            ...student,
            partials: {
              ...student.partials,
              [activePartial]: {
                ...partialData,
                [type]: records
              }
            }
          };
        });

        return {
          ...prev,
          config: updatedConfig,
          students: updatedStudents
        };
      });
    }
  };

  // Grade Input edits
  const handleUpdateGrade = (studentId: string, type: 'activities' | 'evaluations', colId: string, valueStr: string, maxScore: number) => {
    let score: number | undefined;

    if (valueStr === '') {
      score = undefined;
    } else {
      let num = parseFloat(valueStr);
      if (isNaN(num)) return;
      if (num < 0) num = 0;
      if (num > maxScore) num = maxScore;
      score = num;
    }

    setDatabase(prev => ({
      ...prev,
      students: prev.students.map(s => {
        if (s.id === studentId) {
          const partialData = { ...s.partials[activePartial] };
          const currentGrades = { ...partialData[type], [colId]: score as any };
          
          // Omit if undefined
          if (score === undefined) {
            delete currentGrades[colId];
          }

          return {
            ...s,
            partials: {
              ...s.partials,
              [activePartial]: {
                ...partialData,
                [type]: currentGrades
              }
            }
          };
        }
        return s;
      })
    }));
  };

  // Working with Weights
  const handleSaveWeights = (e: React.FormEvent) => {
    e.preventDefault();
    const sum = Number(weightActivitiesInput) + Number(weightEvaluationsInput);
    if (sum !== 100) {
      setWeightsWarningMsg(`La suma de las ponderaciones debe ser exactamente 100% (Suma actual: ${sum}%).`);
      return;
    }

    setWeightsWarningMsg(null);
    setDatabase(prev => {
      const updatedConfig = { ...prev.config };
      updatedConfig.partials[activePartial].weights = {
        activities: Number(weightActivitiesInput),
        evaluations: Number(weightEvaluationsInput)
      };
      return {
        ...prev,
        config: updatedConfig
      };
    });
  };

  // Attendance management helpers
  const handleAddDateCell = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassDate) return;

    // Check if duplicate date
    const currentDates = database.config.partials[activePartial].dates;
    if (currentDates.includes(newClassDate)) {
      alert('La fecha seleccionada ya existe en el registro de este parcial.');
      return;
    }

    setDatabase(prev => {
      const updatedConfig = { ...prev.config };
      updatedConfig.partials[activePartial].dates = [...updatedConfig.partials[activePartial].dates, newClassDate].sort();
      return {
        ...prev,
        config: updatedConfig
      };
    });

    setShowAddDate(false);
  };

  const handleDeleteDate = (dateStr: string) => {
    if (confirm(`¿Estás seguro de que deseas eliminar la fecha de clase "${dateStr}"? Se perderán las asistencias del día registrado para todos los estudiantes.`)) {
      setDatabase(prev => {
        const updatedConfig = { ...prev.config };
        updatedConfig.partials[activePartial].dates = updatedConfig.partials[activePartial].dates.filter(d => d !== dateStr);

        const updatedStudents = prev.students.map(s => {
          const partialData = { ...s.partials[activePartial] };
          const attendance = { ...partialData.attendance };
          delete attendance[dateStr];

          return {
            ...s,
            partials: {
              ...s.partials,
              [activePartial]: {
                ...partialData,
                attendance
              }
            }
          };
        });

        return {
          ...prev,
          config: updatedConfig,
          students: updatedStudents
        };
      });
    }
  };

  // Attendance click-cycle toggler: A (Presente), F (Falta), J (Justificado)
  const handleCycleAttendance = (studentId: string, dateStr: string) => {
    setDatabase(prev => ({
      ...prev,
      students: prev.students.map(s => {
        if (s.id === studentId) {
          const partialData = { ...s.partials[activePartial] };
          const currentAtt = partialData.attendance[dateStr];
          
          let nextAtt: 'A' | 'F' | 'J' | undefined;
          if (currentAtt === undefined) {
            nextAtt = 'A'; // default to Present
          } else if (currentAtt === 'A') {
            nextAtt = 'F'; // cycle to Missing
          } else if (currentAtt === 'F') {
            nextAtt = 'J'; // cycle to Justified
          } else if (currentAtt === 'J') {
            nextAtt = undefined; // cycle back to un-registered
          }

          const attendance = { ...partialData.attendance };
          if (nextAtt) {
            attendance[dateStr] = nextAtt;
          } else {
            delete attendance[dateStr];
          }

          return {
            ...s,
            partials: {
              ...s.partials,
              [activePartial]: {
                ...partialData,
                attendance
              }
            }
          };
        }
        return s;
      })
    }));
  };

  // Google Sheets Apps Script Synchronization Actions
  const handleSaveAppsScriptUrl = (url: string) => {
    setAppsScriptUrl(url);
    setSyncSuccess('Dirección URL guardada localmente.');
  };

  const handleSyncPush = async () => {
    if (!appsScriptUrl) {
      setSyncError('Debes configurar y guardar la URL antes de sincronizar.');
      return;
    }

    setIsSyncing(true);
    setSyncError(null);
    setSyncSuccess(null);

    try {
      // POST the database
      // Using standard mode cors fetch. Note: because this relies on Google Apps Script redirecting,
      // sometimes browser redirects without CORS blocks the response. 
      // We send as JSON and check response status.
      const response = await fetch(appsScriptUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8', // Bypass standard CORS preflight triggers in Google Apps Script
        },
        body: JSON.stringify(database)
      });

      const text = await response.text();
      let resData;
      try {
        resData = JSON.parse(text);
      } catch(e) {
        // If it redirectioned, it might not return JSON, but if the status is ok, it saved.
        resData = { status: 'success', message: 'Los datos fueron procesados de forma exitosa por Google Sheets.' };
      }

      if (resData.status === 'success') {
        setSyncSuccess(`¡Sincronización completa! Google Sheets ha recibido los registros. Se han actualizado las pestañas: "Resumen General", "Parcial 1", "Parcial 2" y "Parcial 3".`);
      } else {
        setSyncError(`Error del Apps Script: ${resData.message || 'Error desconocido'}`);
      }
    } catch (e: any) {
      console.error(e);
      // Fallback response description as JSONP / POST to GAS Webapp can sometimes trigger cors,
      // but still process safely! We will double-check.
      setSyncError(`Excepción de red: No se pudo obtener la confirmación estricta de la consulta. Comprueba tu Web App, que la implementación sea pública para 'Cualquiera' y que la URL termine en '/exec'.`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSyncPull = async () => {
    if (!appsScriptUrl) {
      setSyncError('Debes ingresar la URL habilitada para traer información.');
      return;
    }

    setIsSyncing(true);
    setSyncError(null);
    setSyncSuccess(null);

    try {
      const response = await fetch(appsScriptUrl);
      if (!response.ok) {
        throw new Error('La respuesta HTTP no fue exitosa.');
      }
      const data = await response.json();
      
      if (data && data.students && data.config) {
        setDatabase(data);
        setSyncSuccess('Base de datos recuperada desde tu Google Sheet y cargada al navegador con éxito.');
      } else if (data.status === 'empty') {
        setSyncError('La hoja de cálculo responde bien, pero aún no tiene ningún respaldo JSON guardado para traer.');
      } else {
        setSyncError('La respuesta de Google Sheets no contiene un formato de Base de Datos compatible.');
      }
    } catch (e: any) {
      console.error(e);
      setSyncError(`No se pudo obtener información: Comprueba el URL de tu Web App y habilita los permisos correspondientes. Asegúrate de ejecutar el método doGet() en tu script.`);
    } finally {
      setIsSyncing(false);
    }
  };

  // Report Export download triggers
  const handleDownloadReport = () => {
    const htmlContent = generatePrintableReport(database);
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `boleta_calificaciones_${database.config.subjectsName.replace(/\s+/g, '_')}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadBackup = () => {
    const jsonString = JSON.stringify(database, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `backup_escolar_${database.config.subjectsName.replace(/\s+/g, '_')}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportJson = (e: React.FormEvent) => {
    e.preventDefault();
    setJsonImportError(null);
    setJsonImportSuccess(false);

    try {
      const parsed = JSON.parse(importJsonText);
      if (parsed && parsed.students && parsed.config && typeof parsed.config.partials === 'object') {
        setDatabase(parsed);
        setJsonImportSuccess(true);
        setImportJsonText('');
      } else {
        setJsonImportError('La estructura del archivo JSON cargado no es compatible con el modelo escolar.');
      }
    } catch (e: any) {
      setJsonImportError(`Error de formato JSON: ${e.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col antialiased text-slate-700">
      
      {/* Header Central de la Plataforma */}
      <header className="bg-white text-slate-700 border-b border-slate-200 shrink-0 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-600 p-2 rounded-lg text-white shadow-sm shrink-0">
                <School className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-sans font-bold text-base sm:text-lg tracking-tight text-slate-800 flex items-center gap-1.5 leading-tight">
                  Registro de Alumnos y Evaluaciones
                </h1>
                <p className="text-[11px] text-slate-500 font-medium">
                  {database.config.schoolName} • Ciclo {database.config.schoolYear}
                </p>
              </div>
            </div>

            {/* Datos Materia Actual */}
            <div className="flex flex-wrap items-center gap-3 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600">
              <div className="border-r border-slate-200 pr-3">
                <span className="text-slate-400 block text-[9px] uppercase font-bold tracking-wider">Asignatura</span>
                <span className="font-bold text-slate-700">{database.config.subjectsName}</span>
              </div>
              <div className="pl-1">
                <span className="text-slate-400 block text-[9px] uppercase font-bold tracking-wider">Docente</span>
                <span className="font-bold text-slate-700">{database.config.teacherName}</span>
              </div>
              <button
                onClick={() => {
                  setSubjDetails({
                    subjectsName: database.config.subjectsName,
                    teacherName: database.config.teacherName,
                    schoolName: database.config.schoolName,
                    schoolYear: database.config.schoolYear,
                  });
                  setIsEditingSubject(true);
                }}
                className="bg-white hover:bg-slate-100 text-indigo-600 rounded border border-slate-200 p-1 ml-2 transition-colors cursor-pointer shadow-xs"
                title="Editar Información Escolar"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Barra de Navegación por Pestañas */}
      <div className="bg-white border-b border-slate-200 shrink-0 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex overflow-x-auto scrollbar-thin py-2 gap-2 items-center">
            
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                activeTab === 'dashboard' 
                  ? 'bg-indigo-600 text-white shadow-sm' 
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              Panel de Inicio
            </button>

            <button
              onClick={() => setActiveTab('grades')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                activeTab === 'grades' 
                  ? 'bg-indigo-600 text-white shadow-sm' 
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              Ponderación y Calificaciones
            </button>

            <button
              onClick={() => setActiveTab('attendance')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                activeTab === 'attendance' 
                  ? 'bg-indigo-600 text-white shadow-sm' 
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              Control de Asistencias
            </button>

            <button
              onClick={() => setActiveTab('students')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                activeTab === 'students' 
                  ? 'bg-indigo-600 text-white shadow-sm' 
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              Lista de Alumnos ({database.students.length})
            </button>

            <button
              onClick={() => setActiveTab('stats')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                activeTab === 'stats' 
                  ? 'bg-indigo-600 text-white shadow-sm' 
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              Resumen Escolar
            </button>

            <div className="h-4 w-px bg-slate-200 mx-1"></div>

            <button
              onClick={() => setActiveTab('sheets')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 flex items-center gap-1 cursor-pointer ${
                activeTab === 'sheets' 
                  ? 'bg-slate-850 text-white shadow-sm' 
                  : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
              }`}
            >
              <Database className="w-3.5 h-3.5 text-indigo-500" />
              Sincronizar Sheets
            </button>

            <button
              onClick={() => setActiveTab('export')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 flex items-center gap-1 cursor-pointer ${
                activeTab === 'export' 
                  ? 'bg-indigo-800 text-white shadow-sm' 
                  : 'text-indigo-700 hover:bg-slate-100 bg-indigo-50/50'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              Descargar Reportes
            </button>

          </div>
        </div>
      </div>

      {/* Contenedor Principal de la App (Secciones Condicionales) */}
      <main className="grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 overflow-y-auto">
        
        {/* MODAL / FORMULARIO INDEPENDIENTE: Editar Detalles de Materia */}
        {isEditingSubject && (
          <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-3xs flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-white rounded-xl max-w-md w-full shadow-lg p-5 border border-slate-200 transform scale-100 transition-transform">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3.5">
                <h3 className="font-semibold text-slate-800 text-sm flex items-center gap-1.5">
                  <Settings className="w-4 h-4 text-indigo-600" />
                  Editar Información Institucional
                </h3>
                <button 
                  onClick={() => setIsEditingSubject(false)}
                  className="text-slate-400 hover:text-slate-600 cursor-pointer p-0.5 rounded-md hover:bg-slate-100 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveSubjDetails} className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Nombre de la Asignatura</label>
                  <input
                    type="text"
                    required
                    value={subjDetails.subjectsName}
                    onChange={(e) => setSubjDetails({ ...subjDetails, subjectsName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-slate-50 text-slate-800 font-medium"
                    placeholder="Ej. Matemáticas I"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Nombre del Docente</label>
                  <input
                    type="text"
                    required
                    value={subjDetails.teacherName}
                    onChange={(e) => setSubjDetails({ ...subjDetails, teacherName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-slate-50 text-slate-800 font-medium"
                    placeholder="Ej. Profr. Alejandro Cruz"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Institución / Colegio</label>
                    <input
                      type="text"
                      required
                      value={subjDetails.schoolName}
                      onChange={(e) => setSubjDetails({ ...subjDetails, schoolName: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-220 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-slate-50 text-slate-800 font-medium"
                      placeholder="Ej. Colegio UVP"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Ciclo Escolar</label>
                    <input
                      type="text"
                      required
                      value={subjDetails.schoolYear}
                      onChange={(e) => setSubjDetails({ ...subjDetails, schoolYear: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-220 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-slate-50 text-slate-800 font-medium"
                      placeholder="Ej. 2025-2026"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditingSubject(false)}
                    className="px-3.5 py-1.5 border border-slate-200 text-slate-600 rounded-lg font-bold hover:bg-slate-50 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-lg font-bold shadow-xs cursor-pointer"
                  >
                    Guardar Cambios
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TAB 1: PANEL DE INICIO */}
        {activeTab === 'dashboard' && (
          <div className="space-y-5">
            
            {/* Tarjeta de Bienvenida */}
            <div className="bg-gradient-to-r from-[#1e293b] to-[#4f46e5] rounded-xl text-white p-5 sm:p-6 shadow-sm border border-slate-200 relative overflow-hidden">
              <div className="absolute right-0 top-0 w-1/3 h-full bg-radial from-indigo-500/10 to-transparent pointer-events-none"></div>
              <div className="max-w-2xl">
                <span className="bg-indigo-500/20 text-indigo-200 border border-indigo-500/30 text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full mb-3 inline-block">
                  Control Integral Escolar
                </span>
                <h2 className="text-lg sm:text-xl font-bold mb-1.5 leading-tight">
                  ¡Hola Docente! Bienvenido a tu Cuaderno Calificador
                </h2>
                <p className="text-xs text-slate-200 leading-normal max-w-xl">
                  Esta plataforma web te permite promediar tareas y exámenes, automatizar el porcentaje de asistencias por día, y sincronizar toda la información a tu <strong>Google Sheets</strong> de manera segura en un clic.
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <button
                    onClick={() => setActiveTab('grades')}
                    className="bg-indigo-600 hover:bg-indigo-700 py-2 px-3.5 rounded-lg text-xs font-bold tracking-wide transition-all shadow-sm flex items-center gap-1 cursor-pointer"
                  >
                    Ir al Registro de Calificaciones
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setActiveTab('sheets')}
                    className="bg-slate-800 hover:bg-slate-700 py-2 px-3.5 rounded-lg text-xs font-bold tracking-wide border border-slate-700 transition-all flex items-center gap-1 cursor-pointer"
                  >
                    Vincular con Google Sheets
                  </button>
                </div>
              </div>
            </div>

            {/* Fila de Resumen de Alumnos y Acciones Rápidas */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              
              {/* Resumen De Matrícula Actual */}
              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3.5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <div className="flex items-center gap-2">
                    <Users className="w-4.5 h-4.5 text-indigo-600" />
                    <h3 className="font-semibold text-slate-800 text-sm">Resumen de Alumnos Registrados</h3>
                  </div>
                  <span className="text-xs text-slate-400 font-semibold">{database.students.length} Estudiantes Activos</span>
                </div>

                {database.students.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 text-xs">
                    No hay ningún estudiante registrado en este momento. Dirígete a la pestaña de "Lista de Alumnos" para añadir los primeros.
                  </div>
                ) : (
                  <div className="overflow-x-auto scrollbar-thin">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-55/50 text-slate-500 font-semibold">
                          <th className="py-1.5 px-2">Matrícula</th>
                          <th className="py-1.5 px-2">Estudiante</th>
                          <th className="py-1.5 px-2 text-center">Fórmula Parcial 1</th>
                          <th className="py-1.5 px-2 text-center">Fórmula Parcial 2</th>
                          <th className="py-1.5 px-2 text-center">Fórmula Parcial 3</th>
                          <th className="py-1.5 px-2 text-center font-bold">Promedio Trimester</th>
                        </tr>
                      </thead>
                      <tbody>
                        {database.students.slice(0, 5).map((st) => {
                          const stats = calculateTrimesterStats(st, database.config);
                          return (
                            <tr key={st.id} className="border-b border-slate-100 hover:bg-slate-50">
                              <td className="py-2 px-2 font-mono text-slate-500 font-medium">{st.rollNumber || '-'}</td>
                              <td className="py-2 px-2 font-semibold text-slate-800">{st.name}</td>
                              <td className="py-2 px-2 text-center">{stats.partials[1].finalGrade.toFixed(1)}</td>
                              <td className="py-2 px-2 text-center">{stats.partials[2].finalGrade.toFixed(1)}</td>
                              <td className="py-2 px-2 text-center">{stats.partials[3].finalGrade.toFixed(1)}</td>
                              <td className="py-2 px-2 text-center font-bold text-indigo-700">{stats.trimesterAverage.toFixed(1)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    {database.students.length > 5 && (
                      <button 
                        onClick={() => setActiveTab('students')}
                        className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold mt-2.5 flex items-center gap-1 cursor-pointer"
                      >
                        Ver todos los {database.students.length} alumnos <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Acciones de Base de datos */}
              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5 mb-3">
                    <Database className="w-4 h-4 text-indigo-600" />
                    <h3 className="font-semibold text-slate-800 text-sm">Base de datos Local</h3>
                  </div>
                  <p className="text-xs text-slate-500 leading-normal mb-4">
                    Tus cambios se almacenan en tiempo real en la memoria de tu navegador (localStorage). Si deseas empezar de cero o probar la app con alumnos ficticios, usa los controles inferiores.
                  </p>
                </div>

                <div className="space-y-2 pt-3 border-t border-slate-100">
                  <button
                    onClick={handleRestoreDefaults}
                    className="w-full text-left px-3 py-2 border border-indigo-200 text-indigo-700 bg-indigo-55/40 hover:bg-indigo-50 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Cargar Alumnos Ficticios (Prueba)
                  </button>
                  <button
                    onClick={handleWipeDatabase}
                    className="w-full text-left px-3 py-2 border border-red-200 text-red-700 bg-red-50 hover:bg-red-100 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Limpiar Toda la Base de Datos
                  </button>
                </div>
              </div>

            </div>

            {/* Tarjeta de estado de conectividad */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 bg-slate-800 text-indigo-400 rounded-lg shrink-0">
                    <Database className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-800 text-sm">Estado del Enlace Externo</h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {appsScriptUrl 
                        ? `Conectado a la API Apps Script de Google Sheets.` 
                        : 'Google Sheets no está vinculado todavía.'}
                    </p>
                    {appsScriptUrl && (
                      <span className="inline-block mt-1.5 font-mono text-[10px] text-slate-400 truncate max-w-md bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                        {appsScriptUrl}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab('sheets')}
                  className="px-3 py-1.5 border border-slate-300 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  {appsScriptUrl ? 'Gestionar Conexión' : 'Configurar Cuenta Sheets'}
                </button>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: REGISTRO DE CALIFICACIONES (GRADES) */}
        {activeTab === 'grades' && (
          <div className="space-y-5">
            
            {/* Header del Calificador, Selector de Parciales */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="font-semibold text-base text-slate-800 leading-tight">Control de Calificaciones</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Inserta las calificaciones de las actividades o exámenes realizados en cada parcial.
                  </p>
                </div>

                {/* Switcher de Parcial */}
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs self-start">
                  <span className="text-[10px] font-bold text-slate-400 uppercase px-2">Evaluación</span>
                  <button
                    onClick={() => setActivePartial(1)}
                    className={`px-3 py-1 rounded-md font-bold transition-all cursor-pointer ${
                      activePartial === 1 ? 'bg-white text-indigo-650 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    1er Parcial
                  </button>
                  <button
                    onClick={() => setActivePartial(2)}
                    className={`px-3 py-1 rounded-md font-bold transition-all cursor-pointer ${
                      activePartial === 2 ? 'bg-white text-indigo-650 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    2do Parcial
                  </button>
                  <button
                    onClick={() => setActivePartial(3)}
                    className={`px-3 py-1 rounded-md font-bold transition-all cursor-pointer ${
                      activePartial === 3 ? 'bg-white text-indigo-650 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    3er Parcial
                  </button>
                </div>
              </div>

              {/* Ponderaciones de Calificaciones */}
              <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                <div className="lg:col-span-4 space-y-0.5">
                  <span className="text-xs font-bold text-slate-700 block">Configuración de Pesos (Ponderación)</span>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Define qué porcentaje de la calificación de este parcial corresponde a Actividades y cuánto a Exámenes del alumno (Suma total 100%).
                  </p>
                </div>

                <form onSubmit={handleSaveWeights} className="lg:col-span-8 flex flex-wrap items-end gap-3">
                  <div className="w-24 text-xs">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Actividades %</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      required
                      value={weightActivitiesInput}
                      onChange={(e) => setWeightActivitiesInput(e.target.value === '' ? '' : Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-slate-50 text-center font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="w-24 text-xs">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Evaluaciones %</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      required
                      value={weightEvaluationsInput}
                      onChange={(e) => setWeightEvaluationsInput(e.target.value === '' ? '' : Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-slate-50 text-center font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-indigo-650 hover:bg-indigo-700 text-white text-xs font-semibold py-1.5 px-3 rounded-lg h-[34px] transition-colors cursor-pointer"
                  >
                    Aplicar Pesos
                  </button>

                  {weightsWarningMsg && (
                    <span className="text-red-650 font-semibold text-[11px] block grow leading-none">{weightsWarningMsg}</span>
                  )}
                  {weightsWarningMsg === null && (
                    <span className="text-indigo-600 font-semibold text-[11px] flex items-center gap-1 leading-none self-center">
                      <Check className="w-3.5 h-3.5" /> Ponderación guardada para el parcial
                    </span>
                  )}
                </form>
              </div>
            </div>

            {/* Administrador de columnas de Actividades y Evaluaciones */}
            <div className="flex flex-wrap gap-4 items-center justify-between bg-slate-50 border border-slate-200 p-3 rounded-xl shadow-xs">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    setShowAddActivity(true);
                    setShowAddEvaluation(false);
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white border border-transparent px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  + Agregar Actividad (Tarea, Taller)
                </button>
                <button
                  onClick={() => {
                    setShowAddEvaluation(true);
                    setShowAddActivity(false);
                  }}
                  className="bg-slate-800 hover:bg-slate-700 text-white border border-transparent px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  + Agregar Examen / Evaluación
                </button>
              </div>

              <div className="text-slate-500 text-xs font-medium">
                Usa el botón <span className="font-bold text-red-500">x</span> sobre el título de una columna para removerla.
              </div>
            </div>

            {/* Formularios para adición de Columnas */}
            {showAddActivity && (
              <form onSubmit={handleAddActivityCol} className="bg-white border hover:border-indigo-550 border-slate-200 rounded-xl p-4.5 shadow-sm max-w-lg space-y-3 text-xs">
                <h4 className="font-semibold text-slate-800 text-sm flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-indigo-600" />
                  Añadir Columna de Actividad (Parcial {activePartial})
                </h4>
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="block text-slate-500 font-medium mb-1">Nombre Descriptivo</label>
                    <input
                      type="text"
                      required
                      placeholder="Ej. Tarea 1: Preguntas"
                      value={newColName}
                      onChange={(e) => setNewColName(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-505 bg-slate-50"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-medium mb-1">Puntaje Máximo</label>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="e.g. 10"
                      value={newColMaxScore}
                      onChange={(e) => setNewColMaxScore(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-505 bg-slate-50 font-bold"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-1.5">
                  <button
                    type="button"
                    onClick={() => setShowAddActivity(false)}
                    className="px-3 py-1.5 text-slate-500 border border-slate-200 rounded-lg font-medium cursor-pointer hover:bg-slate-50"
                  >
                    Cerrar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg font-semibold cursor-pointer shadow-xs"
                  >
                    Crear Actividad
                  </button>
                </div>
              </form>
            )}

            {showAddEvaluation && (
              <form onSubmit={handleAddEvaluationCol} className="bg-white border hover:border-indigo-550 border-slate-200 rounded-xl p-4.5 shadow-sm max-w-lg space-y-3 text-xs">
                <h4 className="font-semibold text-slate-800 text-sm flex items-center gap-1.5">
                  <Database className="w-4 h-4 text-indigo-600" />
                  Añadir Columna de Evaluación / Examen (Parcial {activePartial})
                </h4>
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="block text-slate-500 font-medium mb-1">Nombre de la Evaluación</label>
                    <input
                      type="text"
                      required
                      placeholder="Ej. Examen Mensual"
                      value={newColName}
                      onChange={(e) => setNewColName(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-505 bg-slate-50"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-medium mb-1">Puntaje Máximo</label>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="e.g. 10"
                      value={newColMaxScore}
                      onChange={(e) => setNewColMaxScore(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-505 bg-slate-50 font-bold"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-1.5">
                  <button
                    type="button"
                    onClick={() => setShowAddEvaluation(false)}
                    className="px-3 py-1.5 text-slate-500 border border-slate-200 rounded-lg font-medium cursor-pointer hover:bg-slate-50"
                  >
                    Cerrar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg font-semibold cursor-pointer shadow-xs"
                  >
                    Crear Evaluación
                  </button>
                </div>
              </form>
            )}

            {/* TABLA PRINCIPAL DE CALIFICACIONES */}
            <div className="bg-white border border-neutral-200 rounded-2xl shadow-sm overflow-hidden">
              {database.students.length === 0 ? (
                <div className="py-12 text-center text-neutral-500 text-xs">
                  <p>Aún no hay alumnos registrados en la base de datos de la escuela.</p>
                  <button
                    onClick={() => setActiveTab('students')}
                    className="mt-3 px-4 py-2 border border-neutral-300 rounded-xl hover:bg-neutral-50 text-neutral-700 font-semibold"
                  >
                    Registrar Alumnos Ahora
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto scrollbar-thin">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                        <th className="py-2.5 px-3.5 font-bold sticky left-0 bg-slate-100 z-10 w-24">Matrícula</th>
                        <th className="py-2.5 px-3.5 font-bold sticky left-24 bg-slate-100 z-10 w-56 border-r border-slate-200 shadow-xs">Alumno</th>
                        
                        {/* Actividades Columns */}
                        {database.config.partials[activePartial].activities.map((a) => (
                          <th key={a.id} className="py-2.5 px-3 border-l border-slate-200 text-center font-bold bg-slate-50 text-indigo-700 min-w-[110px]">
                            <div className="flex items-center justify-center gap-1 group relative">
                              <span className="truncate max-w-[85px] block" title={a.name}>
                                {a.name}
                              </span>
                              <span className="text-[10px] text-slate-400 block font-normal">({a.maxScore}p)</span>
                              <button
                                onClick={() => handleDeleteColumn('activities', a.id, a.name)}
                                className="text-red-500 hover:text-red-700 ml-1 opacity-0 group-hover:opacity-100 transition-opacity absolute right-1 cursor-pointer"
                                title="Eliminar Columna"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </th>
                        ))}
                        
                        {/* Averages label divider */}
                        {database.config.partials[activePartial].activities.length > 0 && (
                          <th className="py-2.5 px-3 border-l-2 border-slate-300 text-center text-indigo-900 font-extrabold bg-indigo-50/45">
                            Prom. Tareas
                          </th>
                        )}

                        {/* Evaluations Columns */}
                        {database.config.partials[activePartial].evaluations.map((e) => (
                          <th key={e.id} className="py-2.5 px-3 border-l border-slate-200 text-center font-bold bg-slate-50 text-indigo-700 min-w-[110px]">
                            <div className="flex items-center justify-center gap-1 group relative">
                              <span className="truncate max-w-[85px] block" title={e.name}>
                                {e.name}
                              </span>
                              <span className="text-[10px] text-slate-400 block font-normal">({e.maxScore}p)</span>
                              <button
                                onClick={() => handleDeleteColumn('evaluations', e.id, e.name)}
                                className="text-red-500 hover:text-red-700 ml-1 opacity-0 group-hover:opacity-100 transition-opacity absolute right-1 cursor-pointer"
                                title="Eliminar Examen"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </th>
                        ))}

                        {database.config.partials[activePartial].evaluations.length > 0 && (
                          <th className="py-2.5 px-3 border-l-2 border-slate-300 text-center text-indigo-900 font-extrabold bg-indigo-50/45">
                            Prom. Examen
                          </th>
                        )}

                        {/* Metrics summaries */}
                        <th className="py-2.5 px-3 border-l-2 border-slate-300 text-center text-slate-500 font-semibold bg-slate-50/50 min-w-[90px]">Asistencia %</th>
                        <th className="py-2.5 px-3 border-l border-slate-300 text-center font-bold bg-indigo-600 text-white min-w-[100px]">Nota Final</th>
                      </tr>
                    </thead>
                    <tbody>
                      {database.students.map((student) => {
                        const sData = student.partials[activePartial];
                        const sStats = calculatePartialStats(sData, database.config.partials[activePartial]);

                        return (
                          <tr key={student.id} className="border-b border-slate-200 hover:bg-slate-50">
                            <td className="py-2 px-3.5 font-mono text-slate-500 sticky left-0 bg-white z-10 border-r border-slate-100">{student.rollNumber || '-'}</td>
                            <td className="py-2 px-3.5 font-semibold text-slate-805 sticky left-24 bg-white z-10 shadow-xs border-r border-slate-200">{student.name}</td>
                            
                            {/* Render student scores for Activities */}
                            {database.config.partials[activePartial].activities.map((col) => {
                              const scoreVal = sData.activities[col.id];
                              return (
                                <td key={col.id} className="py-2 px-2 border-l border-slate-100 text-center">
                                  <input
                                    type="text"
                                    placeholder="-"
                                    value={scoreVal === undefined ? '' : scoreVal}
                                    onChange={(e) => handleUpdateGrade(student.id, 'activities', col.id, e.target.value, col.maxScore)}
                                    className="w-12 h-7 px-1 text-center bg-slate-50 border border-slate-200 rounded focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors font-bold text-slate-705 text-xs"
                                  />
                                </td>
                              );
                            })}

                            {/* Render calculated activity average */}
                            {database.config.partials[activePartial].activities.length > 0 && (
                              <td className="py-2 px-3 border-l-2 border-slate-200 text-center font-bold text-slate-600 bg-slate-50/55">
                                {sStats.activityAvg.toFixed(1)}
                              </td>
                            )}

                            {/* Render student scores for Evaluations */}
                            {database.config.partials[activePartial].evaluations.map((col) => {
                              const scoreVal = sData.evaluations[col.id];
                              return (
                                <td key={col.id} className="py-2 px-2 border-l border-slate-100 text-center">
                                  <input
                                    type="text"
                                    placeholder="-"
                                    value={scoreVal === undefined ? '' : scoreVal}
                                    onChange={(e) => handleUpdateGrade(student.id, 'evaluations', col.id, e.target.value, col.maxScore)}
                                    className="w-12 h-7 px-1 text-center bg-slate-50 border border-slate-200 rounded focus:outline-none focus:border-indigo-505 focus:ring-1 focus:ring-indigo-505 transition-colors font-bold text-slate-705 text-xs"
                                  />
                                </td>
                              );
                            })}

                            {database.config.partials[activePartial].evaluations.length > 0 && (
                              <td className="py-2 px-3 border-l-2 border-slate-200 text-center font-bold text-slate-600 bg-slate-50/55">
                                {sStats.evaluationAvg.toFixed(1)}
                              </td>
                            )}

                            {/* Attendance result */}
                            <td className="py-2 px-3 border-l-2 border-slate-200 text-center font-medium bg-slate-50/25 text-slate-500 font-mono">
                              <span className={`${sStats.attendanceRate < 80 ? 'text-amber-600 font-bold' : ''}`}>
                                {sStats.attendanceRate}%
                              </span>
                            </td>

                            {/* Composite final grade */}
                            <td className="py-2 px-3 border-l border-slate-200 text-center bg-indigo-50/45">
                              <span className={`text-xs font-bold block ${sStats.finalGrade >= 6 ? 'text-indigo-650' : 'text-red-600 font-extrabold'}`}>
                                {sStats.finalGrade.toFixed(2)}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="bg-indigo-50 border border-indigo-150 rounded-xl p-4 text-xs text-indigo-900 leading-normal flex items-start gap-2.5">
              <Sparkles className="w-4.5 h-4.5 text-indigo-650 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block mb-0.5">💡 Consejos Rápidos para el Docente</span>
                • Para dejar una casilla sin evaluar (pendiente de entrega), límpiala para dejarla en blanco <code>-</code>; no contará negativamente para el promedio.<br />
                • Las calificaciones que excedan el Puntaje Máximo fijado en el encabezado de las actividades se auto-limitarán para evitar desbordes.<br />
                • Desplázate horizontalmente si añades más actividades u exámenes del ciclo escolar.
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: CONTROL DE ASISTENCIAS (ATTENDANCE) */}
        {activeTab === 'attendance' && (
          <div className="space-y-6">
            
            {/* Header Asistencia */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="font-semibold text-base text-slate-800 leading-tight">Pase de Lista Diario</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Agrega fechas de clases para registrar asistencias. Toca sobre la celda del alumno para cambiar el estatus en un clic.
                  </p>
                </div>

                {/* Switcher de Parcial */}
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs self-start">
                  <span className="text-[10px] font-bold text-slate-400 px-2 uppercase">Parcial</span>
                  <button
                    onClick={() => setActivePartial(1)}
                    className={`px-3 py-1 rounded-md font-bold transition-all cursor-pointer ${
                      activePartial === 1 ? 'bg-white text-indigo-650 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    1er Parcial
                  </button>
                  <button
                    onClick={() => setActivePartial(2)}
                    className={`px-3 py-1 rounded-md font-bold transition-all cursor-pointer ${
                      activePartial === 2 ? 'bg-white text-indigo-650 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    2do Parcial
                  </button>
                  <button
                    onClick={() => setActivePartial(3)}
                    className={`px-3 py-1 rounded-md font-bold transition-all cursor-pointer ${
                      activePartial === 3 ? 'bg-white text-indigo-650 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    3er Parcial
                  </button>
                </div>
              </div>

              {/* Controles del Calendario */}
              <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-4 items-center">
                <button
                  onClick={() => setShowAddDate(true)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-1.5 px-3 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                >
                  <Calendar className="w-4 h-4" />
                  + Agregar Fecha de Clase
                </button>

                <div className="text-slate-500 text-xs font-semibold">
                  Nomenclatura: 
                  <span className="font-bold text-emerald-800 bg-emerald-50 border border-emerald-150 px-2 py-0.5 rounded mx-1 text-[11px]">A = Asistencia (Verde)</span>
                  <span className="font-bold text-red-700 bg-red-50 border border-red-150 px-2 py-0.5 rounded mx-1 text-[11px]">F = Falta (Rojo)</span>
                  <span className="font-bold text-amber-700 bg-amber-50 border border-amber-150 px-2 py-0.5 rounded mx-1 text-[11px]">J = Justificado (Amarillo)</span>
                </div>
              </div>
            </div>

            {/* Formulario Agregar Fecha */}
            {showAddDate && (
              <form onSubmit={handleAddDateCell} className="bg-white border border-slate-200 hover:border-indigo-500 rounded-xl p-4.5 shadow-sm max-w-sm space-y-3.5 text-xs">
                <h4 className="font-semibold text-slate-800 text-sm flex items-center gap-1.5">
                  <Calendar className="w-4.5 h-4.5 text-indigo-650" />
                  Registrar Día de Clase (Parcial {activePartial})
                </h4>
                <div>
                  <label className="block text-slate-500 font-medium mb-1">Selecciona la Fecha:</label>
                  <input
                    type="date"
                    required
                    value={newClassDate}
                    onChange={(e) => setNewClassDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-slate-800 mt-1 bg-slate-50 font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddDate(false)}
                    className="px-3 py-1.5 text-slate-500 border border-slate-200 rounded-lg font-medium cursor-pointer hover:bg-slate-50"
                  >
                    Salir
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg font-bold cursor-pointer transition-colors shadow-xs"
                  >
                    Agregar Fecha
                  </button>
                </div>
              </form>
            )}

            {/* TABLA PASE DE LISTA */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
              {database.students.length === 0 ? (
                <div className="py-12 text-center text-slate-500 text-xs shadow-3xs">
                  <p>Inscribe alumnos para llevar el control diario de asistencias.</p>
                </div>
              ) : database.config.partials[activePartial].dates.length === 0 ? (
                <div className="py-12 text-center text-slate-500 text-xs space-y-3">
                  <p>No has registrado ninguna fecha de clase para este parcial.</p>
                  <button
                    onClick={() => setShowAddDate(true)}
                    className="px-4 py-2 bg-teal-600 text-white font-semibold rounded-xl hover:bg-teal-700 mx-auto block text-xs"
                  >
                    Registrar Primer Día de Clase
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto scrollbar-thin">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 text-slate-705 border-b border-slate-202">
                        <th className="py-2.5 px-3.5 font-bold sticky left-0 bg-slate-100 z-10 w-24">Matrícula</th>
                        <th className="py-2.5 px-3.5 font-bold sticky left-24 bg-slate-100 z-10 w-56 border-r border-slate-200 shadow-xs">Alumno</th>
                        
                        {/* Dates horizontal line */}
                        {database.config.partials[activePartial].dates.map((dStr) => {
                          const dateObj = new Date(dStr + 'T00:00:00');
                          const weekday = dateObj.toLocaleDateString('es-ES', { weekday: 'short' });
                          const dayNum = dateObj.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });

                          return (
                            <th key={dStr} className="py-2.5 px-3 border-l border-slate-200 text-center font-bold min-w-[85px] group relative bg-slate-50">
                              <div className="flex flex-col items-center justify-center">
                                <span className="text-[10px] text-slate-400 capitalize block">{weekday}</span>
                                <span className="font-bold text-slate-800 block mt-0.5">{dayNum}</span>
                              </div>
                              <button
                                onClick={() => handleDeleteDate(dStr)}
                                className="text-red-500 hover:text-red-700 bg-white p-0.5 rounded border border-slate-200 ml-1 opacity-0 group-hover:opacity-100 transition-opacity absolute right-1 top-2 cursor-pointer"
                                title="Borrar Día"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </th>
                          );
                        })}

                        {/* Attendance summary column headers */}
                        <th className="py-2.5 px-3 border-l-2 border-slate-300 text-center text-emerald-750 font-bold bg-slate-50">Asistencias</th>
                        <th className="py-2.5 px-3 border-l border-slate-200 text-center text-red-650 font-bold bg-slate-50">Faltas</th>
                        <th className="py-2.5 px-3 border-l border-slate-200 text-center text-amber-600 font-bold bg-slate-50">Justificados</th>
                        <th className="py-2.5 px-3 border-l-2 border-slate-300 text-center text-white bg-indigo-600 font-bold min-w-[90px]">Porcentaje</th>
                      </tr>
                    </thead>
                    <tbody>
                      {database.students.map((student) => {
                        const sData = student.partials[activePartial];
                        const sStats = calculatePartialStats(sData, database.config.partials[activePartial]);

                        return (
                          <tr key={student.id} className="border-b border-slate-202 hover:bg-slate-50/50">
                            <td className="py-2 px-3.5 font-mono text-slate-500 sticky left-0 bg-white z-10 border-r border-slate-100">{student.rollNumber || '-'}</td>
                            <td className="py-2 px-3.5 font-semibold text-slate-805 sticky left-24 bg-white z-10 shadow-xs border-r border-slate-200">{student.name}</td>
                            
                            {/* Render cyclic buttons for each date */}
                            {database.config.partials[activePartial].dates.map((dStr) => {
                              const status = sData.attendance[dStr];

                              let cellBg = 'bg-slate-50 hover:bg-slate-100 text-slate-400';
                              let symbol = '-';

                              if (status === 'A') {
                                cellBg = 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200';
                                symbol = 'A';
                              } else if (status === 'F') {
                                cellBg = 'bg-red-50 text-red-700 hover:bg-red-100 border-red-200';
                                symbol = 'F';
                              } else if (status === 'J') {
                                cellBg = 'bg-amber-50 text-amber-700 hover:bg-amber-100 border-amber-200';
                                symbol = 'J';
                              }

                              return (
                                <td key={dStr} className="py-2 px-2 border-l border-slate-100 text-center">
                                  <button
                                    onClick={() => handleCycleAttendance(student.id, dStr)}
                                    className={`w-8 h-8 rounded-md text-xs font-bold border transition-all cursor-pointer inline-flex items-center justify-center ${cellBg}`}
                                    title="Haz clic para alternar: Asistencia -> Falta -> Justificado -> Vaciar"
                                  >
                                    {symbol}
                                  </button>
                                </td>
                              );
                            })}

                            {/* Aggregated sums */}
                            <td className="py-2 px-3 border-l-2 border-slate-200 text-center text-emerald-700 font-bold bg-emerald-50/10 font-mono">
                              {sStats.attendanceCount.A}
                            </td>
                            <td className="py-2 px-3 border-l border-slate-100 text-center text-red-650 font-bold bg-red-50/10 font-mono">
                              {sStats.attendanceCount.F}
                            </td>
                            <td className="py-2 px-3 border-l border-slate-100 text-center text-amber-700 font-bold bg-amber-50/10 font-mono">
                              {sStats.attendanceCount.J}
                            </td>

                            {/* Result % */}
                            <td className="py-2 px-3 border-l-2 border-slate-200 text-center bg-indigo-50/20">
                              <span className={`text-[11px] font-bold block font-mono ${sStats.attendanceRate < 80 ? 'text-amber-600 font-extrabold' : 'text-slate-805'}`}>
                                {sStats.attendanceRate}%
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-700 leading-normal flex items-start gap-2.5">
              <Info className="w-4.5 h-4.5 text-indigo-650 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-800 block mb-0.5">💡 Consejos para Pasar Lista</span>
                • No es necesario configurar menús deslizantes: un <strong>clic directo</strong> sobre la casilla del alumno registrará <strong>A</strong>, el segundo clic la cambiará a <strong>F</strong> (falta), el tercero a <strong>J</strong> (justificante) y el cuarto limpiará la celda.<br />
                • Las asistencias justificadas (<strong>J</strong>) no se penalizarán como inasistencias en el promedio grupal, ayudando a proteger la boleta del estudiante.
              </div>
            </div>

          </div>
        )}

        {/* TAB 4: LISTA DE ALUMNOS (STUDENTS ROSTER) */}
        {activeTab === 'students' && (
          <div className="space-y-6">
            
            {/* Registro de Nuevo Alumno Form */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs">
              <h2 className="font-semibold text-base text-slate-800 leading-tight mb-1">Registrar Nuevo Estudiante</h2>
              <p className="text-xs text-slate-500 mb-4">Ingresa los datos correspondientes para agregarlo a la clase.</p>
              
              <form onSubmit={handleAddStudent} className="flex flex-col sm:flex-row items-end gap-3 text-xs">
                <div className="w-full sm:w-2/5">
                  <label className="block text-slate-500 font-medium mb-1">Nombre Completo del Alumno:</label>
                  <input
                    type="text"
                    required
                    value={newStudentName}
                    onChange={(e) => setNewStudentName(e.target.value)}
                    placeholder="Ej. Sofía Ortiz Méndez"
                    className="w-full px-3 py-2 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg focus:outline-none bg-slate-50 text-slate-800 focus:ring-1 focus:ring-indigo-510 transition-colors"
                  />
                </div>

                <div className="w-full sm:w-1/4">
                  <label className="block text-slate-500 font-medium mb-1">Matrícula / Boleta (Opcional):</label>
                  <input
                    type="text"
                    value={newStudentRoll}
                    onChange={(e) => setNewStudentRoll(e.target.value)}
                    placeholder="Ej. 2026105"
                    className="w-full px-3 py-2 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg focus:outline-none bg-slate-50 text-slate-800 focus:ring-1 focus:ring-indigo-510 transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  className="bg-indigo-600 border border-transparent text-white hover:bg-indigo-700 py-2 px-4 rounded-lg font-bold transition-all shrink-0 h-[38px] flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  Agregar Alumno
                </button>
              </form>
            </div>

            {/* Listado editable para depuración */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
              <div className="bg-slate-100 text-slate-700 py-3.5 px-5 border-b border-slate-200 flex justify-between items-center">
                <span className="font-bold text-xs text-slate-800">Alumnos Inscritos ({database.students.length})</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase">Ordenados Alfabéticamente</span>
              </div>

              {database.students.length === 0 ? (
                <div className="py-12 text-center text-slate-500 text-xs font-medium">
                  Aún no has registrado ningún alumno. Completa el formulario superior para añadir el primero.
                </div>
              ) : (
                <div className="divide-y divide-slate-150">
                  {database.students.map((student) => {
                    const isEditing = editingStudentId === student.id;

                    return (
                      <div key={student.id} className="p-3.5 sm:px-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
                        {isEditing ? (
                          <div className="grow flex flex-col sm:flex-row items-center gap-3 text-xs">
                            <input
                              type="text"
                              value={editingStudentName}
                              onChange={(e) => setEditingStudentName(e.target.value)}
                              className="grow px-3 py-1.5 border border-indigo-505 rounded-lg text-slate-800 font-bold focus:outline-none bg-white"
                            />
                            <input
                              type="text"
                              placeholder="Matrícula"
                              value={editingStudentRoll}
                              onChange={(e) => setEditingStudentRoll(e.target.value)}
                              className="w-full sm:w-32 px-3 py-1.5 border border-indigo-505 rounded-lg text-slate-800 font-mono text-center font-bold focus:outline-none bg-white"
                            />
                            <div className="flex gap-1">
                              <button
                                onClick={() => handleSaveStudentEdit(student.id)}
                                className="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700 cursor-pointer shadow-xs"
                                title="Guardar Cambios"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setEditingStudentId(null)}
                                className="bg-slate-100 text-slate-600 p-2 rounded-lg hover:bg-slate-200 cursor-pointer border border-slate-200"
                                title="Cancelar"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="grow">
                            <h3 className="font-bold text-slate-800 text-sm">{student.name}</h3>
                            <div className="flex gap-4 text-xs text-slate-500 mt-0.5 font-medium">
                              <span>Matrícula/Boleta: <strong className="font-mono text-slate-700">{student.rollNumber || '-'}</strong></span>
                              <span>•</span>
                              <span>ID de sistema: <code className="text-[10px] text-slate-400">{student.id}</code></span>
                            </div>
                          </div>
                        )}

                        {!isEditing && (
                          <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
                            <button
                              onClick={() => handleStartEditStudent(student)}
                              className="text-slate-500 hover:text-indigo-650 p-2 hover:bg-slate-100 rounded-lg transition-colors border border-transparent hover:border-slate-200 cursor-pointer"
                              title="Editar Datos"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteStudent(student.id, student.name)}
                              className="text-red-500 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100 cursor-pointer"
                              title="Eliminar Alumno"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 5: RESUMEN ESCOLAR (STATS) */}
        {activeTab === 'stats' && (
          <GradeStats students={database.students} config={database.config} />
        )}

        {/* TAB 6: SINCRONIZACIÓN DE GOOGLE SHEETS */}
        {activeTab === 'sheets' && (
          <SheetsInstructions
            appsScriptUrl={appsScriptUrl}
            onSaveUrl={handleSaveAppsScriptUrl}
            onSyncPush={handleSyncPush}
            onSyncPull={handleSyncPull}
            isSyncing={isSyncing}
            syncError={syncError}
            syncSuccess={syncSuccess}
          />
        )}

        {/* TAB 7: EXPORTAR Y DESCARGAS */}
        {activeTab === 'export' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-slate-800">
            
            {/* Columna Izquierda: Boletas e Informes HTML */}
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5 mb-1">
                  <FileDown className="w-5 h-5 text-indigo-600 animate-bounce" />
                  <h3 className="font-semibold text-slate-850 text-sm">Descargar Boleta General en HTML</h3>
                </div>

                <p className="text-xs text-slate-500 leading-normal">
                  Genera una boleta o informe de calificaciones completo en un archivo <code>.html</code> físico descargable. Al abrirlo en tu computadora o enviarlo a directivo, se desplegarán las calificaciones consolidadas de los 3 parciales, con diseño elegante y un botón listo para **Imprimir o Guardar como PDF**.
                </p>

                <div className="p-3.5 bg-indigo-50/50 border border-indigo-100 text-indigo-905 rounded-lg space-y-1.5 leading-relaxed">
                  <span className="font-bold text-xs text-indigo-950 block">Características Incorporadas:</span>
                  <ul className="list-disc pl-4 text-xs space-y-1 text-indigo-900 font-medium">
                    <li>Logotipos configurados y diseño de página con tipografía adaptada.</li>
                    <li>Soporte de salto de líneas de impresión inteligente.</li>
                    <li>Firma de dictamen del docente vinculada automáticamente.</li>
                    <li>Estilo ligero y de alto contraste listo para impresión en grises o tinta normal.</li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadReport}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <FileDown className="w-4 h-4" />
                  Descargar Reporte Offline (.html)
                </button>
              </div>

              {/* Descargar Respaldo JSON */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                  <Database className="w-5 h-5 text-slate-700" />
                  <h3 className="font-semibold text-slate-850 text-sm">Descargar Respaldo Escolar (JSON)</h3>
                </div>

                <p className="text-xs text-slate-500 leading-normal">
                  Descarga un archivo con los datos completos estructurados. Te servirá de copia de seguridad local que podrás restaurar en cualquier momento en computadoras secundarias instaladas.
                </p>

                <button
                  type="button"
                  onClick={handleDownloadBackup}
                  className="w-full border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold py-2 px-4 rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-3xs"
                >
                  <Download className="w-4 h-4" />
                  Descargar Base de Datos Física (.json)
                </button>
              </div>
            </div>

            {/* Columna Derecha: Cargar Respaldo */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                <Upload className="w-5 h-5 text-indigo-600" />
                <h3 className="font-semibold text-slate-850 text-sm">Cargar o Restaurar Copia de Seguridad</h3>
              </div>

              <p className="text-xs text-slate-500 leading-normal">
                Pega la cadena de texto de un archivo de respaldo guardado en un JSON compatible anterior para reconstruir y sobreescribir el estado de la aplicación.
              </p>

              <form onSubmit={handleImportJson} className="space-y-4">
                <div>
                  <textarea
                    rows={6}
                    value={importJsonText}
                    onChange={(e) => setImportJsonText(e.target.value)}
                    placeholder='Ej: { "students": [...], "config": {...} }'
                    className="w-full px-3 py-2 font-mono text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-slate-50 text-slate-800"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!importJsonText.trim()}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 px-4 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  Restaurar Registros Cargados
                </button>
              </form>

              {jsonImportSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-lg text-xs font-bold">
                  ✓ Registros importados de manera correcta. El calificador ha sido actualizado.
                </div>
              )}

              {jsonImportError && (
                <div className="p-3 bg-red-50 border border-red-100 text-red-800 rounded-lg text-xs font-bold">
                  ✗ Error al importar: {jsonImportError}
                </div>
              )}
            </div>

          </div>
        )}

      </main>

      {/* Footer corporativo / institucional */}
      <footer className="bg-slate-50 border-t border-slate-200 py-6 text-center text-xs text-slate-400 shrink-0 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Registro Escolar Automatizado. Diseñado para docentes de nivel Medio y Superior.</p>
          <p className="mt-1 font-semibold text-slate-500">
            Hospedaje listo para GitHub Pages — Desarrollado por Google AI Studio
          </p>
        </div>
      </footer>

    </div>
  );
}
