/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { getAppsScriptCode } from '../utils';
import { Copy, Check, ExternalLink, HelpCircle, Save, CheckCircle2, ChevronRight, FileSpreadsheet, Download } from 'lucide-react';

interface SheetsInstructionsProps {
  appsScriptUrl: string;
  onSaveUrl: (url: string) => void;
  onSyncPush: () => Promise<void>;
  onSyncPull: () => Promise<void>;
  isSyncing: boolean;
  syncError: string | null;
  syncSuccess: string | null;
}

export function SheetsInstructions({
  appsScriptUrl,
  onSaveUrl,
  onSyncPush,
  onSyncPull,
  isSyncing,
  syncError,
  syncSuccess
}: SheetsInstructionsProps) {
  const [urlInput, setUrlInput] = useState(appsScriptUrl);
  const [copied, setCopied] = useState(false);
  const code = getAppsScriptCode();

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCode = () => {
    const blob = new Blob([code], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Codigo.gs';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveUrl(urlInput.trim());
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-neutral-800">
      {/* Columna Izquierda: Configuración de la Conexión */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-white rounded-xl border border-neutral-200 p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-teal-50 text-teal-600 p-2.5 rounded-lg">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-semibold text-lg text-neutral-900">Enlace con Google Sheets</h2>
              <p className="text-xs text-neutral-500">Centraliza registros utilizando Apps Script</p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                URL de la Web App de Apps Script:
              </label>
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-neutral-50 placeholder:text-neutral-400"
              />
              <p className="text-xs text-neutral-400 mt-1">
                La URL generada al implementar como aplicación web ejecutable en Google Apps Script.
              </p>
            </div>

            <button
              type="submit"
              disabled={urlInput.trim() === appsScriptUrl && appsScriptUrl !== ''}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white py-2 px-4 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:bg-neutral-200 disabled:text-neutral-400 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              Guardar URL de Enlace
            </button>
          </form>

          {appsScriptUrl && (
            <div className="mt-6 pt-6 border-t border-neutral-100 flex flex-col gap-3">
              <span className="text-xs font-semibold uppercase text-neutral-400 tracking-wider">Acciones de Sincronización</span>
              
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={onSyncPush}
                  disabled={isSyncing}
                  className="bg-neutral-900 text-white text-sm font-medium py-2.5 px-4 rounded-lg hover:bg-neutral-800 transition-colors disabled:opacity-50"
                >
                  {isSyncing ? 'Sincronizando...' : 'Enviar a Sheets'}
                </button>
                <button
                  onClick={onSyncPull}
                  disabled={isSyncing}
                  className="border border-neutral-300 text-neutral-700 text-sm font-medium py-2.5 px-4 rounded-lg hover:bg-neutral-50 transition-colors disabled:opacity-50"
                >
                  {isSyncing ? 'Sincronizando...' : 'Traer de Sheets'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Feedback de Sincronización */}
        {(syncSuccess || syncError || isSyncing) && (
          <div className="bg-white rounded-xl border border-neutral-200 p-5 shadow-sm space-y-2">
            <h3 className="text-xs font-semibold uppercase text-neutral-400 tracking-wider">Estado de Conexión</h3>
            {isSyncing && (
              <div className="flex items-center gap-3 text-neutral-600 text-sm">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-teal-500 border-t-transparent"></div>
                <span>Conectando con Google Apps Script... por favor espera.</span>
              </div>
            )}
            {syncSuccess && (
              <div className="flex items-start gap-2.5 text-teal-800 bg-teal-50 p-3 rounded-lg text-xs leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block mb-0.5">Sincronización Exitosa</span>
                  <span>{syncSuccess}</span>
                </div>
              </div>
            )}
            {syncError && (
              <div className="flex items-start gap-2.5 text-red-800 bg-red-50 p-3 rounded-lg text-xs leading-relaxed">
                <HelpCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block mb-0.5">Fallo de Comunicación</span>
                  <span>{syncError}</span>
                  <p className="mt-1.5 opacity-85">
                    Asegúrate de que la Web App fue implementada con acceso configurado para "Cualquiera" (Anyone) y que tu navegador permite solicitudes CORS externas.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 text-xs text-amber-900 space-y-2 leading-relaxed">
          <span className="font-semibold text-amber-950 flex items-center gap-1.5">
            💡 Nota para GitHub Pages:
          </span>
          <p>
            Dado que alojarás esta web app en <strong>GitHub Pages</strong>, toda la comunicación se ejecuta directo desde el navegador del cliente. Este flujo mediante Apps Script es el ideal porque elimina la necesidad de configurar servidores intermediarios u bases de datos de pago.
          </p>
        </div>
      </div>

      {/* Columna Derecha: Paso a Paso e Instrucciones */}
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-white rounded-xl border border-neutral-200 p-6 shadow-sm space-y-6">
          <h2 className="font-semibold text-lg text-neutral-900 flex items-center gap-2 border-b border-neutral-100 pb-3">
            Guía Paso a Paso para Conectar Google Sheets
          </h2>

          <div className="relative border-l border-neutral-200 pl-6 ml-3 space-y-6">
            <div className="relative">
              <span className="absolute -left-[35px] top-0 bg-teal-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold leading-none">1</span>
              <h3 className="font-medium text-neutral-900 text-sm">Crear un Google Sheet</h3>
              <p className="text-xs text-neutral-500 mt-1">
                Abre tu cuenta de Google Drive, crea una nueva hoja de cálculo llamada <strong>Registro de Alumnos</strong> (o el nombre que gustes) y copia su enlace.
              </p>
            </div>

            <div className="relative">
              <span className="absolute -left-[35px] top-0 bg-teal-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold leading-none">2</span>
              <h3 className="font-medium text-neutral-900 text-sm">Abrir el Editor de Apps Script</h3>
              <p className="text-xs text-neutral-500 mt-1">
                Dentro de tu hoja de cálculo, haz clic en el menú superior: <strong>Extensiones (Extensions)</strong> &gt; <strong>Apps Script</strong>. Se abrirá una nueva pestaña.
              </p>
            </div>

            <div className="relative">
              <span className="absolute -left-[35px] top-0 bg-teal-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold leading-none">3</span>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-100 pb-2 mb-2">
                <h3 className="font-medium text-neutral-900 text-sm">Pegar el Código Sincronizador</h3>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="text-xs flex items-center gap-1.5 text-teal-600 hover:text-teal-700 font-medium py-1 px-2.5 bg-teal-50 hover:bg-teal-100 rounded transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? '¡Copiado!' : 'Copiar Código'}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadCode}
                    className="text-xs flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 font-medium py-1 px-2.5 bg-indigo-50 hover:bg-indigo-100 rounded transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Descargar Código .gs
                  </button>
                </div>
              </div>
              <p className="text-xs text-neutral-500 mt-1">
                Borra cualquier código existente en el archivo <code>Código.gs</code> y pega el bloque generador. Este script procesará solicitudes de sincronización de la applet y generará 4 pestañas de reportes automáticos en tus Sheets de forma instantánea.
              </p>
            </div>

            <div className="relative">
              <span className="absolute -left-[35px] top-0 bg-teal-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold leading-none">4</span>
              <h3 className="font-medium text-neutral-900 text-sm">Implementar como "Aplicación Web" (Crucial)</h3>
              <p className="text-xs text-neutral-500 mt-1 leading-normal">
                Haz clic en el botón superior derecho: <strong>Implementar (Deploy)</strong> &gt; <strong>Nueva implementación (New deployment)</strong>.<br />
                En tipo de implementación, pulsa el ícono de engranaje y selecciona <strong>Aplicación Web (Web App)</strong>.<br />
                Ajusta las siguientes configuraciones obligatorias:<br />
                • <strong>Ejecutar como (Execute as):</strong> <u>Yo (Tu correo electrónico)</u><br />
                • <strong>Quién tiene acceso (Who has access):</strong> <u>Cualquiera (Anyone)</u>
              </p>
            </div>

            <div className="relative">
              <span className="absolute -left-[35px] top-0 bg-teal-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold leading-none">5</span>
              <h3 className="font-medium text-neutral-900 text-sm">Otorgar Permisos de Ejecución</h3>
              <p className="text-xs text-neutral-500 mt-1">
                Haz clic en implementar de nuevo. Google te pedirá "Autorizar acceso". Haz clic en <strong>Autorizar acceso</strong>, selecciona tu cuenta, luego haz clic en "Configuración Avanzada" (Advanced) en la parte inferior de la ventana, y selecciona <strong>Ir a Proyecto (no seguro)</strong>. Pulsa "Permitir" (Allow).
              </p>
            </div>

            <div className="relative">
              <span className="absolute -left-[35px] top-0 bg-teal-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold leading-none">6</span>
              <h3 className="font-medium text-neutral-900 text-sm">Pegar la URL del Ejecutable</h3>
              <p className="text-xs text-neutral-500 mt-1">
                Copia la <strong>URL de la Aplicación Web</strong> generada al final del paso. Regresa a esta app web (o tu versión hospedada en GitHub) y pégala en el recuadro a la izquierda para conectar tu base de datos de manera definitiva.
              </p>
            </div>
          </div>
        </div>

        {/* Bloque de Código Acordeón */}
        <div className="bg-neutral-900 rounded-xl border border-neutral-800 p-5 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase text-neutral-400 tracking-wider">Vista Previa de Código.gs</span>
            <span className="font-mono text-[10px] text-neutral-500">Google Apps Script</span>
          </div>
          <div className="max-h-[220px] overflow-y-auto scrollbar-thin bg-neutral-950 p-4 rounded-lg font-mono text-xs text-neutral-300 whitespace-pre scrollbar-thumb-neutral-800">
            {code}
          </div>
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-neutral-900 to-transparent h-12 flex items-end justify-center pb-2 pointer-events-none">
            <span className="text-[10px] text-neutral-400 font-semibold bg-neutral-900 px-3 py-1 rounded-full border border-neutral-800">Desliza para ver más</span>
          </div>
        </div>
      </div>
    </div>
  );
}
