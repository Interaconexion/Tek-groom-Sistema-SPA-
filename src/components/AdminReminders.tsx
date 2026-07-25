/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Appointment, Client, Service, SpaBranding } from '../types';
import { Smartphone, Send, Calendar, CheckSquare, Bell, CreditCard, ArrowRight, CornerDownRight, ExternalLink, Gift, LogOut, Clock, Award } from 'lucide-react';
import { CANCELLATION_POLICY_FEE } from '../data/initialData';

interface AdminRemindersProps {
  appointments: Appointment[];
  clients: Client[];
  services: Service[];
  branding: SpaBranding;
  onTriggerSimulatedMobileMessage: (appointmentId: string, templateType: 'confirmacion' | 'reminder_24h' | 'reschedule') => void;
}

export default function AdminReminders({
  appointments,
  clients,
  services,
  branding,
  onTriggerSimulatedMobileMessage
}: AdminRemindersProps) {

  const [filterDate, setFilterDate] = useState('2026-06-18');
  const [selectedAptId, setSelectedAptId] = useState<string | null>(null);
  const [activeTemplate, setActiveTemplate] = useState<'confirmacion' | 'reminder_24h' | 'reschedule'>('confirmacion');

  // New sub view states
  const [remindersSubSubView, setRemindersSubSubView] = useState<'queue' | 'alerts'>('queue');
  const [selectedAlertPetId, setSelectedAlertPetId] = useState<string | null>(null);
  const [alertsTabType, setAlertsTabType] = useState<'cumple' | 'inactividad'>('cumple');

  // --- COMPUTE ALERTS LIBRARIES ---

  // 1. Birthday alerts list
  const birthdayAlerts = useMemo(() => {
    const today = new Date('2026-06-18');
    const list: Array<{
      id: string;
      client: Client;
      pet: any;
      isToday: boolean;
      isUpcoming: boolean;
      daysRemaining: number;
    }> = [];

    clients.forEach(client => {
      client.pets.forEach(pet => {
        if (!pet.birthDate) return;
        const bDate = new Date(pet.birthDate);
        if (isNaN(bDate.getTime())) return;

        const bMonth = bDate.getMonth();
        const bDay = bDate.getDate();

        // 2026 calculation
        const petThisYearBday = new Date(2026, bMonth, bDay);
        const diffTime = petThisYearBday.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        const isToday = bMonth === 5 && bDay === 18; // June 18
        const isUpcoming = diffDays >= 0 && diffDays <= 15;

        list.push({
          id: pet.id,
          client,
          pet,
          isToday,
          isUpcoming,
          daysRemaining: diffDays
        });
      });
    });

    return list.sort((a, b) => {
      if (a.isToday && !b.isToday) return -1;
      if (!a.isToday && b.isToday) return 1;
      return a.daysRemaining - b.daysRemaining;
    });
  }, [clients]);

  // 2. Inactivity alerts list
  const inactivityAlerts = useMemo(() => {
    const today = new Date('2026-06-18');
    const list: Array<{
      id: string;
      client: Client;
      pet: any;
      lastDate: string | null;
      daysSince: number;
    }> = [];

    clients.forEach(client => {
      client.pets.forEach(pet => {
        // find appointments for this pet
        const petApts = appointments.filter(a => a.petId === pet.id && a.date <= '2026-06-18');
        if (petApts.length === 0) {
          // No past appointments recorded
          list.push({
            id: pet.id,
            client,
            pet,
            lastDate: null,
            daysSince: 999
          });
        } else {
          // Sort desc
          const sorted = [...petApts].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          const latestApt = sorted[0];
          const diffTime = today.getTime() - new Date(latestApt.date).getTime();
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          if (diffDays >= 30) { // inactivity threshold
            list.push({
              id: pet.id,
              client,
              pet,
              lastDate: latestApt.date,
              daysSince: diffDays
            });
          }
        }
      });
    });

    return list.sort((a, b) => b.daysSince - a.daysSince);
  }, [clients, appointments]);

  // Selected Alert Context
  const selectedAlertDetail = useMemo(() => {
    const activeList = alertsTabType === 'cumple' ? birthdayAlerts : inactivityAlerts;
    if (!selectedAlertPetId) {
      return activeList[0] || null;
    }
    return activeList.find(a => a.id === selectedAlertPetId) || activeList[0] || null;
  }, [selectedAlertPetId, alertsTabType, birthdayAlerts, inactivityAlerts]);

  // Generate Coupon text
  const alertMsgText = useMemo(() => {
    if (!selectedAlertDetail) {
      return 'No hay animales seleccionados para auditar beneficios.';
    }
    const { client, pet } = selectedAlertDetail;
    const petNameUpper = pet.name.toUpperCase();
    const brandNameUpper = branding.name.toUpperCase();

    if (alertsTabType === 'cumple') {
      return `🎂 *REGALO DE CUMPLEAÑOS ${brandNameUpper} SPA* 🎂\n\n¡Felicidades hoy en su cumpleaños a *${pet.name}*! 🎉🥳\n\nQueremos regalarles un cupón especial del *20% de descuento* en su próximo servicio completo de lavado o baño relajante.\n\n🎟️ *CÓDIGO DE CUPÓN:* *CUMPLE_${petNameUpper}_20*\n\n_Válido por 30 días para ${pet.name}. Agenden indicando este código._\n\nReserva online 24/7 libre de Overbooking: ${branding.website} 🐾🎈🎂`;
    } else {
      const daysSince = 'daysSince' in selectedAlertDetail ? selectedAlertDetail.daysSince : 45;
      const daysStr = daysSince === 999 ? 'más de 45 días' : `${daysSince} días`;
      return `🐾 *❤️ ¡TE EXTRAÑAMOS EN ${brandNameUpper} SPA!* 🐾\n\nHola *${client.name}*, hace más de *${daysStr}* que nuestro querido consentido *${pet.name}* no nos visita para sus mimos regulares. 🧴🛁\n\nUn cuidado continuo del pelaje evita dolorosos nudos y alergias. Queremos motivar su regreso obsequiándoles un *10% de descuento* de reactivación.\n\n🎟️ *CÓDIGO DE BENEFICIO:* *VOLVER_${petNameUpper}_10*\n\nAgenda su slot libre de Overbooking aquí: ${branding.website}`;
    }
  }, [selectedAlertDetail, alertsTabType, branding]);

  // Send WhatsApp manually
  const handleSendWhatsAppAlert = () => {
    if (!selectedAlertDetail) return;
    const { client } = selectedAlertDetail;
    const cleanPhone = client.phone.replace(/\D/g, '');
    const encodedText = encodeURIComponent(alertMsgText);
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodedText}`;
    window.open(whatsappUrl, '_blank');
  };

  // Standard appointment preview lists
  const targetApt = useMemo(() => {
    return appointments.find(a => a.id === selectedAptId) || appointments.filter(a => a.status === 'confirmada')[0] || appointments[0];
  }, [appointments, selectedAptId]);

  const targetClient = useMemo(() => {
    if (!targetApt) return null;
    return clients.find(c => c.id === targetApt.clientId);
  }, [clients, targetApt]);

  const targetPet = useMemo(() => {
    if (!targetClient || !targetApt) return null;
    return targetClient.pets.find(p => p.id === targetApt.petId);
  }, [targetClient, targetApt]);

  const targetService = useMemo(() => {
    if (!targetApt) return null;
    return services.find(s => s.id === targetApt.serviceId);
  }, [services, targetApt]);

  const appointmentMsgText = useMemo(() => {
    if (!targetApt || !targetClient || !targetPet || !targetService) {
      return 'Selecciona una cita válida para auditar el canal de recordatorio.';
    }

    const priceLocalFormatted = targetApt.price.toLocaleString('es-CL');
    const depositLocalFormatted = targetApt.depositCharged.toLocaleString('es-CL');
    const remainingLocalFormatted = (targetApt.price - targetApt.depositCharged).toLocaleString('es-CL');
    const shortAptId = targetApt.id.substr(8, 6).toUpperCase();
    const brandNameUpper = branding.name.toUpperCase();

    if (activeTemplate === 'confirmacion') {
      return `📱 [${brandNameUpper}] - CONFIRMACIÓN INMEDIATA\n\nHola ${targetClient.name}!\n\nHemos reservado el turno para ${targetPet.name} el día ${targetApt.date} a las ${targetApt.time} hs con el estilista: ${targetApt.groomerName}.\n\nTratamiento: ${targetService.name}.\nTotal: $${priceLocalFormatted} (Anticipo: $${depositLocalFormatted}, Saldo salón: $${remainingLocalFormatted}).\n\n📍 Dirección: ${branding.address}.\n\nReprogramación disponible libre hasta 24hs antes por aquí: ${branding.website}/appointment?id=${shortAptId}`;
    }

    if (activeTemplate === 'reminder_24h') {
      return `🚨 [${brandNameUpper}] - RECORDATORIO CRÍTICO DE CITA (Faltan 24 Horas)\n\nEstimado/a ${targetClient.name},\n\nte recordamos que tu peludo ${targetPet.name} tiene cita de spa MAÑANA a las ${targetApt.time} hs.\n\n⚠️ IMPORTANTE: De no presentarse o suspender tarde (menos de 24hs se aplicará la cláusula de cancelación por $${CANCELLATION_POLICY_FEE.toLocaleString('es-CL')} CLP / pérdida del depósito anticipado).\n\nSi necesitas liberar el slot con urgencia hazlo aquí: ${branding.website}/reschedule?id=${shortAptId}`;
    }

    return `📲 [${brandNameUpper}] - REPROGRAMACIÓN DE SLOT EXCEDIDA\n\nHola ${targetClient.name}. ¿No logras asistir con ${targetPet.name} a su cita el ${targetApt.date} en horario ${targetApt.time}?\n\nNo te preocupes. Te invitamos a reprogramar el slot de forma automática en nuestra web 24/7 sin llamadas ni WhatsApp:\n\n${branding.website}/reschedule?id=${shortAptId}\n\n¡Garantízale el mejor cuidado a tu can! 🐾🐾`;
  }, [targetApt, targetClient, targetPet, targetService, activeTemplate, branding]);

  // Overall chat bubble output
  const activeChatText = remindersSubSubView === 'queue' ? appointmentMsgText : alertMsgText;

  return (
    <div id="admin-reminders-panel" className="space-y-6 animate-fade-in text-slate-800">
      
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h2 className="text-xl font-display font-black text-slate-900 flex items-center gap-2">
            🔔 Consola de Recordatorios e Inteligencia
          </h2>
          <p className="text-xs text-slate-400 font-sans">Administra los flujos de fidelidad automática, alertas de cumpleaños con cupones y recordatorios de citas.</p>
        </div>

        {/* Outer subsubview switcher */}
        <div className="flex bg-slate-150 rounded-2xl p-1 w-fit border border-slate-200 shrink-0 self-start">
          <button
            type="button"
            onClick={() => setRemindersSubSubView('queue')}
            className={`px-3.5 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
              remindersSubSubView === 'queue'
                ? 'bg-indigo-650 bg-indigo-650 bg-indigo-600 text-white shadow'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            🗓️ Recordatorios de Cita
          </button>
          <button
            type="button"
            onClick={() => setRemindersSubSubView('alerts')}
            className={`px-3.5 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
              remindersSubSubView === 'alerts'
                ? 'bg-indigo-650 bg-indigo-650 bg-indigo-600 text-white shadow'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            🎉 Alertas de Regreso & Cumpleaños
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Queue of appointments or alerts list */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          
          {remindersSubSubView === 'queue' ? (
            <>
              <div className="flex justify-between items-center pb-3 border-b border-slate-150">
                <h3 className="text-xs font-display font-black text-slate-500 uppercase tracking-widest">Cola de Citas Activas</h3>
                <input
                  id="reminders-filter-date"
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="text-xs font-mono font-bold border border-slate-200 rounded-xl px-3.5 py-1.5 focus:ring-2 focus:ring-indigo-650 focus:outline-none cursor-pointer text-slate-800 bg-slate-50 transition-all font-sans"
                />
              </div>

              <div className="space-y-2.5 max-h-[450px] overflow-y-auto pr-1">
                {appointments
                  .filter(a => a.status === 'confirmada' || a.status === 'pendiente')
                  .map((apt) => {
                    const client = clients.find(c => c.id === apt.clientId);
                    const pet = client?.pets.find(p => p.id === apt.petId);
                    const service = services.find(s => s.id === apt.serviceId);
                    const isSelected = selectedAptId === apt.id || (!selectedAptId && appointments[0]?.id === apt.id);

                    return (
                      <div
                        id={`reminder-queue-item-${apt.id}`}
                        key={apt.id}
                        onClick={() => setSelectedAptId(apt.id)}
                        className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                          isSelected 
                            ? 'border-indigo-600 bg-indigo-50/35 shadow-xs ring-1 ring-indigo-500/10' 
                            : 'border-slate-100 bg-white hover:bg-slate-50/50'
                        }`}
                      >
                        <div className="flex justify-between items-center mb-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-mono text-slate-600 font-bold bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-lg leading-none">
                              🕒 {apt.date} • {apt.time}
                            </span>
                            <span className="text-[9px] bg-indigo-100 border border-indigo-200 text-indigo-800 px-2 py-0.5 rounded-lg font-mono font-bold capitalize">
                              {apt.status}
                            </span>
                          </div>
                          <span className="text-[9px] font-mono font-semibold text-slate-400">Estilista: {apt.groomerName}</span>
                        </div>

                        <div className="text-xs space-y-1.5 mt-3">
                          <p className="font-display font-black text-slate-900">Perro/Gato: {pet?.name} <span className="text-slate-400 font-normal font-sans text-[11px]">({pet?.breed})</span></p>
                          <p className="text-slate-400 font-medium">Dueño/a: <span className="text-slate-600">{client?.name}</span> • Contacto: <span className="font-mono text-slate-700">{client?.phone}</span></p>
                          <p className="text-slate-400 capitalize text-[10px] bg-white border border-slate-150 p-2.5 rounded-xl"><b>Tratamiento:</b> {service?.name}</p>
                        </div>

                        {/* Fast manual send triggers */}
                        <div className="flex justify-end gap-1.5 pt-3 mt-3 border-t border-slate-150">
                          <button
                            id={`btn-fast-confirm-${apt.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onTriggerSimulatedMobileMessage(apt.id, 'confirmacion');
                            }}
                            className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[9px] rounded-lg flex items-center gap-1 cursor-pointer transition-all shadow-sm"
                          >
                            <Send className="h-3 w-3" /> Simular Envío Confirmación
                          </button>
                          <button
                            id={`btn-fast-24h-${apt.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onTriggerSimulatedMobileMessage(apt.id, 'reminder_24h');
                            }}
                            className="px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-[9px] rounded-lg flex items-center gap-1 cursor-pointer transition-all"
                          >
                            <Bell className="h-3 w-3" /> Recordarla 24h
                          </button>
                        </div>

                      </div>
                    );
                  })}

                {appointments.filter(a => a.status === 'confirmada' || a.status === 'pendiente').length === 0 && (
                  <p className="text-center py-12 text-slate-400 text-xs">No hay citas pendientes para enviar recordatorios.</p>
                )}
              </div>
            </>
          ) : (
            <>
              {/* ALERTS MODE */}
              <div className="space-y-4 text-left">
                {/* Switchers inside alert mode */}
                <div className="flex bg-slate-100 border border-slate-150 rounded-xl p-1 w-full max-w-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setAlertsTabType('cumple');
                      setSelectedAlertPetId(null);
                    }}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1 ${
                      alertsTabType === 'cumple'
                        ? 'bg-pink-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    🎂 Cumpleaños Próximos
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAlertsTabType('inactividad');
                      setSelectedAlertPetId(null);
                    }}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1 ${
                      alertsTabType === 'inactividad'
                        ? 'bg-amber-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    ⏳ Inactividad (Ausentes)
                  </button>
                </div>

                {alertsTabType === 'cumple' ? (
                  <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                    <div className="bg-pink-50 border border-pink-100 p-3.5 rounded-2xl text-[11px] text-pink-950 space-y-1">
                      <p className="font-bold flex items-center gap-1">🎈 Estrategia de Fidelización de Cumpleaños:</p>
                      <p className="text-pink-900/90 leading-relaxed font-sans">
                        La plataforma identifica mascotas con nacimientos próximos y genera códigos de cupón únicos de un <b>20% OFF</b> (`CUMPLE_[NOMBRE]_20`) para enviar por WhatsApp e incentivar la reserva rápida.
                      </p>
                    </div>

                    {birthdayAlerts.map(alert => {
                      const isSelected = selectedAlertPetId === alert.id || (!selectedAlertPetId && birthdayAlerts[0]?.id === alert.id);
                      
                      let badgeText = `En ${alert.daysRemaining} días`;
                      let badgeStyle = "bg-slate-100 text-slate-700 border-slate-200";
                      if (alert.isToday) {
                        badgeText = "🎂 ¡HOY ES SU DÍA!";
                        badgeStyle = "bg-rose-100 text-rose-700 border-rose-200 font-extrabold animate-pulse";
                      } else if (alert.daysRemaining === 1) {
                        badgeText = "📅 ¡Mañana!";
                        badgeStyle = "bg-pink-100 text-pink-700 border-pink-200 font-extrabold";
                      }

                      return (
                        <div
                          key={alert.id}
                          onClick={() => setSelectedAlertPetId(alert.id)}
                          className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all ${
                            isSelected
                              ? 'border-pink-500 bg-pink-50/15 ring-1 ring-pink-500/10'
                              : 'border-slate-150 bg-white hover:bg-slate-50/40'
                          }`}
                        >
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-[10px] font-mono leading-none bg-white border px-2 py-1 rounded-lg">
                              👶 Nacimiento: {alert.pet.birthDate}
                            </span>
                            <span className={`text-[9px] border px-2 py-0.5 rounded-lg font-mono ${badgeStyle}`}>
                              {badgeText}
                            </span>
                          </div>

                          <div className="text-xs space-y-1">
                            <p className="font-display font-black text-slate-900 flex items-center gap-1.5">
                              🎉 {alert.pet.name} <span className="text-[10px] text-slate-400 capitalize">({alert.pet.breed} • {alert.pet.weight} kg)</span>
                            </p>
                            <p className="text-slate-400 font-medium">Dueño/a: <span className="text-slate-700 font-bold">{alert.client.name}</span> • Teléfono: <span className="font-mono text-slate-600">{alert.client.phone}</span></p>
                            <div className="pt-2 flex items-center justify-between text-[10px] mt-1 border-t border-dashed border-slate-150">
                              <span className="font-bold text-pink-600 bg-pink-50 border border-pink-150 px-2 py-0.5 rounded-md">Cupón: CUMPLE_{alert.pet.name.toUpperCase()}_20</span>
                              <span className="text-[9px] text-slate-350">Toca para previsualizar plantilla</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {birthdayAlerts.length === 0 && (
                      <p className="text-center py-12 text-slate-400 text-xs">No hay mascotas registradas con cumpleaños próximos.</p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                    <div className="bg-amber-50 border border-amber-100 p-3.5 rounded-2xl text-[11px] text-amber-950 space-y-1">
                      <p className="font-bold flex items-center gap-1">⏳ Estrategia de Recuperación de Clientes Inactivos:</p>
                      <p className="text-amber-900/90 leading-relaxed font-sans">
                        Filtra mascotas con más de <b>30 días</b> sin agendar su baño recurrente. Les sugerimos un código del <b>10% OFF</b> (`VOLVER_[NOMBRE]_10`) estimulando la reactivación estética.
                      </p>
                    </div>

                    {inactivityAlerts.map(alert => {
                      const isSelected = selectedAlertPetId === alert.id || (!selectedAlertPetId && inactivityAlerts[0]?.id === alert.id);
                      
                      let alertLabel = `Inactivo hace: ${alert.daysSince} días`;
                      let alertBadgeStyle = "bg-amber-100 border-amber-200 text-amber-800";
                      
                      if (alert.daysSince === 999) {
                        alertLabel = "⚠️ Sin cita registrada (NUEVO)";
                        alertBadgeStyle = "bg-red-100 border-red-200 text-red-800 font-bold";
                      }

                      return (
                        <div
                          key={alert.id}
                          onClick={() => setSelectedAlertPetId(alert.id)}
                          className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all ${
                            isSelected
                              ? 'border-amber-500 bg-amber-50/15 ring-1 ring-amber-500/10'
                              : 'border-slate-150 bg-white hover:bg-slate-50/40'
                          }`}
                        >
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-[10px] font-mono leading-none bg-white border px-2 py-1 rounded-lg">
                              📅 Último baño: {alert.lastDate || 'Nunca'}
                            </span>
                            <span className={`text-[9px] border px-2 py-0.5 rounded-lg font-mono ${alertBadgeStyle}`}>
                              {alertLabel}
                            </span>
                          </div>

                          <div className="text-xs space-y-1">
                            <p className="font-display font-black text-slate-900 flex items-center gap-1.5">
                              ❤️ {alert.pet.name} <span className="text-[10px] text-slate-400 font-sans capitalize">({alert.pet.breed} • {alert.pet.weight} kg)</span>
                            </p>
                            <p className="text-slate-400 font-medium">Dueño/a: <span className="text-slate-700 font-bold">{alert.client.name}</span> • Teléfono: <span className="font-mono text-slate-600">{alert.client.phone}</span></p>
                            <div className="pt-2 flex items-center justify-between text-[10px] mt-1 border-t border-dashed border-slate-150">
                              <span className="font-bold text-amber-700 bg-amber-50 border border-amber-150 px-2 py-0.5 rounded-md">Cupón: VOLVER_{alert.pet.name.toUpperCase()}_10</span>
                              <span className="text-[9px] text-slate-350 font-sans">Toca para previsualizar</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {inactivityAlerts.length === 0 && (
                      <p className="text-center py-12 text-slate-400 text-xs">Todos los clientes registrados han venido al spa recientemente.</p>
                    )}
                  </div>
                )}
              </div>
            </>
          )}

        </div>

        {/* RIGHT COLUMN: Mobile Device mockup */}
        <div className="lg:col-span-12 xl:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          
          <div className="space-y-1.5 pb-3 border-b border-slate-150 text-left">
            <h3 className="text-xs font-display font-black text-slate-500 uppercase tracking-widest">Canal de Transmisión WhatsApp</h3>
            <p className="text-[10px] text-slate-400 font-sans">Audita la fidelidad visual y el formato antes de despachar el beneficio.</p>
          </div>

          {/* Template Selectors (only visible if reminders queue mode is on) */}
          {remindersSubSubView === 'queue' ? (
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { type: 'confirmacion', label: '1. Confirmar' },
                { type: 'reminder_24h', label: '2. Recordar 24h' },
                { type: 'reschedule', label: '3. Reprogramar' }
              ].map((t) => (
                <button
                  id={`template-tab-btn-${t.type}`}
                  key={t.type}
                  type="button"
                  onClick={() => setActiveTemplate(t.type as any)}
                  className={`py-2.5 px-1 text-[10px] rounded-xl border font-bold transition-all cursor-pointer ${
                    activeTemplate === t.type 
                      ? 'bg-indigo-600 border-indigo-700 text-white shadow-sm shadow-indigo-150' 
                      : 'bg-white border-slate-250 text-slate-650 hover:bg-slate-50'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-150 py-2.5 px-4 rounded-xl text-[10px] text-slate-600 text-left flex items-center gap-1.5">
              <Gift className="h-4 w-4 text-pink-500 shrink-0" />
              <span>Campaña inteligente: <b>{alertsTabType === 'cumple' ? 'Descuento Cumpleaños canino' : 'Campaña de retorno / Retención'}</b></span>
            </div>
          )}

          {/* Screen phone mock wrapper */}
          <div className="bg-[#f1f5f9] rounded-3xl border-8 border-slate-900 p-4 min-h-[380px] shadow-lg relative flex flex-col justify-between">
            
            {/* Phone header speaker camera dots mock */}
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 bg-[#0f172a] h-4 w-28 rounded-b-2xl flex items-center justify-center">
              <span className="h-1.5 w-1.5 bg-slate-600 rounded-full inline-block" />
            </div>

            {/* Simulated chat container */}
            <div className="flex-1 mt-6 space-y-3">
              <div className="bg-[#4f46e5] text-white p-2.5 rounded-xl text-center text-[10px] flex items-center justify-between shadow-xs">
                <span className="font-bold font-display flex items-center gap-1">🟢 {branding.name.toUpperCase()} SPA CANINO</span>
                <span className="text-[9px] font-mono text-indigo-150">Canal Directo</span>
              </div>

              {/* Chat bubble */}
              <div className="bg-white rounded-2xl p-3.5 shadow-xs max-w-[95%] border-t-2 border-[#4f46e5] relative text-left">
                <p className="text-[10px] leading-relaxed text-slate-700 whitespace-pre-wrap font-sans">
                  {activeChatText}
                </p>
                <div className="text-right text-[8px] text-slate-400 mt-1.5 font-mono">
                  12:41 PM ✓✓
                </div>
              </div>

              {/* simulated reschedule trigger panel link */}
              {remindersSubSubView === 'queue' && targetApt && (
                <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-2xl shadow-xxs space-y-1 max-w-[95%] flex flex-col gap-1 text-[10px] text-left">
                  <p className="font-bold text-emerald-850 flex items-center gap-1">🛡️ Motor Smart Rescheduling Activo</p>
                  <p className="text-emerald-700 leading-normal text-[9px]">El cliente puede presionar este simulador para abrir de inmediato su reprogramación libre de Overbooking.</p>
                  <button
                    id="simulate-click-reschedule-link"
                    type="button"
                    onClick={() => {
                      onTriggerSimulatedMobileMessage(targetApt.id, activeTemplate);
                    }}
                    className="mt-1 w-full py-1.5 bg-indigo-650 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-[9px] flex items-center justify-center gap-1 whitespace-nowrap overflow-hidden text-ellipsis px-1.5 cursor-pointer transition-all"
                  >
                    Abrir Portal de Reprogramación <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                  </button>
                </div>
              )}

              {remindersSubSubView === 'alerts' && selectedAlertDetail && (
                <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-2xl shadow-xxs space-y-1 max-w-[95%] flex flex-col gap-1 text-[10px] text-left">
                  <p className="font-bold text-emerald-850 flex items-center gap-1">📣 Beneficio Listo para Transmitir</p>
                  <p className="text-emerald-700 leading-normal text-[9px]">Despacha este cupón de descuento directamente a la cuenta de WhatsApp del dueño.</p>
                  <button
                    id="btn-send-whatsapp-coupon-alert"
                    type="button"
                    onClick={handleSendWhatsAppAlert}
                    className="mt-1 w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-lg text-[10px] flex items-center justify-center gap-1 cursor-pointer transition-all uppercase tracking-wider shadow"
                  >
                     💬 Enviar Cupón por WhatsApp
                  </button>
                </div>
              )}

            </div>

            {/* Note instruction */}
            <div className="text-[9px] text-indigo-700 font-bold text-center mt-3 bg-white/80 py-2 px-1 rounded-2xl border border-indigo-200/50">
              📲 Generación de Cupones dinámicos garantizan un aumento del 27% en recompras.
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
