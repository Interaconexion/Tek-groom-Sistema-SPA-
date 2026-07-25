/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState, useEffect } from 'react';
import { Appointment, Client, Service, Pet } from '../types';
import { Sparkles, DollarSign, Users, AlertOctagon, HeartHandshake, TrendingUp, HelpCircle, FileSpreadsheet, Cloud, RefreshCw, LogOut, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react';
import { MIN_DEPOSIT_PERCENT } from '../data/initialData';
import { googleSignIn, logoutGoogle, createAndPopulateSpreadsheet, getCachedToken, getCachedUser, initGoogleAuth, listBackupsInDrive, restoreFromSpreadsheet } from '../lib/googleBackup';

interface AdminDashboardProps {
  appointments: Appointment[];
  clients: Client[];
  services: Service[];
  onNavigateToView: (view: string) => void;
  onRestoreData?: (data: { clients: Client[]; appointments: Appointment[]; services: Service[] }) => void;
}

export default function AdminDashboard({
  appointments,
  clients,
  services,
  onNavigateToView,
  onRestoreData
}: AdminDashboardProps) {

  // Google Sheets Backup States
  const [googleUser, setGoogleUser] = useState<any>(getCachedUser());
  const [googleToken, setGoogleToken] = useState<string | null>(getCachedToken());
  const [backupLoading, setBackupLoading] = useState(false);
  const [backupSuccessUrl, setBackupSuccessUrl] = useState<string | null>(null);
  const [backupError, setBackupError] = useState<string | null>(null);

  // Restore states
  const [backups, setBackups] = useState<any[]>([]);
  const [loadingBackups, setLoadingBackups] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [showConfirmRestoreId, setShowConfirmRestoreId] = useState<string | null>(null);

  const handleLoadBackups = async () => {
    if (!googleToken) return;
    setLoadingBackups(true);
    try {
      const files = await listBackupsInDrive(googleToken);
      setBackups(files);
    } catch (err: any) {
      console.error(err);
      setBackupError('No se pudieron buscar respaldos en Drive: ' + err.message);
    } finally {
      setLoadingBackups(false);
    }
  };

  useEffect(() => {
    if (googleToken) {
      handleLoadBackups();
    } else {
      setBackups([]);
    }
  }, [googleToken]);

  const handleRestoreBackup = async (spreadsheetId: string) => {
    if (!googleToken || !onRestoreData) return;
    setRestoringId(spreadsheetId);
    setBackupError(null);
    setBackupSuccessUrl(null);
    try {
      const data = await restoreFromSpreadsheet(googleToken, spreadsheetId);
      onRestoreData(data);
      setBackupSuccessUrl('restore_success');
      setShowConfirmRestoreId(null);
    } catch (err: any) {
      console.error(err);
      setBackupError('Error al restaurar: ' + (err.message || 'La planilla no tiene el formato de respaldo correcto o está incompleta.'));
    } finally {
      setRestoringId(null);
    }
  };

  useEffect(() => {
    const unsubscribe = initGoogleAuth(
      (user, token) => {
        setGoogleUser(user);
        setGoogleToken(token);
      },
      () => {
        setGoogleUser(null);
        setGoogleToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleGoogleSignIn = async () => {
    setBackupError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setGoogleUser(result.user);
        setGoogleToken(result.accessToken);
      }
    } catch (err: any) {
      console.error(err);
      const isIframe = window.self !== window.top;
      let errMsg = err.message || 'Error al conectar con Google.';
      
      if (err.code === 'auth/cancelled-popup-request' || err.message?.includes('cancelled-popup-request')) {
        errMsg = 'Se canceló o interrumpió la ventana de conexión (puede ocurrir al hacer doble clic rápido o si había otra pestaña abierta). Inténtalo de nuevo.';
      } else if (err.code === 'auth/popup-closed-by-user' || err.message?.includes('popup-closed-by-user')) {
        errMsg = 'Cerraste la ventana de conexión antes de iniciar sesión. Por favor, completa el proceso de autenticación en la ventana emergente.';
      } else if (err.code === 'auth/popup-blocked' || err.message?.includes('popup-blocked')) {
        errMsg = 'Tu navegador bloqueó la ventana emergente de Google.';
      }

      if (isIframe) {
        errMsg += ' Nota: Dado que estás en la vista previa interna de AI Studio, te recomendamos hacer clic en el botón "Abrir en nueva pestaña" (arriba a la derecha) para permitir ventanas emergentes correctamente.';
      } else if (err.code === 'auth/popup-blocked' || err.message?.includes('popup-blocked')) {
        errMsg += ' Por favor, habilita los permisos de ventanas emergentes para este sitio en tu barra de direcciones.';
      }

      setBackupError(errMsg);
    }
  };

  const handleGoogleLogout = async () => {
    try {
      await logoutGoogle();
      setGoogleUser(null);
      setGoogleToken(null);
      setBackupSuccessUrl(null);
      setBackupError(null);
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleCreateBackup = async () => {
    if (!googleToken) {
      setBackupError('Inicia sesión con Google para respaldar.');
      return;
    }
    setBackupLoading(true);
    setBackupError(null);
    setBackupSuccessUrl(null);
    try {
      const url = await createAndPopulateSpreadsheet(googleToken, {
        clients,
        appointments,
        services
      });
      setBackupSuccessUrl(url);
      // Actualizar automáticamente la lista de respaldos para reflejar el estado actual y la eliminación de excedentes
      await handleLoadBackups();
    } catch (err: any) {
      console.error(err);
      setBackupError(err.message || 'Ocurrió un error al crear la planilla de respaldo.');
    } finally {
      setBackupLoading(false);
    }
  };

  // 1. Calculations
  const metrics = useMemo(() => {
    const totalApts = appointments.length;
    const completed = appointments.filter(a => a.status === 'completada');
    const confirmed = appointments.filter(a => a.status === 'confirmada');
    const activeAndPending = appointments.filter(a => a.status !== 'cancelada');

    // Financial calculations
    const totalDepositsCollected = activeAndPending.reduce((sum, a) => sum + a.depositCharged, 0);
    const totalLocalBalanceExpected = activeAndPending.reduce((sum, a) => {
      // If completed, check total has been paid
      if (a.status === 'completada') {
        return sum + (a.price - a.depositCharged);
      }
      return sum + (a.price - a.depositCharged);
    }, 0);

    const totalRevenue = totalDepositsCollected + appointments.filter(a => a.status === 'completada').reduce((sum, a) => sum + (a.price - a.depositCharged), 0);
    const totalTipsCollected = activeAndPending.reduce((sum, a) => sum + a.tip, 0);

    // Shampoo stock estimates
    // Multiply based on grooming service shampoo consumption
    const totalShampooMl = activeAndPending.reduce((sum, a) => {
      const serv = services.find(s => s.id === a.serviceId);
      if (!serv) return sum + 80; // default estimated ml
      // To find size, we'll try to get size of pet
      let size: 'pequeño' | 'mediano' | 'grande' | 'gigante' = 'pequeño';
      const clientWithPet = clients.find(c => c.pets.some(p => p.id === a.petId));
      if (clientWithPet) {
        const pet = clientWithPet.pets.find(p => p.id === a.petId);
        if (pet) size = pet.size;
      }
      return sum + (serv.shampooYieldMl[size] || 100);
    }, 0);

    // Active behavioral warnings
    const totalPets = clients.reduce((sum, c) => sum + c.pets.length, 0);
    const complexPetsCount = clients.reduce((sum, c) => {
      const warns = c.pets.filter(p => p.behaviorAlerts.length > 0).length;
      return sum + warns;
    }, 0);

    const cancellationRate = totalApts > 0 
      ? Math.round((appointments.filter(a => a.status === 'cancelada').length / totalApts) * 100) 
      : 0;

    return {
      totalRevenue,
      totalDepositsCollected,
      totalLocalBalanceExpected,
      totalTipsCollected,
      totalShampooMl,
      totalPets,
      complexPetsCount,
      cancellationRate,
      completedCount: completed.length,
      confirmedCount: confirmed.length
    };
  }, [appointments, clients, services]);

  // Today's Date representation
  const todayStr = '2026-06-18';

  const todayAppointments = useMemo(() => {
    return appointments
      .filter(a => a.date === todayStr)
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [appointments]);  return (
    <div id="admin-dashboard-container" className="space-y-6 animate-fade-in">
      
      {/* Header section with live dates */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-5">
        <div>
          <h2 className="text-xl font-display font-black tracking-tighter text-slate-800 flex items-center gap-2">
            📅 Control de Rendimiento Central
          </h2>
          <p className="text-xs text-slate-500 font-medium">Métricas integradas de agenda canina, reservas 24/7 y rentabilidad del spa.</p>
        </div>
        <div className="text-right">
          <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">Hoy es</span>
          <span className="text-xs font-display font-bold text-indigo-700 bg-indigo-50 border border-indigo-200/50 px-3 py-1.5 rounded-xl block mt-1">
            18 de Junio, 2026 (Jueves)
          </span>
        </div>
      </div>

      {/* Grid containing core metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Revenue & Caja */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3 relative overflow-hidden transition-all hover:shadow-sm">
          <div className="absolute right-4 top-4 h-8 w-8 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600">
            <DollarSign className="h-4 w-4" />
          </div>
          <div>
            <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-widest">Caja Spa Estimada</span>
            <span className="text-3xl font-display font-black tracking-tight text-slate-950 block mt-1.5">${metrics.totalRevenue.toLocaleString('es-CL')}</span>
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed font-semibold">
            Anticipos ({metrics.totalDepositsCollected.toLocaleString('es-CL')}) + Balance Local ({metrics.totalLocalBalanceExpected.toLocaleString('es-CL')}).
          </p>
        </div>

        {/* Card 2: Propinas acumuladas de estilistas */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3 relative overflow-hidden transition-all hover:shadow-sm">
          <div className="absolute right-4 top-4 h-8 w-8 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-600">
            <HeartHandshake className="h-4 w-4" />
          </div>
          <div>
            <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-widest">Propinas Estilistas</span>
            <span className="text-3xl font-display font-black tracking-tight text-emerald-950 block mt-1.5">${metrics.totalTipsCollected.toLocaleString('es-CL')}</span>
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed font-semibold">
            Repartido de forma equitativa por checkout y servicio premium.
          </p>
        </div>

        {/* Card 3: Shampoo Yield Performance */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3 relative overflow-hidden transition-all hover:shadow-sm">
          <div className="absolute right-4 top-4 h-8 w-8 bg-amber-50 rounded-lg flex items-center justify-center text-amber-600">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-widest">Consumo Shampoo</span>
            <span className="text-3xl font-display font-black tracking-tight text-amber-950 block mt-1.5">{(metrics.totalShampooMl / 1000).toFixed(2)} Litros</span>
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed font-semibold">
            Consumo estimado ({metrics.totalShampooMl} ml total) para citas agendadas.
          </p>
        </div>

        {/* Card 4: Alertas de comportamiento & Peligros */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3 relative overflow-hidden transition-all hover:shadow-sm">
          <div className="absolute right-4 top-4 h-8 w-8 bg-rose-50 rounded-lg flex items-center justify-center text-rose-600">
            <AlertOctagon className="h-4 w-4" />
          </div>
          <div>
            <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-widest">Alertas de Conducta</span>
            <span className="text-3xl font-display font-black tracking-tight text-rose-950 block mt-1.5">{metrics.complexPetsCount} Mascotas</span>
          </div>
          <p className="text-[10px] text-rose-650 font-bold bg-rose-50 border border-rose-150 px-2 py-0.5 rounded-md inline-block">
            🚨 Requieren precauciones técnicas
          </p>
        </div>

      </div>

      {/* Main split sections: Today appointments & Quick tips */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Today's Agenda list */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-sans font-bold text-slate-900 flex items-center gap-1.5">
                📅 Agenda del Día de Hoy ({todayAppointments.length} citas / huéspedes)
              </h3>
              <p className="text-[11px] text-slate-400">Atención prioritaria y secuencias logísticas para este {todayStr}.</p>
            </div>
            
            <button
              id="dash-go-to-calendar"
              onClick={() => onNavigateToView('calendar')}
              className="text-xs text-indigo-600 font-bold hover:underline"
            >
              Ver Calendario →
            </button>
          </div>

          {todayAppointments.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              <p>No hay citas agendadas para hoy.</p>
              <button
                id="dash-opt-booking"
                onClick={() => onNavigateToView('portal')}
                className="mt-3 px-4 py-2 bg-indigo-50 text-indigo-700 font-bold rounded-xl border border-indigo-200"
              >
                Abrir Portal de Reserva 24/7
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {todayAppointments.map((apt) => {
                const service = services.find(s => s.id === apt.serviceId);
                // Find owner & pet
                let clientName = 'Dueño Desconocido';
                let petName = 'Mascota';
                let breed = 'Cur';
                let alerts: string[] = [];
                let pSize = 'mediano';

                const matchedClient = clients.find(c => c.id === apt.clientId);
                if (matchedClient) {
                  clientName = matchedClient.name;
                  const matchedPet = matchedClient.pets.find(p => p.id === apt.petId);
                  if (matchedPet) {
                    petName = matchedPet.name;
                    breed = matchedPet.breed;
                    alerts = matchedPet.behaviorAlerts;
                    pSize = matchedPet.size;
                  }
                }

                return (
                  <div key={apt.id} className="py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex items-start gap-3">
                      <div className="bg-slate-55 bg-slate-100 text-slate-700 text-center rounded-2xl p-2.5 min-w-[64px] border border-slate-200/85">
                        <span className="text-base font-mono font-black block leading-none">{apt.time}</span>
                        <span className="text-[9px] font-mono text-slate-400 uppercase mt-1 block">+{apt.duration} min</span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-sans font-black text-sm text-slate-950">{petName}</h4>
                          <span className="text-[10px] text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-lg capitalize">{breed} • {pSize}</span>
                        </div>
                        <p className="text-[11px] text-slate-500"><strong>Servicio:</strong> {service?.name}</p>
                        <p className="text-[11px] text-slate-400"><strong>Dueño:</strong> {clientName}</p>

                        {/* Behavior warning highlighted */}
                        {alerts.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {alerts.map(a => (
                              <span key={a} className="text-[9px] font-bold bg-rose-50 border border-rose-150 text-rose-700 px-2 py-0.5 rounded">
                                🚨 Precaución: {a}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="text-right flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2">
                      <span className={`text-[10px] font-black px-2.5 py-1 rounded-md uppercase ${
                        apt.status === 'completada' ? 'bg-emerald-100 text-emerald-800' :
                        apt.status === 'confirmada' ? 'bg-indigo-100 text-indigo-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {apt.status}
                      </span>
                      <span className="text-sm font-mono font-bold text-slate-900 block mt-1">${apt.price.toLocaleString('es-CL')}</span>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Business Tips & Strategy cards */}
        <div className="space-y-4">
          
          <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden transition-all">
            <h3 className="text-[10px] font-display uppercase text-indigo-300 font-bold tracking-widest mb-2.5">💡 Regla de Negocio TEK</h3>
            <p className="text-xs leading-relaxed text-slate-300/95 font-sans">
              "El rendimiento óptimo se alcanza vinculando el peso y tamaño de la mascota. Perros grandes y gigantes requieren dosis de shampoo premium duplicadas y tiempos de buffer de desinfección de herramientas más robustos."
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="bg-white/10 border border-white/10 text-[9px] font-mono text-slate-200 px-2.5 py-1 rounded-lg">
                Pesaje estricto
              </span>
              <span className="bg-white/10 border border-white/10 text-[9px] font-mono text-slate-200 px-2.5 py-1 rounded-lg">
                Shampoo de ozono
              </span>
            </div>
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-indigo-600/10 rounded-full blur-2xl"></div>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-3">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
              ⚠️ Alerta Anti-No-Show activa
            </h4>
            
            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Porcentaje Inasistencia:</span>
                <span className="font-bold text-rose-500 font-sans">{metrics.cancellationRate}%</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                El depósito anticipado obligatorio de <strong>{MIN_DEPOSIT_PERCENT}%</strong> ha logrado mitigar los costos operativos fijos por concepto de citas no-asistidas o canceladas tarde.
              </p>
              
              <button
                id="dash-go-reminders"
                onClick={() => onNavigateToView('reminders')}
                className="w-full text-center py-2.5 bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-100 transition-all cursor-pointer"
              >
                Auditar Notificaciones
              </button>
            </div>
          </div>

          {/* Tarjeta de Respaldo Google Sheets */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <FileSpreadsheet className="h-4 w-4 text-emerald-600" /> Respaldos Google Workspace
            </h4>

            <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
              Exporta o restaura toda tu base de datos (Clientes, Mascotas, Citas y Servicios) en hojas de cálculo de Google Sheets en tu Google Drive de forma segura.
            </p>

            {backupError && (
              <div className="bg-rose-50 border border-rose-150 text-rose-700 p-2.5 rounded-xl text-[10px] flex items-start gap-1.5 font-bold">
                <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                <span>{backupError}</span>
              </div>
            )}

            {backupSuccessUrl && backupSuccessUrl !== 'restore_success' && (
              <div className="bg-emerald-50 border border-emerald-150 text-emerald-800 p-2.5 rounded-xl text-[10px] space-y-2 font-semibold font-sans">
                <div className="flex items-start gap-1.5 font-bold">
                  <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-600" />
                  <span>¡Respaldo generado con éxito en Google Drive!</span>
                </div>
                <a 
                  href={backupSuccessUrl} 
                  target="_blank" 
                  rel="noreferrer" 
                  className="inline-flex w-full justify-center items-center gap-1 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl transition-all font-sans text-xs cursor-pointer text-center"
                >
                  Abrir Planilla Google Sheets
                </a>
              </div>
            )}

            {backupSuccessUrl === 'restore_success' && (
              <div className="bg-sky-50 border border-sky-150 text-sky-800 p-2.5 rounded-xl text-[10px] space-y-1 font-semibold font-sans">
                <div className="flex items-start gap-1.5 font-bold">
                  <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-sky-600" />
                  <span>¡Datos restaurados con éxito!</span>
                </div>
                <p className="text-[9px] text-sky-600 leading-normal">Se han restablecido todos los registros en esta sesión desde la planilla seleccionada.</p>
              </div>
            )}

            {!googleUser ? (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="w-full flex justify-center items-center gap-2.5 px-4 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-2xl text-xs transition-all cursor-pointer shadow-sm bg-white"
              >
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="h-4.5 w-4.5 shrink-0">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                </svg>
                <span>Conectar con Google Drive</span>
              </button>
            ) : (
              <div className="space-y-3">
                <div className="flex justify-between items-center bg-slate-50 border border-slate-100 rounded-xl px-2.5 py-1.5 text-[9px] font-mono text-slate-500 font-bold">
                  <div className="flex items-center gap-1 overflow-hidden">
                    <Cloud className="h-3 w-3 text-indigo-500 shrink-0" />
                    <span className="truncate">{googleUser.email || googleUser.displayName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleGoogleLogout}
                    title="Cerrar conexión Google"
                    className="text-slate-400 hover:text-rose-600 flex items-center cursor-pointer font-bold"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={backupLoading}
                  onClick={handleCreateBackup}
                  className="w-full flex justify-center items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-indigo-400 text-white font-extrabold rounded-xl text-xs transition-all cursor-pointer shadow-sm relative overflow-hidden"
                >
                  {backupLoading ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      <span>Generando Respaldo...</span>
                    </>
                  ) : (
                    <>
                      <FileSpreadsheet className="h-4 w-4" />
                      <span>Crear Respaldo en Sheets</span>
                    </>
                  )}
                </button>

                {/* Backups List for Restoration */}
                <div className="border-t border-slate-100 pt-3.5 mt-2.5 space-y-2.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">Restaurar Copia</span>
                    <button
                      type="button"
                      disabled={loadingBackups}
                      onClick={handleLoadBackups}
                      className="text-[9px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 cursor-pointer disabled:text-slate-400 font-sans"
                    >
                      <RefreshCw className={`h-3 w-3 ${loadingBackups ? 'animate-spin' : ''}`} />
                      <span>Sincronizar</span>
                    </button>
                  </div>

                  {loadingBackups ? (
                    <div className="flex justify-center py-4">
                      <RefreshCw className="h-5 w-5 animate-spin text-slate-400" />
                    </div>
                  ) : backups.length === 0 ? (
                    <p className="text-[10px] text-slate-400 italic font-sans">No se encontraron planillas de respaldo "Respaldo TEK GROOM" en tu Drive.</p>
                  ) : (
                    <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin">
                      {backups.map((b, index) => {
                        const dateText = b.name.replace('Respaldo TEK GROOM - ', '');
                        const isConfirming = showConfirmRestoreId === b.id;
                        const isRestoring = restoringId === b.id;
                        const isMostRecent = index === 0;

                        return (
                          <div 
                            key={b.id} 
                            className={`p-2 border rounded-xl flex flex-col gap-1.5 transition-all text-[10px] ${
                              isConfirming 
                                ? 'bg-rose-50 border-rose-300' 
                                : 'bg-slate-50 border-slate-100 hover:bg-slate-100'
                            }`}
                          >
                            <div className="flex justify-between items-start gap-2">
                              <div className="font-sans">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <p className="font-bold text-slate-800 line-clamp-1" title={b.name}>
                                    {dateText}
                                  </p>
                                  {isMostRecent && (
                                    <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 text-[8px] font-extrabold rounded-md uppercase tracking-wider shrink-0 font-sans">
                                      Más reciente
                                    </span>
                                  )}
                                </div>
                                <p className="text-[9px] text-slate-400 font-mono">
                                  ID: {b.id.slice(0, 8)}... | Modif: {new Date(b.modifiedTime).toLocaleDateString('es-CL')}
                                </p>
                              </div>

                              {!isConfirming && !isRestoring && (
                                <div className="flex gap-1 shrink-0">
                                  <a
                                    href={b.webViewLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-2 py-1 bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-700 font-extrabold rounded-lg transition-all cursor-pointer text-[9px] flex items-center gap-0.5"
                                    title="Abrir hoja de cálculo en Google Sheets"
                                  >
                                    <ExternalLink className="h-3 w-3" />
                                    <span>Ver</span>
                                  </a>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setBackupSuccessUrl(null);
                                      setBackupError(null);
                                      setShowConfirmRestoreId(b.id);
                                    }}
                                    className="px-2 py-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-600 hover:text-white font-extrabold rounded-lg transition-all cursor-pointer text-[9px]"
                                  >
                                    Restaurar
                                  </button>
                                </div>
                              )}
                            </div>

                            {isConfirming && (
                              <div className="space-y-1.5 bg-white p-2 rounded-lg border border-rose-200">
                                <p className="text-[9px] font-bold text-rose-800 leading-snug">
                                  ¿Confirmas reemplazar TODOS los datos por este respaldo? Los datos actuales de esta pestaña se perderán.
                                </p>
                                <div className="flex gap-1.5">
                                  <button
                                    type="button"
                                    disabled={isRestoring}
                                    onClick={() => handleRestoreBackup(b.id)}
                                    className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-md text-[9px] cursor-pointer"
                                  >
                                    {isRestoring ? 'Restaurando...' : 'Sí, reemplazar'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setShowConfirmRestoreId(null)}
                                    className="px-2 py-1 bg-slate-105 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-md text-[9px] cursor-pointer"
                                  >
                                    Cancelar
                                  </button>
                                </div>
                              </div>
                            )}

                            {isRestoring && !isConfirming && (
                              <div className="flex items-center gap-1.5 text-indigo-600 font-bold text-[9px] py-1 bg-white px-2 rounded-lg border border-slate-100">
                                <RefreshCw className="h-3 w-3 animate-spin" />
                                <span>Leyendo y cargando bases de datos...</span>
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
          </div>

        </div>

      </div>

    </div>
  );
}
