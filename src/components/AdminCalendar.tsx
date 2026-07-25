/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Appointment, Client, Pet, Service, TimeBlock, DogSize, HairType, SpaBranding } from '../types';
import { Calendar, Clock, Plus, Trash, Edit, Check, AlertCircle, X, ShieldAlert, ChevronLeft, ChevronRight } from 'lucide-react';
import { GROOMERS, CANCELLATION_POLICY_FEE } from '../data/initialData';

interface AdminCalendarProps {
  appointments: Appointment[];
  timeBlocks: TimeBlock[];
  clients: Client[];
  services: Service[];
  branding: SpaBranding;
  onAddAppointment: (appointment: Appointment, client: Client, pet: Pet) => void;
  onCancelAppointment: (appointmentId: string, applyPolicy: boolean) => void;
  onModifyAppointmentStatus: (appointmentId: string, status: Appointment['status'], paymentStatus?: Appointment['paymentStatus']) => void;
  onAddTimeBlock: (block: TimeBlock) => void;
  onDeleteTimeBlock: (blockId: string) => void;
}

export default function AdminCalendar({
  appointments,
  timeBlocks,
  clients,
  services,
  branding,
  onAddAppointment,
  onCancelAppointment,
  onModifyAppointmentStatus,
  onAddTimeBlock,
  onDeleteTimeBlock
}: AdminCalendarProps) {

  const [selectedDate, setSelectedDate] = useState('2026-06-18');
  const [calendarView, setCalendarView] = useState<'day' | 'week' | 'month'>('day');

  // Date offsets
  const handleOffsetDate = (offsetDays: number) => {
    const [year, month, day] = selectedDate.split('-').map(Number);
    const dateObj = new Date(year, month - 1, day);
    dateObj.setDate(dateObj.getDate() + offsetDays);
    const yyyy = dateObj.getFullYear();
    const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
    const dd = String(dateObj.getDate()).padStart(2, '0');
    setSelectedDate(`${yyyy}-${mm}-${dd}`);
  };

  const handleOffsetMonth = (offsetMonths: number) => {
    const [year, month, day] = selectedDate.split('-').map(Number);
    const dateObj = new Date(year, month - 1 + offsetMonths, 1);
    const yyyy = dateObj.getFullYear();
    const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
    // Ensure we don't overflow the days
    const dd = String(Math.min(day, new Date(yyyy, dateObj.getMonth() + 1, 0).getDate())).padStart(2, '0');
    setSelectedDate(`${yyyy}-${mm}-${dd}`);
  };

  // Helper properties
  const weekDays = useMemo(() => {
    const [year, month, day] = selectedDate.split('-').map(Number);
    const dateObj = new Date(year, month - 1, day);
    const dayOfWeek = dateObj.getDay(); // 0 = Sunday, 1 = Monday...
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    
    const monday = new Date(dateObj);
    monday.setDate(dateObj.getDate() + diffToMonday);
    
    const days = [];
    for (let i = 0; i < 7; i++) {
      const current = new Date(monday);
      current.setDate(monday.getDate() + i);
      const yyyy = current.getFullYear();
      const mm = String(current.getMonth() + 1).padStart(2, '0');
      const dd = String(current.getDate()).padStart(2, '0');
      const dateStr = `${yyyy}-${mm}-${dd}`;
      
      const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
      days.push({
        dateStr,
        dayName: dayNames[current.getDay()],
        dayNum: current.getDate(),
        monthNum: current.getMonth() + 1,
        fullLabel: current.toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'short' }),
        rawDate: current
      });
    }
    return days;
  }, [selectedDate]);

  const monthGrid = useMemo(() => {
    const [year, month, day] = selectedDate.split('-').map(Number);
    const firstDayOfMonth = new Date(year, month - 1, 1);
    const lastDayOfMonth = new Date(year, month, 0);
    const totalDays = lastDayOfMonth.getDate();
    
    const startDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sunday, 1 = Monday...
    const blankCellsCount = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;
    
    const grid = [];
    
    // Previous month filler
    const prevMonthLastDay = new Date(year, month - 1, 0).getDate();
    for (let i = blankCellsCount - 1; i >= 0; i--) {
      const dNum = prevMonthLastDay - i;
      const prevDate = new Date(year, month - 2, dNum);
      const yyyy = prevDate.getFullYear();
      const mm = String(prevDate.getMonth() + 1).padStart(2, '0');
      const dd = String(prevDate.getDate()).padStart(2, '0');
      grid.push({
        dayNum: dNum,
        dateStr: `${yyyy}-${mm}-${dd}`,
        isCurrentMonth: false,
        key: `prev-${dNum}`
      });
    }
    
    // Current month days
    for (let d = 1; d <= totalDays; d++) {
      const yyyy = year;
      const mm = String(month).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      grid.push({
        dayNum: d,
        dateStr: `${yyyy}-${mm}-${dd}`,
        isCurrentMonth: true,
        key: `curr-${d}`
      });
    }
    
    // Next month filler
    const totalCells = grid.length <= 35 ? 35 : 42;
    const remainingCells = totalCells - grid.length;
    for (let i = 1; i <= remainingCells; i++) {
      const nextDate = new Date(year, month, i);
      const yyyy = nextDate.getFullYear();
      const mm = String(nextDate.getMonth() + 1).padStart(2, '0');
      const dd = String(nextDate.getDate()).padStart(2, '0');
      grid.push({
        dayNum: i,
        dateStr: `${yyyy}-${mm}-${dd}`,
        isCurrentMonth: false,
        key: `next-${i}`
      });
    }
    
    return grid;
  }, [selectedDate]);

  const currentMonthName = useMemo(() => {
    const [year, month, day] = selectedDate.split('-').map(Number);
    const monthNames = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    return `${monthNames[month - 1]} ${year}`;
  }, [selectedDate]);
  
  // Modals / forms states
  const [showAddMenu, setShowAddMenu] = useState<'appointment' | 'block' | null>(null);
  
  // Custom Appointment Form State
  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [petName, setPetName] = useState('');
  const [petBreed, setPetBreed] = useState('');
  const [petWeight, setPetWeight] = useState(10);
  const [petHairType, setPetHairType] = useState<HairType>('corto');
  const [petSpecies, setPetSpecies] = useState<'perro' | 'gato'>('perro');
  const [selectedServiceId, setSelectedServiceId] = useState(services[0]?.id || '');
  const [selectedTime, setSelectedTime] = useState('10:00');
  const [selectedGroomer, setSelectedGroomer] = useState(GROOMERS[0]);
  const [warningNotes, setWarningNotes] = useState('');
  const [formValidationMsg, setFormValidationMsg] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('2026-06-18');

  // Autocomplete / Search from existing database State
  const [dbSearchQuery, setDbSearchQuery] = useState('');
  const [selectedDbClient, setSelectedDbClient] = useState<Client | null>(null);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [showOwnerSearchDropdown, setShowOwnerSearchDropdown] = useState(false);

  const searchedDbClients = useMemo(() => {
    if (!dbSearchQuery.trim()) return [];
    const query = dbSearchQuery.toLowerCase();
    return clients.filter(c => 
      c.name.toLowerCase().includes(query) || 
      c.phone.toLowerCase().includes(query) || 
      (c.email && c.email.toLowerCase().includes(query))
    );
  }, [clients, dbSearchQuery]);

  const handleSelectDbClient = (client: Client) => {
    setOwnerName(client.name);
    setOwnerPhone(client.phone);
    setSelectedDbClient(client);
    setDbSearchQuery(client.name);
    setShowSearchDropdown(false);
    setShowOwnerSearchDropdown(false);
  };

  const handleSelectDbPet = (pet: Pet) => {
    setPetName(pet.name);
    setPetBreed(pet.breed);
    setPetWeight(pet.weight || 5);
    setPetHairType(pet.hairType || 'corto');
    setPetSpecies(pet.species || 'perro');
  };

  const handleClearSelectedDbClient = () => {
    setSelectedDbClient(null);
    setDbSearchQuery('');
    setOwnerName('');
    setOwnerPhone('');
    setPetName('');
    setPetBreed('');
    setPetWeight(10);
    setPetHairType('corto');
    setPetSpecies('perro');
    setShowSearchDropdown(false);
    setShowOwnerSearchDropdown(false);
  };

  // Block form states
  const [blockReason, setBlockReason] = useState('');
  const [blockStart, setBlockStart] = useState('13:00');
  const [blockEnd, setBlockEnd] = useState('14:00');
  const [allowOverbooking, setAllowOverbooking] = useState(false);

  // States for sending WhatsApp and Generating PDF Report
  const [selectedReportAppointment, setSelectedReportAppointment] = useState<Appointment | null>(null);
  const [groomingSkinCheck, setGroomingSkinCheck] = useState('Sano');
  const [groomingEarsCheck, setGroomingEarsCheck] = useState('Limpios');
  const [groomingTeethCheck, setGroomingTeethCheck] = useState('Sano');
  const [groomingNailsCheck, setGroomingNailsCheck] = useState('Recortadas & Limadas');
  const [groomingBehaviorCheck, setGroomingBehaviorCheck] = useState('Ejemplar 🌟');
  const [groomingStylistNotes, setGroomingStylistNotes] = useState('');
  const [nextBathDate, setNextBathDate] = useState('');

  const reportData = useMemo(() => {
    if (!selectedReportAppointment) return null;
    
    // Look up in database lists
    const client = clients.find(c => c.id === selectedReportAppointment.clientId);
    const pet = client?.pets.find(p => p.id === selectedReportAppointment.petId);
    const service = services.find(s => s.id === selectedReportAppointment.serviceId);
    
    return {
      clientName: client?.name || 'Cliente de Spa',
      clientPhone: client?.phone || '',
      petName: pet?.name || 'Mascota',
      petBreed: pet?.breed || 'Mestizo',
      petWeight: pet?.weight || 10,
      petHairType: pet?.hairType || 'corto',
      petSpecies: pet?.species || 'perro',
      serviceName: service?.name || 'Grooming Completo',
      groomerName: selectedReportAppointment.groomerName || 'Estilista Profesional',
      price: selectedReportAppointment.price,
      deposit: selectedReportAppointment.depositCharged,
      paidAmount: selectedReportAppointment.price - selectedReportAppointment.depositCharged
    };
  }, [selectedReportAppointment, clients, services]);

  const handleOpenReportModal = (apt: Appointment) => {
    setSelectedReportAppointment(apt);
    setGroomingSkinCheck('Sano');
    setGroomingEarsCheck('Limpios');
    setGroomingTeethCheck('Sano');
    setGroomingNailsCheck('Recortadas & Limadas');
    setGroomingBehaviorCheck('Ejemplar 🌟');
    
    // Set suggested next bath date to exactly 28 days (4 weeks) from appointment date
    const baseDate = new Date(apt.date);
    if (!isNaN(baseDate.getTime())) {
      baseDate.setDate(baseDate.getDate() + 28);
      const yyyy = baseDate.getFullYear();
      const mm = String(baseDate.getMonth() + 1).padStart(2, '0');
      const dd = String(baseDate.getDate()).padStart(2, '0');
      setNextBathDate(`${yyyy}-${mm}-${dd}`);
    } else {
      setNextBathDate('2026-07-16');
    }

    const service = services.find(s => s.id === apt.serviceId);
    setGroomingStylistNotes(`Mascota muy alegre y cooperadora. Se aplicó loción nutritiva post-baño y limpieza profunda de oídos. Pelaje desenredado con éxito.`);
  };

  // Interactive scheduler computations
  const dayAppointments = useMemo(() => {
    return appointments
      .filter(a => a.date === selectedDate)
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [appointments, selectedDate]);

  const dayBlocks = useMemo(() => {
    return timeBlocks.filter(b => b.date === selectedDate);
  }, [timeBlocks, selectedDate]);

  // Size derivation based on weight
  const derivedSize = (weight: number | string): DogSize => {
    const w = Number(weight) || 0;
    if (w <= 6) return 'pequeño';
    if (w <= 15) return 'mediano';
    if (w <= 30) return 'grande';
    return 'gigante';
  };

  // Check Overlapping Logic
  const checkOverlap = (
    dateStr: string,
    timeStr: string,
    durationMin: number,
    excludeAptId?: string
  ): { hasConflict: boolean; reason: string } => {
    const [h, m] = timeStr.split(':').map(Number);
    const startMins = h * 60 + m;
    const endMins = startMins + durationMin;

    // Check with day appointments
    const dayApts = appointments.filter(a => a.date === dateStr && a.status !== 'cancelada' && a.id !== excludeAptId);
    for (const apt of dayApts) {
      const [ah, am] = apt.time.split(':').map(Number);
      const aStart = ah * 60 + am;
      const aEndTotal = aStart + apt.duration + apt.bufferTime; // Overbooking checks active session + cleanup buffer space
      
      if (startMins < aEndTotal && endMins > aStart) {
        // Resolve pet name
        let pName = 'Mascota';
        const client = clients.find(c => c.id === apt.clientId);
        if (client) {
          const pet = client.pets.find(p => p.id === apt.petId);
          if (pet) pName = pet.name;
        }
        return {
          hasConflict: true,
          reason: `Solapamiento detectado con la cita de ${pName} (${apt.time} - duración + buffer de limpieza)`
        };
      }
    }

    // Check with day blocks
    const dayBls = timeBlocks.filter(b => b.date === dateStr);
    for (const b of dayBls) {
      const [sh, sm] = b.startTime.split(':').map(Number);
      const [eh, em] = b.endTime.split(':').map(Number);
      const bStart = sh * 60 + sm;
      const bEnd = eh * 60 + em;

      if (startMins < bEnd && endMins > bStart) {
        return {
          hasConflict: true,
          reason: `Solapamiento con bloqueo técnico: "${b.reason}" (${b.startTime} - ${b.endTime})`
        };
      }
    }

    return { hasConflict: false, reason: '' };
  };

  // Submit appointment manually
  const handleSubmitAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    setFormValidationMsg('');
    
    if (!ownerName || !petName || !petBreed) {
      setFormValidationMsg('Por favor completa todos los campos requeridos (*).');
      return;
    }

    // Resolve service properties
    const serv = services.find(s => s.id === selectedServiceId) || services[0];
    const pSize = derivedSize(petWeight);
    const baseDuration = serv.durationMin[pSize];
    const basePrice = serv.priceMap[pSize];
    const buffer = serv.bufferMin;

    // Check for overlap / overbook block
    const overlapResult = checkOverlap(appointmentDate, selectedTime, baseDuration + buffer);
    if (overlapResult.hasConflict) {
      if (!allowOverbooking) {
        setFormValidationMsg(`⚠️ Overbooking Rechazado: ${overlapResult.reason}. Si consideras que es de suma necesidad registrarla de igual manera, marca la casilla "Permitir Overbooking" abajo.`);
        return;
      }
    }

    // Resolve database client match either by selection or exactly matching name
    const matchedClient = selectedDbClient || clients.find(c => c.name.toLowerCase().trim() === ownerName.toLowerCase().trim());
    const clientId = matchedClient ? matchedClient.id : ('c_man_' + Math.random().toString(36).substr(2, 5));
    
    // Find matching pet name within the matched client to reuse ID, or generate new
    const existingPet = matchedClient ? matchedClient.pets.find(p => p.name.toLowerCase().trim() === petName.toLowerCase().trim()) : null;
    const petId = existingPet ? existingPet.id : ('p_man_' + Math.random().toString(36).substr(2, 5));
    
    const aptId = 'apt_man_' + Math.random().toString(36).substr(2, 5);

    const newPet: Pet = {
      id: petId,
      name: petName,
      breed: petBreed,
      size: pSize,
      hairType: petHairType,
      weight: Number(petWeight) || 0,
      behaviorAlerts: warningNotes ? [warningNotes] : [],
      notes: 'Ingreso manual por recepción',
      species: petSpecies,
      ownerId: clientId
    };

    const newClient: Client = matchedClient ? {
      ...matchedClient,
      name: ownerName,
      phone: ownerPhone || matchedClient.phone || 'Sin fono',
      pets: matchedClient.pets.some(p => p.id === petId)
        ? matchedClient.pets.map(p => p.id === petId ? newPet : p)
        : [...matchedClient.pets, newPet]
    } : {
      id: clientId,
      name: ownerName,
      phone: ownerPhone || 'Sin fono',
      email: branding.email || 'recepcion@tekgroom.com',
      pets: [newPet]
    };

    const newApt: Appointment = {
      id: aptId,
      clientId,
      petId,
      serviceId: selectedServiceId,
      date: appointmentDate,
      time: selectedTime,
      duration: baseDuration,
      bufferTime: buffer,
      price: basePrice,
      depositCharged: 0, // Paid physically in local
      status: 'confirmada',
      paymentStatus: 'pendiente',
      paymentMethod: 'efectivo',
      extras: [],
      tip: 0,
      groomerName: selectedGroomer,
      notes: 'Creado por recepcionista en local'
    };

    onAddAppointment(newApt, newClient, newPet);
    
    // reset form fields
    setOwnerName('');
    setOwnerPhone('');
    setPetName('');
    setPetBreed('');
    setWarningNotes('');
    setAllowOverbooking(false);
    setShowAddMenu(null);
  };

  // Submit blocks manually
  const handleSubmitBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockReason) return;
    
    // Check overlaps for block period
    const [sh, sm] = blockStart.split(':').map(Number);
    const [eh, em] = blockEnd.split(':').map(Number);
    const duration = (eh * 60 + em) - (sh * 60 + sm);

    const check = checkOverlap(selectedDate, blockStart, duration);
    if (check.hasConflict) {
      alert(`No se puede agendar el bloqueo: ${check.reason}`);
      return;
    }

    const newBlk: TimeBlock = {
      id: 'tb_' + Math.random().toString(36).substr(2, 5),
      date: selectedDate,
      startTime: blockStart,
      endTime: blockEnd,
      reason: blockReason
    };

    onAddTimeBlock(newBlk);
    setBlockReason('');
    setShowAddMenu(null);
  };

  // Visual grids representation for shop hour timeline (09:00 to 18:00)
  const timelineHours = useMemo(() => {
    const hours = [];
    for (let h = 9; h <= 18; h++) {
      hours.push(`${h.toString().padStart(2, '0')}:00`);
    }
    return hours;
  }, []);

  return (
    <div id="admin-calendar-root" className="grid grid-cols-1 xl:grid-cols-4 gap-6 animate-fade-in">
      
      {/* 1. Date Selector sidebar & Action control panel */}
      <div className="xl:col-span-1 border border-slate-200 bg-white rounded-3xl p-6 space-y-5 h-fit shadow-xs">
        <div>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2.5 block">Día de Operación</h3>
          <input
            id="admin-calendar-selected-date"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full text-xs font-mono font-bold border border-slate-200 rounded-xl px-3.5 py-3 focus:ring-2 focus:ring-indigo-600 focus:outline-none cursor-pointer text-slate-800 bg-slate-50 transition-all"
          />
        </div>

        {/* Action triggers */}
        <div className="space-y-2 pt-4 border-t border-slate-200">
          <button
            id="btn-add-appt-menu"
            onClick={() => {
              setAppointmentDate(selectedDate);
              setShowAddMenu('appointment');
            }}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-indigo-200"
          >
            <Plus className="h-4 w-4" /> Registrar Cita Manual
          </button>
          
          <button
            id="btn-add-block-menu"
            onClick={() => setShowAddMenu('block')}
            className="w-full py-3 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl transition-all border border-slate-200 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Clock className="h-4 w-4 text-indigo-600" /> Bloquear Agenda
          </button>
        </div>

        {/* Quick legend info keys */}
        <div className="pt-4 border-t border-slate-200 space-y-2.5 text-[10px] text-slate-500">
          <p className="font-display font-black text-slate-400 uppercase tracking-widest mb-1 shadow-xxs">Simbología del Spa</p>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-indigo-50 border border-indigo-200 inline-block" />
            <span className="font-semibold text-slate-600">Turno Agendado / En proceso</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-emerald-50 border border-emerald-250 inline-block" />
            <span className="font-semibold text-slate-600">Servicio Terminado & Cerrado</span>
          </div>
          <div className="flex items-center gap-1.5 font-bold text-slate-700">
            <span className="h-3 w-3 rounded bg-stripes inline-block border border-slate-200" />
            <span>🧹 Buffer Técnico (Mantenimiento)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-rose-150 bg-rose-50 border border-rose-300 inline-block" />
            <span className="font-semibold text-slate-600">Bloqueo Técnico Activo</span>
          </div>
        </div>


      </div>

      {/* 2. Visual Chronological Calendar column layout */}
      <div className="xl:col-span-3 border border-slate-200 bg-white rounded-3xl p-6 shadow-xs min-h-[500px]">
        
        {/* Navigation & Multi-View controls */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-5 border-b border-slate-100 mb-6">
          <div className="space-y-1 text-left">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest block font-sans">
              Calendario Administrador de Operaciones
            </h3>
            <div className="flex flex-wrap items-center gap-2 text-slate-650">
              <button 
                type="button"
                onClick={() => {
                  if (calendarView === 'day') handleOffsetDate(-1);
                  else if (calendarView === 'week') handleOffsetDate(-7);
                  else if (calendarView === 'month') handleOffsetMonth(-1);
                }}
                className="p-1 px-1.5 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-650 transition-all cursor-pointer"
                title="Anterior"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              
              <span className="text-xs font-bold text-slate-800 font-mono">
                {calendarView === 'day' && new Date(selectedDate).toLocaleDateString('es-CL', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}
                {calendarView === 'week' && `Semana del ${weekDays[0].dayNum}/${weekDays[0].monthNum} al ${weekDays[6].dayNum}/${weekDays[6].monthNum}`}
                {calendarView === 'month' && currentMonthName}
              </span>

              <button 
                type="button"
                onClick={() => {
                  if (calendarView === 'day') handleOffsetDate(1);
                  else if (calendarView === 'week') handleOffsetDate(7);
                  else if (calendarView === 'month') handleOffsetMonth(1);
                }}
                className="p-1 px-1.5 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-650 transition-all cursor-pointer"
                title="Siguiente"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedDate('2026-06-19');
                }}
                className="text-[9.5px]/none font-black text-indigo-700 bg-indigo-50 border border-indigo-150 px-2.5 py-1.5 rounded-lg uppercase tracking-wider hover:bg-indigo-100 transition-all cursor-pointer ml-1"
              >
                Hoy
              </button>
            </div>
          </div>

          {/* Tab buttons switcher */}
          <div className="flex items-center bg-slate-100/80 p-1 rounded-xl border border-slate-200 shrink-0 self-end sm:self-auto font-sans font-bold">
            <button
              type="button"
              id="tab-view-day"
              onClick={() => setCalendarView('day')}
              className={`px-3 py-1.5 text-[10.5px] font-black rounded-lg transition-all cursor-pointer ${
                calendarView === 'day' 
                  ? 'bg-white text-indigo-700 shadow-2xs border border-slate-200/40' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Día
            </button>
            <button
              type="button"
              id="tab-view-week"
              onClick={() => setCalendarView('week')}
              className={`px-3 py-1.5 text-[10.5px] font-black rounded-lg transition-all cursor-pointer ${
                calendarView === 'week' 
                  ? 'bg-white text-indigo-700 shadow-2xs border border-slate-200/40' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Semana
            </button>
            <button
              type="button"
              id="tab-view-month"
              onClick={() => setCalendarView('month')}
              className={`px-3 py-1.5 text-[10.5px] font-black rounded-lg transition-all cursor-pointer ${
                calendarView === 'month' 
                  ? 'bg-white text-indigo-700 shadow-2xs border border-slate-200/40' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Mes
            </button>
          </div>
        </div>

        {calendarView === 'day' && (
          dayAppointments.length === 0 && dayBlocks.length === 0 ? (
            <div className="py-24 text-center text-gray-400 text-xs flex flex-col items-center justify-center gap-2 animate-fade-in">
              <Clock className="h-10 w-10 text-gray-300" />
              <p>No se registran actividades para este día.</p>
              <p className="text-[10px] text-gray-500 max-w-xs leading-relaxed">Prueba ingresando una cita manual o abre el portal web de reservas 24/7 para simular entrada de dueños.</p>
            </div>
          ) : (
            <div className="relative space-y-3 animate-fade-in">
            
            {/* Visual list rendering */}
            <div className="space-y-4">
              
              {/* Render Technical Blockouts */}
              {dayBlocks.map((block) => (
                <div key={block.id} className="bg-red-50 border border-red-200 rounded-xl p-4 flex justify-between items-center text-xs">
                  <div className="flex items-center gap-3">
                    <div className="bg-red-100 text-red-800 font-mono font-bold px-2.5 py-1 rounded">
                      🚫 {block.startTime} - {block.endTime}
                    </div>
                    <div>
                      <p className="font-bold text-red-950">{block.reason}</p>
                      <p className="text-[10px] text-red-700">Agenda deshabilitada / Overbooking bloqueado</p>
                    </div>
                  </div>
                  <button
                    id={`delete-block-${block.id}`}
                    onClick={() => onDeleteTimeBlock(block.id)}
                    className="text-red-500 hover:text-red-800 font-bold text-xs"
                    title="Remover bloqueo"
                  >
                    Desbloquear
                  </button>
                </div>
              ))}

              {/* Render Appointments */}
              {dayAppointments.map((apt) => {
                const service = services.find(s => s.id === apt.serviceId);
                // Resolve owner and pet details
                let owner = null;
                let pet = null;
                const client = clients.find(c => c.id === apt.clientId);
                if (client) {
                  owner = client;
                  pet = client.pets.find(p => p.id === apt.petId);
                }

                const isCompleted = apt.status === 'completada';
                const isCanceled = apt.status === 'cancelada';

                // Calculate end appointment time
                const [sh, sm] = apt.time.split(':').map(Number);
                const startsInMin = sh * 60 + sm;
                const endInMin = startsInMin + apt.duration;
                
                const eh = Math.floor(endInMin / 60);
                const em = endInMin % 60;
                const endTimeStr = `${eh.toString().padStart(2, '0')}:${em.toString().padStart(2, '0')}`;

                // Calculate cleanup buffer end
                const bufferEndInMin = endInMin + apt.bufferTime;
                const beh = Math.floor(bufferEndInMin / 60);
                const bem = bufferEndInMin % 60;
                const bufferEndTimeStr = `${beh.toString().padStart(2, '0')}:${bem.toString().padStart(2, '0')}`;

                return (
                  <div key={apt.id} className="space-y-1.5 animate-slide-in">
                    
                    {/* Primary ticket layout */}
                    <div className={`p-5 rounded-3xl border transition-all ${
                      isCanceled ? 'bg-slate-100/75 border-slate-200 text-slate-400 line-through' :
                      isCompleted ? 'bg-emerald-50/20 border-emerald-200 text-emerald-900 shadow-xs' :
                      'bg-indigo-50/20 border-indigo-200 text-indigo-950 shadow-xs'
                    }`}>
                      
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        
                        {/* Time & Pet indicators */}
                        <div className="flex items-start gap-4">
                          <div className={`text-center py-2 px-3 rounded-2xl min-w-[76px] font-mono font-bold ${
                            isCanceled ? 'bg-slate-200 text-slate-500' :
                            isCompleted ? 'bg-emerald-100 text-emerald-800' : 'bg-indigo-100 text-indigo-800'
                          }`}>
                            <span className="text-sm block">{apt.time}</span>
                            <span className="text-[10px] text-slate-500 font-mono font-medium block mt-1">A {endTimeStr}</span>
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              {pet && (
                                <h4 className="font-display font-black text-sm text-slate-900">{pet.name}</h4>
                              )}
                              <span className="text-[9px] font-bold font-sans bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-lg text-slate-500 uppercase tracking-widest leading-none">
                                {pet?.breed} ({pet?.weight} kg, {pet?.hairType})
                              </span>
                            </div>

                            <p className="text-xs font-semibold text-slate-800">{service?.name}</p>
                            <p className="text-[11px] text-slate-500">Dueño: <span className="font-medium text-slate-850">{owner?.name || 'Manual'}</span> ({owner?.phone}) • Estilista: <span className="font-bold text-indigo-600">{apt.groomerName}</span></p>
                            
                            {/* Warning notification on client banner */}
                            {pet && pet.behaviorAlerts.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1.5">
                                {pet.behaviorAlerts.map(a => (
                                  <span key={a} className="inline-flex items-center gap-1 text-[10px] font-bold bg-rose-50 border border-rose-150 text-rose-700 px-2 rounded-md">
                                    🚨 Alerta: {a}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Financial and status modifying operations */}
                        <div className="text-right flex flex-col items-end gap-2.5">
                          <div className="font-mono text-right">
                            <span className="text-[9px] font-mono text-slate-400 block uppercase">Costo Tratamiento</span>
                            <span className="text-sm font-sans font-bold text-slate-900 block">${apt.price.toLocaleString('es-CL')}</span>
                            {apt.depositCharged > 0 && (
                              <span className="text-[9px] text-emerald-700 block font-bold">Anticipo: -${apt.depositCharged.toLocaleString('es-CL')}</span>
                            )}
                          </div>

                          {/* Quick Admin Actions */}
                          {!isCanceled && (
                            <div className="flex items-center gap-1.5">
                              {!isCompleted && (
                                <button
                                  id={`btn-complete-apt-${apt.id}`}
                                  onClick={() => onModifyAppointmentStatus(apt.id, 'completada', 'pagado_total')}
                                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] rounded-lg transition-all cursor-pointer"
                                >
                                  ✓ Completar
                                </button>
                              )}
                              
                              <button
                                id={`btn-cancel-apt-${apt.id}`}
                                onClick={() => {
                                    const applyPlc = window.confirm('¿Aplicar multa por inasistencia tardía ($10,000 COP)? El anticipo será retenido.');
                                    onCancelAppointment(apt.id, applyPlc);
                                }}
                                className="px-3 py-1 bg-slate-50 text-rose-650 border border-slate-200 hover:bg-rose-50 hover:text-rose-700 font-bold text-[10px] rounded-lg transition-all cursor-pointer"
                              >
                                Cancelar
                              </button>
                            </div>
                          )}

                          {isCanceled && (
                            <span className="text-[10px] font-mono text-rose-600 bg-rose-100 px-2.5 py-1 rounded-md uppercase font-black tracking-wider">
                              Cancelada
                            </span>
                          )}
                          {isCompleted && (
                            <div className="flex flex-col items-end gap-1.5 mt-0.5">
                              <span className="text-[10px] font-mono text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-md uppercase font-black tracking-wider">
                                Completada & Pagado
                              </span>
                              <button
                                id={`btn-report-apt-${apt.id}`}
                                onClick={() => handleOpenReportModal(apt)}
                                className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] rounded-lg transition-all cursor-pointer flex items-center gap-1 shadow-xs uppercase tracking-wider"
                              >
                                💬 WhatsApp & PDF
                              </button>
                            </div>
                          )}
                        </div>

                      </div>

                    </div>

                    {/* Visually Segmented Cleanup/Desinfect buffer below the appt if not canceled */}
                    {!isCanceled && (
                      <div className="relative mx-6 py-2.5 px-4 bg-slate-50 border border-dashed border-slate-200 rounded-2xl flex justify-between items-center text-[10px] font-mono text-slate-500">
                        <span className="flex items-center gap-1 text-slate-700 font-semibold">
                          🧹 Saneamiento de Cabina: {endTimeStr} - {bufferEndTimeStr}
                        </span>
                        <span className="text-[9px] font-mono text-slate-400 bg-white px-2 py-0.5 rounded-lg border border-slate-200">
                          {apt.bufferTime} min buffer (Limpieza profunda)
                        </span>
                      </div>
                    )}

                  </div>
                );
              })}

            </div>

          </div>
        )
        )}

        {calendarView === 'week' && (
          <div className="animate-fade-in mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3">
              {weekDays.map((day) => {
                const dayApts = appointments.filter(a => a.date === day.dateStr).sort((a, b) => a.time.localeCompare(b.time));
                const dayBlks = timeBlocks.filter(b => b.date === day.dateStr);
                const isToday = day.dateStr === '2026-06-19'; // simulated today date
                const isSelected = day.dateStr === selectedDate;
                
                return (
                  <div 
                    key={day.dateStr} 
                    className={`flex flex-col rounded-2xl border p-3 transition-all min-h-[380px] text-left ${
                      isSelected ? 'ring-2 ring-indigo-600 bg-indigo-50/10 border-indigo-200 shadow-sm' :
                      isToday ? 'bg-amber-50/20 border-amber-200' : 'bg-slate-50/40 border-slate-200'
                    }`}
                  >
                    <div className="pb-2 border-b border-slate-100 flex justify-between items-center mb-2">
                      <div className="text-left">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">{day.dayName}</span>
                        <span className={`text-base font-display font-black leading-none ${
                          isToday ? 'text-amber-600' : isSelected ? 'text-indigo-600' : 'text-slate-850'
                        }`}>
                          {day.dayNum}
                        </span>
                      </div>
                      <span className="text-[9px] font-mono px-1.5 py-0.5 bg-slate-100 border border-slate-200/60 rounded text-slate-500 font-bold">
                        {dayApts.length}
                      </span>
                    </div>

                    {/* Day content flow */}
                    <div className="flex-1 space-y-1.5 overflow-y-auto max-h-[290px] pr-1">
                      {dayBlks.map((blk) => (
                        <div key={blk.id} className="p-1 px-1.5 bg-rose-50 border border-rose-150 rounded text-[9px] text-rose-800 leading-tight">
                          <span className="font-bold">🚫 {blk.startTime}</span>
                          <p className="truncate font-semibold text-[8px] text-rose-600">{blk.reason}</p>
                        </div>
                      ))}

                      {dayApts.length === 0 && dayBlks.length === 0 ? (
                        <div className="h-28 flex flex-col items-center justify-center text-center text-[10px] text-slate-400 font-sans mt-3">
                          <span className="opacity-40 font-semibold">🐾 Libre</span>
                        </div>
                      ) : (
                        dayApts.map((apt) => {
                          const serv = services.find(s => s.id === apt.serviceId);
                          const client = clients.find(c => c.id === apt.clientId);
                          const pet = client?.pets.find(p => p.id === apt.petId);
                          const isCompleted = apt.status === 'completada';
                          const isCanceled = apt.status === 'cancelada';
                          
                          return (
                            <div 
                              key={apt.id} 
                              className={`p-1.5 rounded-xl text-[9.5px] border leading-normal text-left ${
                                isCanceled ? 'bg-slate-100 border-slate-200 text-slate-400 line-through' :
                                isCompleted ? 'bg-emerald-50/70 border-emerald-150 text-emerald-950' : 'bg-white border-indigo-150 text-indigo-950 shadow-2xs'
                              }`}
                            >
                              <div className="font-mono text-[8px] text-slate-500 font-bold mb-0.5 flex justify-between">
                                  <span>⏱️ {apt.time}</span>
                                  <span className="text-[7.5px] font-sans font-bold text-indigo-600">{apt.groomerName.split(' ')[0]}</span>
                              </div>
                              <p className="font-bold text-slate-850 truncate text-[9px]">
                                {pet?.name || 'Manual'} <span className="font-normal text-[8px] text-slate-400">({pet?.breed || 'S/R'})</span>
                              </p>
                              <p className="text-[8px] text-slate-500 truncate">{serv?.name}</p>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Action buttons at card footer */}
                    <div className="pt-2 mt-2 border-t border-slate-100 flex gap-1 justify-between items-center text-[9px]">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDate(day.dateStr);
                          setCalendarView('day');
                        }}
                        className="w-full text-center py-1 bg-slate-100 hover:bg-slate-250 hover:bg-indigo-650 hover:text-white text-slate-705 font-bold rounded-lg transition-all cursor-pointer"
                      >
                        Abrir Día ▸
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {calendarView === 'month' && (
          <div className="animate-fade-in mt-4">
            <div className="space-y-4">
              {/* Month Days Column Headers */}
              <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest pb-1 border-b border-slate-100">
                <div>Lu</div>
                <div>Ma</div>
                <div>Mi</div>
                <div>Ju</div>
                <div>Vi</div>
                <div>Sá</div>
                <div>Do</div>
              </div>

              {/* Month Days Grid Cells */}
              <div className="grid grid-cols-7 gap-1.5 md:gap-2">
                {monthGrid.map((cell) => {
                  const cellApts = appointments.filter(a => a.date === cell.dateStr).sort((a, b) => a.time.localeCompare(b.time));
                  const cellBlks = timeBlocks.filter(b => b.date === cell.dateStr);
                  const isToday = cell.dateStr === '2026-06-19';
                  const isSelected = cell.dateStr === selectedDate;
                  
                  const dailyTotalRevenue = cellApts
                    .filter(a => a.status !== 'cancelada')
                    .reduce((sum, current) => sum + current.price, 0);

                  return (
                    <div
                      key={cell.key}
                      onClick={() => {
                        setSelectedDate(cell.dateStr);
                      }}
                      onDoubleClick={() => {
                        setSelectedDate(cell.dateStr);
                        setCalendarView('day');
                      }}
                      className={`min-h-[105px] p-2 rounded-xl text-left border flex flex-col justify-between transition-all cursor-pointer ${
                        isSelected ? 'ring-2 ring-indigo-600 bg-indigo-50/10 border-indigo-200' :
                        isToday ? 'bg-amber-50/20 border-amber-200' :
                        cell.isCurrentMonth ? 'bg-white border-slate-200 hover:border-indigo-400' : 'bg-slate-50/60 border-slate-150 text-slate-400'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className={`text-[11px] font-display font-black leading-none ${
                          isToday ? 'text-amber-600 font-extrabold' :
                          isSelected ? 'text-indigo-600' :
                          cell.isCurrentMonth ? 'text-slate-800' : 'text-slate-400'
                        }`}>
                          {cell.dayNum}
                        </span>
                        
                        {cellApts.length > 0 && cell.isCurrentMonth && (
                          <span className="text-[8px] font-bold px-1 py-0.5 bg-indigo-50 text-indigo-700 rounded-md">
                             {cellApts.length} C
                          </span>
                        )}
                      </div>

                      {/* Render small summary list or colored badges inside month cells */}
                      <div className="flex-1 space-y-1 overflow-hidden min-h-[45px]">
                        {cellApts.length > 0 && cell.isCurrentMonth ? (
                          <div className="space-y-0.5 max-h-[50px] overflow-hidden">
                            {cellApts.slice(0, 2).map(apt => {
                              const c = clients.find(cl => cl.id === apt.clientId);
                              const p = c?.pets.find(pe => pe.id === apt.petId);
                              return (
                                <div key={apt.id} className="text-[8px] font-sans truncate bg-slate-50 hover:bg-slate-250 text-slate-655 rounded px-1 py-0.5 flex justify-between gap-1 items-center font-semibold text-left">
                                  <span className="font-mono text-indigo-600 font-bold">{apt.time}</span>
                                  <span className="truncate flex-1 font-semibold text-[7.5px]">{p ? p.name : 'Cita'}</span>
                                </div>
                              );
                            })}
                            {cellApts.length > 2 && (
                              <div className="text-[7.5px] text-indigo-500 font-bold text-center mt-0.5">
                                +{cellApts.length - 2} más...
                              </div>
                            )}
                          </div>
                        ) : null}

                        {/* Technical blockade cell summary */}
                        {cellBlks.length > 0 && cell.isCurrentMonth && (
                          <div className="text-[7.5px] font-semibold text-rose-600 bg-rose-50 border border-rose-100 rounded px-1 py-0.5 text-center mt-0.5 block truncate">
                            🚫 Bloqueo
                          </div>
                        )}
                      </div>

                      {/* Monetary daily estimation volume */}
                      {dailyTotalRevenue > 0 && cell.isCurrentMonth ? (
                        <div className="text-[8.5px] font-mono font-bold text-emerald-700 text-right shrink-0 mt-1 leading-none">
                          ${dailyTotalRevenue.toLocaleString('es-CL')}
                        </div>
                      ) : (
                        <div className="h-2.5 shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>
              <p className="text-[9.5px] text-slate-450 mt-2 text-center text-slate-400 font-medium font-sans">
                💡 Haz clic en cualquier día para seleccionarlo en el panel izquierdo. Haz <b>doble clic</b> para abrir la agenda de ese día.
              </p>
            </div>
          </div>
        )}

      </div>

      {/* ADAPTIVE MODALS: REGISTER MANUAL OR TIME BLOCK CHRONOLOGY */}
      {showAddMenu === 'appointment' && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-start justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl p-6 w-full max-w-lg shadow-2xl relative space-y-4 my-8 md:my-auto">
            <button
              id="close-add-appt-modal"
              onClick={() => setShowAddMenu(null)}
              className="absolute right-4 top-4 text-gray-400 hover:text-gray-950"
            >
              <X className="h-5 w-5" />
            </button>

            <div>
              <h3 className="text-sm font-sans font-bold text-gray-900 flex items-center gap-1.5 uppercase">
                📖 Recepción: Agendar Cita Física / Manual
              </h3>
              <p className="text-[11px] text-gray-500">Completa los datos de forma rápida para reservar en local.</p>
            </div>

            {formValidationMsg && (
              <div className="p-3 bg-red-50 text-red-800 rounded-xl text-xs font-bold font-sans">
                {formValidationMsg}
              </div>
            )}

            <form onSubmit={handleSubmitAppointment} className="space-y-4 text-xs">
              
              {/* AUTOCOMPLETE FROM DATABASE SECTION */}
              <div id="db-autocomplete-panel" className="bg-gradient-to-r from-indigo-50/80 via-blue-50/40 p-4 rounded-2xl border border-indigo-100 relative">
                <div className="flex items-center gap-2 mb-2 text-left">
                  <span className="text-sm">⚡</span>
                  <div>
                    <h4 className="text-[10px] font-black text-indigo-950 uppercase tracking-wider">Cargar Cliente Registrado (Autocomplete)</h4>
                  </div>
                </div>

                <div className="relative">
                  <div className="flex gap-1.5">
                    <div className="relative flex-1">
                      <input
                        id="db-client-search-input"
                        type="text"
                        placeholder="Buscar por Nombre, Teléfono..."
                        value={dbSearchQuery}
                        onChange={(e) => {
                          setDbSearchQuery(e.target.value);
                          setShowSearchDropdown(true);
                        }}
                        onFocus={() => setShowSearchDropdown(true)}
                        className="w-full text-xs font-bold border border-slate-200 rounded-lg pl-8 pr-2 py-2 bg-white focus:outline-none"
                      />
                      <span className="absolute left-2.5 top-2 ml-0.5 text-slate-400 text-xs">🔍</span>
                    </div>
                    
                    {(selectedDbClient || dbSearchQuery) && (
                      <button
                        id="btn-client-search-clear"
                        type="button"
                        onClick={handleClearSelectedDbClient}
                        className="px-2.5 py-1.5 border border-slate-200 hover:bg-slate-100 bg-white rounded-lg text-slate-650 font-extrabold text-[10px] cursor-pointer flex items-center transition-all shrink-0"
                      >
                        🔄 Limpiar
                      </button>
                    )}
                  </div>

                  {/* Autocomplete List Dropdown */}
                  {showSearchDropdown && dbSearchQuery.trim() && (
                    <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-55 max-h-40 overflow-y-auto divide-y divide-slate-100 text-left">
                      {searchedDbClients.length > 0 ? (
                        searchedDbClients.map((c) => (
                          <button
                            id={`db-search-result-${c.id}`}
                            key={c.id}
                            type="button"
                            onClick={() => handleSelectDbClient(c)}
                            className="w-full text-left px-3 py-2 hover:bg-indigo-50/45 flex flex-col gap-0.5 transition-all cursor-pointer"
                          >
                            <div className="flex justify-between items-center">
                              <span className="font-black text-slate-800 text-[11px]">{c.name}</span>
                              <span className="text-[8px] font-mono font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded-md">
                                {c.pets.length} {c.pets.length === 1 ? 'Mascota' : 'Mascotas'}
                              </span>
                            </div>
                            <div className="text-[9px] text-slate-400 font-mono">
                              📞 {c.phone}
                            </div>
                          </button>
                        ))
                      ) : (
                        <div className="p-2 text-center text-[10px] text-slate-400 italic">
                          No registrado.
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Registered Pets Selection Shortcut */}
                {selectedDbClient && (
                  <div id="db-selected-client-pets" className="mt-2 text-left">
                    <span className="text-[9px] font-bold text-slate-500 uppercase block mb-1">
                      Selecciona una mascota para autocompletar:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {selectedDbClient.pets.map((p) => (
                        <button
                          id={`db-select-pet-btn-${p.id}`}
                          key={p.id}
                          type="button"
                          onClick={() => handleSelectDbPet(p)}
                          className="px-2 py-1 bg-white hover:bg-indigo-50 border border-slate-150 rounded-lg cursor-pointer text-left transition-all text-[10px] font-sans"
                        >
                          {p.species === 'gato' ? '🐱' : '🐶'} {p.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 text-left">
                <div className="relative">
                  <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1">Nombre Completo Dueño *</label>
                  <input
                    id="man-owner-name"
                    type="text"
                    required
                    placeholder="Ej: David Salazar"
                    value={ownerName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setOwnerName(val);
                      if (selectedDbClient && val.toLowerCase().trim() !== selectedDbClient.name.toLowerCase().trim()) {
                        setSelectedDbClient(null);
                      }
                      setShowOwnerSearchDropdown(true);
                    }}
                    onFocus={() => setShowOwnerSearchDropdown(true)}
                    className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 font-bold"
                  />

                  {/* Suggestion dropdown under Owner Name */}
                  {showOwnerSearchDropdown && ownerName.trim() && !selectedDbClient && (
                    <div className="absolute left-0 right-0 mt-1 bg-white border border-indigo-150 rounded-xl shadow-xl z-55 max-h-48 overflow-y-auto divide-y divide-slate-150 text-left">
                      {clients.filter(c => c.name.toLowerCase().includes(ownerName.toLowerCase())).length > 0 ? (
                        clients
                          .filter(c => c.name.toLowerCase().includes(ownerName.toLowerCase()))
                          .map((c) => (
                            <button
                              id={`owner-suggestion-${c.id}`}
                              key={c.id}
                              type="button"
                              onClick={() => {
                                handleSelectDbClient(c);
                                setShowOwnerSearchDropdown(false);
                              }}
                              className="w-full text-left px-3 py-2.5 hover:bg-slate-100 flex flex-col gap-0.5 transition-all cursor-pointer"
                            >
                              <div className="flex justify-between items-center">
                                <span className="font-extrabold text-indigo-950 text-[11px]">👥 {c.name}</span>
                                <span className="text-[8px] font-mono font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-md">
                                  {c.pets.length} {c.pets.length === 1 ? 'Mascota' : 'Mascotas'}
                                </span>
                              </div>
                              <div className="text-[9px] text-slate-500 font-mono">
                                📞 {c.phone} {c.email ? `• ✉️ ${c.email}` : ''}
                              </div>
                            </button>
                          ))
                      ) : (
                        <div className="p-2.5 text-center text-[10px] text-slate-400 italic">
                          ✨ Cliente nuevo (creará registro automático)
                        </div>
                      )}
                    </div>
                  )}

                  {selectedDbClient && (
                    <div className="mt-1 flex items-center justify-between bg-emerald-50 border border-emerald-105 text-emerald-800 text-[10px] rounded-lg px-2 py-1 font-bold font-sans">
                      <span>✓ Cliente Vinculado</span>
                      <button
                        type="button"
                        onClick={handleClearSelectedDbClient}
                        className="text-emerald-950 font-black hover:underline cursor-pointer"
                      >
                        Quitar
                      </button>
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1">WhatsApp de Contacto</label>
                  <input
                    id="man-owner-phone"
                    type="text"
                    placeholder="Ej: +56 9 3322 1100"
                    value={ownerPhone}
                    onChange={(e) => setOwnerPhone(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-gray-50 p-3 rounded-xl text-left font-sans">
                
                {selectedDbClient && selectedDbClient.pets.length > 0 && (
                  <div className="col-span-2 bg-indigo-50/50 p-2.5 rounded-xl border border-indigo-100/60 mt-0.5">
                    <span className="text-[9px] font-extrabold text-indigo-950 uppercase block mb-1">
                      🐾 Mascotas registradas de {selectedDbClient.name}:
                    </span>
                    <div className="flex flex-wrap gap-1.5 animate-fade-in">
                      {selectedDbClient.pets.map((p) => {
                        const isSelected = petName.toLowerCase().trim() === p.name.toLowerCase().trim();
                        return (
                          <button
                            id={`pet-shortcut-${p.id}`}
                            key={p.id}
                            type="button"
                            onClick={() => handleSelectDbPet(p)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-all flex items-center gap-1 border ${
                              isSelected
                                ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs scale-102 font-black'
                                : 'bg-white hover:bg-indigo-50 border-slate-200 text-slate-700'
                            }`}
                          >
                            <span>{p.species === 'gato' ? '🐱' : '🐶'}</span>
                            <span>{p.name}</span>
                            <span className="text-[8px] font-light opacity-80">({p.breed})</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                
                <div className="col-span-2">
                  <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1">Especie Mascota *</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPetSpecies('perro')}
                      className={`flex-1 py-1 px-3 rounded-lg border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                        petSpecies === 'perro'
                          ? 'bg-indigo-650 border-indigo-650 text-white shadow-xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      🐶 Perro
                    </button>
                    <button
                      type="button"
                      onClick={() => setPetSpecies('gato')}
                      className={`flex-1 py-1 px-3 rounded-lg border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                        petSpecies === 'gato'
                          ? 'bg-indigo-650 border-indigo-650 text-white shadow-xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      🐱 Gato
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1">Nombre Mascota *</label>
                  <input
                    id="man-pet-name"
                    type="text"
                    required
                    placeholder="Ej: Milo"
                    value={petName}
                    onChange={(e) => setPetName(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded-lg bg-white px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1">
                    {petSpecies === 'perro' ? 'Raza Canina *' : 'Raza Felina *'}
                  </label>
                  <input
                    id="man-pet-breed"
                    type="text"
                    required
                    placeholder={petSpecies === 'perro' ? "Ej: Boxer" : "Ej: Siamés"}
                    value={petBreed}
                    onChange={(e) => setPetBreed(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded-lg bg-white px-3 py-2"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1">Peso (kg): {petWeight} kg</label>
                  <input
                    id="man-pet-weight"
                    type="number"
                    min="1"
                    max="80"
                    step="any"
                    value={petWeight}
                    onChange={(e) => setPetWeight(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded-lg bg-white px-3 py-2"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1">Manto / Pelo Tipo</label>
                  <select
                    id="man-pet-hairtype"
                    value={petHairType}
                    onChange={(e) => setPetHairType(e.target.value as HairType)}
                    className="w-full text-xs border border-gray-200 rounded-lg bg-white px-3 py-2"
                  >
                    <option value="corto">Manto Corto</option>
                    <option value="largo">Manto Largo</option>
                    <option value="rizado">Manto Rizado</option>
                    <option value="doble_capa">Doble Capa</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-1">
                  <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1">Fecha Cita *</label>
                  <input
                    id="man-date-select"
                    type="date"
                    required
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded-lg bg-white px-2 py-2 font-mono font-bold"
                  />
                </div>

                <div className="col-span-1">
                  <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1">Hora Turno *</label>
                  <input
                    id="man-time-select"
                    type="time"
                    required
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded-lg bg-white px-2 py-2 font-mono font-bold"
                  />
                </div>

                <div className="col-span-1">
                  <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1">Servicio</label>
                  <select
                    id="man-service-select"
                    value={selectedServiceId}
                    onChange={(e) => setSelectedServiceId(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded-lg bg-white px-2 py-2 text-ellipsis overflow-hidden"
                  >
                    {services.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1">Estilista Canino Asignado</label>
                  <select
                    id="man-groomer-select"
                    value={selectedGroomer}
                    onChange={(e) => setSelectedGroomer(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded-lg bg-white px-3 py-2"
                  >
                    {GROOMERS.map(g => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1">Comportamiento Alert</label>
                  <input
                    id="man-pet-alerts"
                    type="text"
                    placeholder="Ej: Muerde cepillo"
                    value={warningNotes}
                    onChange={(e) => setWarningNotes(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded-lg bg-white px-3 py-2"
                  />
                </div>
              </div>

              {/* Force booking toggle / allowOverbooking bypass */}
              <div className="bg-amber-50/50 border border-amber-200/60 p-3 rounded-xl flex items-center justify-between gap-3 text-left">
                <div className="space-y-0.5">
                  <h4 className="text-[10px] font-bold text-amber-900 uppercase">¿Forzar agendamiento? (Permitir Overbooking)</h4>
                  <p className="text-[10px] text-amber-700 leading-tight">Ignora advertencias de colisión de horario y bloqueos técnicos en la cabina.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    id="checkbox-allow-overbooking"
                    type="checkbox"
                    checked={allowOverbooking}
                    onChange={(e) => setAllowOverbooking(e.target.checked)}
                    className="sr-only peer animate-sine shadow-sm"
                  />
                  <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-600"></div>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  id="btn-cancel-man-form"
                  type="button"
                  onClick={() => setShowAddMenu(null)}
                  className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-100"
                >
                  Regresar
                </button>
                <button
                  id="btn-save-man-form"
                  type="submit"
                  className="px-5 py-2 bg-teal-800 text-white font-bold rounded-lg hover:bg-teal-900 shadow"
                >
                  Agendar Cita Canina
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {showAddMenu === 'block' && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-start justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl relative space-y-4 my-8 md:my-auto">
            <button
              id="close-add-block-modal"
              onClick={() => setShowAddMenu(null)}
              className="absolute right-4 top-4 text-gray-400 hover:text-gray-950"
            >
              <X className="h-5 w-5" />
            </button>

            <div>
              <h3 className="text-sm font-sans font-bold text-gray-900 flex items-center gap-1.5 uppercase">
                🛠️ Bloqueo Técnico de Agenda
              </h3>
              <p className="text-[11px] text-gray-500">Inhabilita transacciones por mantención o capacitación grupal.</p>
            </div>

            <form onSubmit={handleSubmitBlock} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1">Motivo del Bloqueo *</label>
                <input
                  id="block-reason-input"
                  type="text"
                  required
                  placeholder="Ej: Almuerzo del equipo / Mantención sopladores"
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1">Hora Comienzo</label>
                  <input
                    id="block-start-input"
                    type="time"
                    required
                    value={blockStart}
                    onChange={(e) => setBlockStart(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1">Hora Fin</label>
                  <input
                    id="block-end-input"
                    type="time"
                    required
                    value={blockEnd}
                    onChange={(e) => setBlockEnd(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  id="btn-cancel-block-form"
                  type="button"
                  onClick={() => setShowAddMenu(null)}
                  className="px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-100 animate-pulse-once"
                >
                  Regresar
                </button>
                <button
                  id="btn-save-block-form"
                  type="submit"
                  className="px-4 py-1.5 bg-red-650 hover:bg-red-800 text-red bg-red-200 font-bold rounded-lg"
                >
                  Bloquear Agenda Canina
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 🧾 BEAUTIFUL PDF REPORT & WHATSAPP SENDER MODAL */}
      {selectedReportAppointment && reportData && (
        <div id="report-sender-modal-overlay" className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto animate-fade-in text-slate-800">
          <div className="bg-slate-900 border border-slate-800 text-white rounded-3xl p-6 w-full max-w-5xl shadow-2xl relative max-h-[92vh] overflow-y-auto">
            <button
              id="close-report-modal"
              onClick={() => setSelectedReportAppointment(null)}
              className="absolute right-5 top-5 bg-slate-800 hover:bg-slate-705 text-slate-300 hover:text-white p-2 rounded-full cursor-pointer transition-all"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="border-b border-slate-800 pb-4 mb-6 text-left">
              <h3 className="text-base font-display font-black text-white uppercase tracking-tight flex items-center gap-2">
                📋 Ficha de Estética y Checklist de Salida
              </h3>
              <p className="text-xs text-slate-400 font-sans">Personaliza y emite el reporte de cuidado estético para enviar por WhatsApp e Imprimir como PDF.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* LEFT COLUMN: CONTROLS */}
              <div className="lg:col-span-5 space-y-4 text-left">
                
                {/* Skin check selection */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 font-mono tracking-wider">🧖‍♀️ Piel & Pelaje</label>
                  <div className="flex flex-wrap gap-1">
                    {['Sano', 'Reseco', 'Irritación', 'Nudos', 'Caspa'].map(opt => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setGroomingSkinCheck(opt)}
                        className={`text-[10px] font-bold px-2.5 py-1.5 rounded-lg border cursor-pointer transition-all ${
                          groomingSkinCheck === opt
                            ? 'bg-indigo-600 border-indigo-500 text-white font-black'
                            : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Ears check selection */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 font-mono tracking-wider">👂 Estado de Oídos</label>
                  <div className="flex flex-wrap gap-1">
                    {['Limpios', 'Enrojecidos', 'Cera/Secreción', 'Mal olor'].map(opt => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setGroomingEarsCheck(opt)}
                        className={`text-[10px] font-bold px-2.5 py-1.5 rounded-lg border cursor-pointer transition-all ${
                          groomingEarsCheck === opt
                            ? 'bg-indigo-600 border-indigo-500 text-white font-black'
                            : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Teeth check selection */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 font-mono tracking-wider">🦷 Dientes & Encías</label>
                  <div className="flex flex-wrap gap-1">
                    {['Sano', 'Sarro Leve', 'Sarro Severo', 'Limpieza Sugerida'].map(opt => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setGroomingTeethCheck(opt)}
                        className={`text-[10px] font-bold px-2.5 py-1.5 rounded-lg border cursor-pointer transition-all ${
                          groomingTeethCheck === opt
                            ? 'bg-indigo-600 border-indigo-500 text-white font-black'
                            : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Nails check selection */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 font-mono tracking-wider">💅 Corte de Uñas</label>
                  <div className="flex flex-wrap gap-1">
                    {['Recortadas & Limadas', 'Solo recortadas', 'Largas'].map(opt => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setGroomingNailsCheck(opt)}
                        className={`text-[10px] font-bold px-2.5 py-1.5 rounded-lg border cursor-pointer transition-all ${
                          groomingNailsCheck === opt
                            ? 'bg-indigo-600 border-indigo-500 text-white font-black'
                            : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Behavior check selection */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 font-mono tracking-wider">🧬 Comportamiento en Sesión</label>
                  <div className="flex flex-wrap gap-1">
                    {['Ejemplar 🌟', 'Tranquilo', 'Ansioso/Temeroso', 'Inquieto'].map(opt => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setGroomingBehaviorCheck(opt)}
                        className={`text-[10px] font-bold px-2.5 py-1.5 rounded-lg border cursor-pointer transition-all ${
                          groomingBehaviorCheck === opt
                            ? 'bg-indigo-600 border-indigo-500 text-white font-black'
                            : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Stylist Notes Text Area */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 font-mono tracking-wider">✍️ Notas del Estilista</label>
                  <textarea
                    id="grooming-stylist-notes-textarea"
                    rows={2}
                    value={groomingStylistNotes}
                    onChange={(e) => setGroomingStylistNotes(e.target.value)}
                    className="w-full text-xs bg-slate-800 hover:bg-slate-750 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500 font-sans leading-relaxed"
                    placeholder="Agrega anotaciones sobre el baño, shampoo, corte o precauciones..."
                  />
                </div>

                {/* SUGGESTED NEXT BATH DATE SELECTION */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 font-mono tracking-wider">📅 Próximo Baño Sugerido</label>
                  <input
                    type="date"
                    value={nextBathDate}
                    onChange={(e) => setNextBathDate(e.target.value)}
                    className="w-full text-xs bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-500 font-mono mb-2"
                  />
                  <div className="flex gap-1">
                    {[
                      { label: '+3 Sem', days: 21 },
                      { label: '+4 Sem (Recom.)', days: 28 },
                      { label: '+5 Sem', days: 35 },
                      { label: '+6 Sem', days: 42 }
                    ].map(opt => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => {
                          if (selectedReportAppointment) {
                            const baseDate = new Date(selectedReportAppointment.date);
                            if (!isNaN(baseDate.getTime())) {
                              baseDate.setDate(baseDate.getDate() + opt.days);
                              const yyyy = baseDate.getFullYear();
                              const mm = String(baseDate.getMonth() + 1).padStart(2, '0');
                              const dd = String(baseDate.getDate()).padStart(2, '0');
                              setNextBathDate(`${yyyy}-${mm}-${dd}`);
                            }
                          }
                        }}
                        className="flex-1 text-[9px] font-extrabold py-1 bg-slate-850 hover:bg-slate-700 border border-slate-700 rounded text-slate-300 transition-all cursor-pointer"
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* RIGHT COLUMN: PREVIEW OF EXPORT TICKET */}
              <div className="lg:col-span-7 flex flex-col gap-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase text-left font-mono tracking-wider">✨ Vista Previa del Ticket Digital de Salida</span>
                
                {/* Beautiful paper ticket preview */}
                <div id="print-report-area" className="bg-white text-slate-800 p-6 rounded-2xl border border-slate-200 shadow-xl font-sans relative text-left">
                  {/* Decorative stamp effect at top corner */}
                  <div className="absolute right-4 top-4 border-2 border-dashed border-emerald-500 text-emerald-600 rounded-lg px-2.5 py-1 text-[9px] font-mono font-bold rotate-6 select-none uppercase tracking-widest bg-white">
                     ✓ SERVICIO COMPLETADO
                  </div>
                  
                  <div className="text-center pb-3 border-b border-indigo-100 mb-4 flex flex-col items-center">
                    <span className="text-xl">🐾</span>
                    <h3 className="text-sm font-display font-black text-indigo-950 uppercase tracking-tight">{branding.name.toUpperCase()} SPA</h3>
                    <p className="text-[9px] text-slate-400 font-mono tracking-wider">Ficha de Cuidado Estético & Factura</p>
                  </div>
                  
                  {/* Info block */}
                  <div className="grid grid-cols-2 gap-4 text-xs mb-4 pb-3 border-b border-dashed border-slate-200">
                    <div className="space-y-1">
                      <p className="text-[9px] text-slate-400 font-bold uppercase font-mono mt-0.5">CLIENTE Y MASCOTA</p>
                      <p className="font-extrabold text-slate-900 text-xs">{reportData.clientName}</p>
                      <p className="text-slate-500 font-mono text-[9px]">📞 {reportData.clientPhone}</p>
                      <p className="font-extrabold text-indigo-600 text-xs mt-1 capitalize">
                        {reportData.petSpecies === 'gato' ? '🐱' : '🐶'} {reportData.petName} 
                        <span className="ml-1 text-[10px] font-normal text-slate-500 font-sans">({reportData.petBreed} • {reportData.petWeight} kg)</span>
                      </p>
                    </div>
                    
                    <div className="space-y-1 text-right">
                      <p className="text-[9px] text-slate-400 font-bold uppercase font-mono mt-0.5">REGISTRO DE SPA</p>
                      <p className="text-slate-600 text-[10px] font-medium">Fecha: <span className="font-mono font-bold text-slate-900">{selectedReportAppointment.date}</span></p>
                      <p className="text-slate-600 text-[10px] font-medium">Hora: <span className="font-mono font-bold text-slate-900">{selectedReportAppointment.time}</span></p>
                      <p className="text-slate-600 text-[10px] font-medium">Estilista: <span className="font-bold text-slate-950">{reportData.groomerName}</span></p>
                    </div>
                  </div>
                  
                  {/* Checklist results */}
                  <div className="space-y-2 mb-4">
                    <p className="text-[9px] text-slate-400 font-bold uppercase font-mono tracking-wider">CHEQUEO SALUD ESTÉTICA</p>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                      <div className="flex justify-between items-center bg-slate-50 border border-slate-100 p-2 rounded-lg">
                        <span className="text-slate-500 font-medium font-sans">🧖‍♀️ Piel & Pelaje:</span>
                        <span className="font-bold text-indigo-700 font-mono bg-indigo-50/80 px-1.5 py-0.5 rounded border border-indigo-150/40 text-[10px]">{groomingSkinCheck}</span>
                      </div>
                      <div className="flex justify-between items-center bg-slate-50 border border-slate-100 p-2 rounded-lg">
                        <span className="text-slate-500 font-medium font-sans">👂 Oídos:</span>
                        <span className="font-bold text-indigo-700 font-mono bg-indigo-50/80 px-1.5 py-0.5 rounded border border-indigo-150/40 text-[10px]">{groomingEarsCheck}</span>
                      </div>
                      <div className="flex justify-between items-center bg-slate-50 border border-slate-100 p-2 rounded-lg">
                        <span className="text-slate-500 font-medium font-sans">🦷 Dientes & Encías:</span>
                        <span className="font-bold text-indigo-700 font-mono bg-indigo-50/80 px-1.5 py-0.5 rounded border border-indigo-150/40 text-[10px]">{groomingTeethCheck}</span>
                      </div>
                      <div className="flex justify-between items-center bg-slate-50 border border-slate-100 p-2 rounded-lg">
                        <span className="text-slate-500 font-medium font-sans">💅 Corte de Uñas:</span>
                        <span className="font-bold text-indigo-700 font-mono bg-indigo-50/80 px-1.5 py-0.5 rounded border border-indigo-150/40 text-[10px]">{groomingNailsCheck}</span>
                      </div>
                      <div className="flex justify-between items-center bg-slate-50 border border-slate-100 p-2 rounded-lg sm:col-span-2">
                        <span className="text-slate-500 font-medium font-sans">🧬 Comportamiento:</span>
                        <span className="font-bold text-emerald-805 font-mono bg-emerald-50 px-2 py-0.5 rounded border border-emerald-150/40 text-[10px]">{groomingBehaviorCheck}</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Notes Box */}
                  <div className="bg-violet-50/20 border border-violet-100 p-3 rounded-xl mb-4 text-[10px] text-slate-700">
                    <p className="text-[8px] font-bold text-indigo-600 uppercase font-mono tracking-wider mb-1">CONSEJOS ESTILISTAS {branding.name.toUpperCase()}</p>
                    <p className="italic leading-relaxed">"{groomingStylistNotes || 'Sin observaciones adicionales.'}"</p>
                  </div>

                  {/* Suggested Next Bath Ticket info */}
                  {nextBathDate && (
                    <div className="bg-indigo-50/80 border border-indigo-100 p-3 rounded-xl mb-4 text-[10px] flex justify-between items-center text-indigo-950">
                      <div>
                        <p className="text-[8px] font-bold text-indigo-700 uppercase font-mono tracking-wider font-extrabold">📅 Próximo Baño Recomendado</p>
                        <p className="text-slate-500 font-sans mt-0.5 text-[9px]">Sugerido cada 4 semanas para salud del pelaje.</p>
                      </div>
                      <div className="text-right bg-white px-3 py-1.5 rounded-lg border border-indigo-200 shadow-xxs shrink-0">
                        <span className="font-mono font-black text-indigo-950 text-xs">{nextBathDate}</span>
                      </div>
                    </div>
                  )}
                  
                  {/* Billing Details */}
                  <div className="border-t border-dashed border-slate-200 pt-3 flex justify-between items-center text-xs">
                    <div>
                      <p className="text-[9px] text-slate-400 font-mono">SERVICIOS REALIZADOS</p>
                      <p className="text-slate-600 font-medium text-[10px]">{reportData.serviceName} • {derivedSize(reportData.petWeight).toUpperCase()}</p>
                    </div>
                    
                    <div className="text-right">
                      <div className="flex items-center gap-1.5 justify-end">
                        <span className="text-[9px] text-slate-450 font-mono">Total:</span>
                        <span className="text-[10px] text-slate-450 font-mono line-through">${reportData.price.toLocaleString('es-CL')}</span>
                      </div>
                      {reportData.deposit > 0 && (
                        <p className="text-[9px] text-emerald-700 font-semibold font-mono">Anticipo: -${reportData.deposit.toLocaleString('es-CL')}</p>
                      )}
                      <p className="font-black text-slate-900 text-xs">Cobrado en Local: ${reportData.paidAmount.toLocaleString('es-CL')} CLP</p>
                      <span className="text-[8px] bg-emerald-100 border border-emerald-200 text-emerald-800 font-extrabold uppercase rounded px-1.5 py-0.5 inline-block mt-1 tracking-wider leading-none">✓ PAGADO TOTAL</span>
                    </div>
                  </div>
                  
                  {/* Signature area */}
                  <div className="mt-5 flex justify-between items-end border-t border-slate-100 pt-3 text-[8px] text-slate-400">
                    <div>
                      <p className="font-extrabold text-slate-700 text-[10px] leading-tight">{branding.name.toUpperCase()} SPA</p>
                      <p className="font-mono text-[8px] mt-0.5">Plataforma Inteligente de Cuidado Canino y Felino</p>
                    </div>
                    <div className="text-right border-t border-slate-200 w-24 pt-1 font-mono text-[8px]">
                      Firma Estilista
                    </div>
                  </div>
                </div>

                {/* Modal actions */}
                <div className="flex gap-2.5">
                  <button
                    id="btn-print-report-pdf"
                    onClick={() => {
                      const printContent = document.getElementById('print-report-area');
                      const WindowPrint = window.open('', '', 'left=0,top=0,width=800,height=900,toolbar=0,scrollbars=0,status=0');
                      if (WindowPrint && printContent) {
                        WindowPrint.document.write(`
                          <html>
                            <head>
                              <title>Informe de Estética y Cuidado - ${branding.name}</title>
                              <style>
                                body {
                                  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
                                  color: #1e293b;
                                  padding: 40px;
                                  line-height: 1.5;
                                  background-color: #ffffff;
                                }
                                .absolute { position: absolute; }
                                .right-4 { right: 16px; }
                                .top-4 { top: 16px; }
                                .rotate-6 { transform: rotate(6deg); }
                                .border-2 { border-width: 2px; }
                                .border-dashed { border-style: dashed; }
                                .border-emerald-500 { border-color: #10b981; }
                                .text-emerald-600 { color: #059669; }
                                .rounded-lg { border-radius: 8px; }
                                .px-2\\.5 { padding-left: 10px; padding-right: 10px; }
                                .py-1 { padding-top: 4px; padding-bottom: 4px; }
                                .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace; }
                                .font-bold { font-weight: 700; }
                                .font-extrabold { font-weight: 800; }
                                .font-black { font-weight: 900; }
                                .uppercase { text-transform: uppercase; }
                                .tracking-widest { letter-spacing: 0.1em; }
                                .text-center { text-align: center; }
                                .pb-3 { padding-bottom: 12px; }
                                .border-b { border-bottom-width: 1px; }
                                .border-indigo-100 { border-color: #e0e7ff; }
                                .border-slate-100 { border-color: #f1f5f9; }
                                .border-slate-200 { border-color: #e2e8f0; }
                                .border-dashed { border-style: dashed; }
                                .mb-4 { margin-bottom: 16px; }
                                .mt-5 { margin-top: 20px; }
                                .text-indigo-950 { color: #1e1b4b; }
                                .text-indigo-650 { color: #4338ca; }
                                .text-slate-400 { color: #94a3b8; }
                                .text-slate-500 { color: #64748b; }
                                .text-slate-900 { color: #0f172a; }
                                .text-slate-950 { color: #020617; }
                                .italic { font-style: italic; }
                                .grid { display: grid; }
                                .grid-cols-2 { grid-template-columns: repeat(2, 1fr); }
                                .grid-cols-1 { grid-template-columns: repeat(1, 1fr); }
                                .gap-4 { gap: 16px; }
                                .gap-1\\.5 { gap: 6px; }
                                .space-y-1 > * + * { margin-top: 4px; }
                                .space-y-2 > * + * { margin-top: 8px; }
                                .capitalize { text-transform: capitalize; }
                                .bg-slate-50 { background-color: #f8fafc; }
                                .bg-indigo-50\\/80 { background-color: rgba(239, 246, 255, 0.8); }
                                .bg-emerald-50 { background-color: #ecfdf5; }
                                .bg-emerald-100 { background-color: #d1fae5; }
                                .border-emerald-200 { border-color: #a7f3d0; }
                                .text-emerald-800 { color: #065f46; }
                                .p-3 { padding: 12px; }
                                .p-2 { padding: 8px; }
                                .rounded-xl { border-radius: 12px; }
                                .rounded-2xl { border-radius: 16px; }
                                .shadow-xl { box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1); }
                                .flex { display: flex; }
                                .justify-between { justify-content: space-between; }
                                .items-center { align-items: center; }
                                .items-end { align-items: flex-end; }
                                .text-xs { font-size: 12px; }
                                .text-sm { font-size: 14px; }
                                .text-xl { font-size: 20px; }
                                .inline-block { display: inline-block; }
                                .w-24 { width: 96px; }
                                .pt-3 { padding-top: 12px; }
                                .pt-1 { padding-top: 4px; }
                                .border-t { border-top-width: 1px; }
                                .text-indigo-600 { color: #2563eb; }
                                .text-indigo-700 { color: #4338ca; }
                                .line-through { text-decoration: line-through; }
                                .w-full { width: 100%; }
                                .leading-none { line-height: 1; }
                                .bg-violet-50\\/20 { background-color: rgba(245, 243, 255, 0.2); }
                                .border-violet-100 { border-color: #ddd6fe; }
                                .font-sans { font-family: system-ui, sans-serif; }
                                @media print {
                                  body { padding: 10px; margin: 0; }
                                  .no-print { display: none; }
                                }
                              </style>
                            </head>
                            <body>
                              ${printContent.innerHTML}
                              <script>
                                window.onload = function() {
                                  window.print();
                                  setTimeout(function() { window.close(); }, 500);
                                };
                              </script>
                            </body>
                          </html>
                        `);
                        WindowPrint.document.close();
                      }
                    }}
                    className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-indigo-650 hover:from-blue-700 hover:to-indigo-750 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg hover:shadow-indigo-500/10 uppercase tracking-wider"
                  >
                    <span>🖨️ Guardar PDF</span>
                  </button>

                  <button
                    id="btn-send-whatsapp-report"
                    onClick={() => {
                      if (!selectedReportAppointment || !reportData) return;
                      const { clientName, clientPhone, petName, petBreed, petWeight, petSpecies, serviceName, groomerName, price, deposit, paidAmount } = reportData;
                      const speciesEmoji = petSpecies === 'gato' ? '🐱' : '🐶';
                      const cleanPhone = clientPhone.replace(/\D/g, '');
                      
                      const message = `🐾 *INFORME DE CUIDADO Y ESTÉTICA - ${branding.name.toUpperCase()}* 🐾
                      
Hola *${clientName}*! Queremos compartirte el informe estético de *${petName}* realizado hoy por *${groomerName}*:

${speciesEmoji} *Mascota:* ${petName}
🧬 *Raza:* ${petBreed}
⚖️ *Peso:* ${petWeight} kg
✂️ *Servicio:* ${serviceName}

🔎 *CHECKMAP DE SALUD ESTÉTICA:*
• *Piel y Pelaje:* ${groomingSkinCheck}
• *Oídos:* ${groomingEarsCheck}
• *Dientes/Encías:* ${groomingTeethCheck}
• *Uñas:* ${groomingNailsCheck}
• *Comportamiento:* ${groomingBehaviorCheck}

✍ *Notas del Estilista:* 
"${groomingStylistNotes}"

📅 *Próximo Baño Recomendado:* ${nextBathDate || 'No agendado aún'} (Agendar recurrentemente protege su salud)

💵 *Detalle de Pago:*
• Total: $${price.toLocaleString('es-CL')}
• Anticipo Online: -$${deposit.toLocaleString('es-CL')}
• Cobrado en Local: $${paidAmount.toLocaleString('es-CL')} CLP (✓ PAGADO COMPLETAMENTE)

¡Agradecemos tu gran confianza! Tu consentido quedó increíble. 💖
_${branding.name.toUpperCase()} SPA_`;

                      const encodedText = encodeURIComponent(message);
                      const whatsappUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodedText}`;
                      window.open(whatsappUrl, '_blank');
                    }}
                    className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg hover:shadow-emerald-500/10 uppercase tracking-wider"
                  >
                    <span>💬 Enviar por WhatsApp</span>
                  </button>
                </div>

              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
