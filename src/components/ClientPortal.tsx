/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Client, Pet, Service, ExtraAddon, Appointment, DogSize, HairType, AppointmentStatus, PaymentStatus, PaymentMethod, SpaBranding } from '../types';
import { Calendar, Clock, Smile, ShieldAlert, BadgePercent, CheckCircle, Smartphone, AlertTriangle, ArrowRight, ArrowLeft } from 'lucide-react';
import { GROOMERS, MIN_DEPOSIT_PERCENT } from '../data/initialData';

interface ClientPortalProps {
  services: Service[];
  extras: ExtraAddon[];
  appointments: Appointment[];
  clients: Client[];
  branding: SpaBranding;
  onAddAppointment: (appointment: Appointment, client: Client, pet: Pet) => void;
  onClose: () => void;
}

export default function ClientPortal({
  services,
  extras,
  appointments,
  clients,
  branding,
  onAddAppointment,
  onClose
}: ClientPortalProps) {
  // Booking flow wizard steps
  const [step, setStep] = useState(1);

  // Form State
  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  
  // Autocomplete / Search from existing database State
  const [dbSearchQuery, setDbSearchQuery] = useState('');
  const [selectedDbClient, setSelectedDbClient] = useState<Client | null>(null);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);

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
    setOwnerEmail(client.email || '');
    setSelectedDbClient(client);
    setDbSearchQuery(client.name);
    setShowSearchDropdown(false);
  };

  const handleSelectDbPet = (pet: Pet) => {
    setPetName(pet.name);
    setPetBreed(pet.breed);
    setPetWeight(pet.weight || 5);
    setPetHairType(pet.hairType || 'corto');
    setBehaviorAlerts(pet.behaviorAlerts || []);
    setPetNotes(pet.notes || '');
    setPetSpecies(pet.species || 'perro');
  };

  const handleClearSelectedDbClient = () => {
    setSelectedDbClient(null);
    setDbSearchQuery('');
    setOwnerName('');
    setOwnerPhone('');
    setOwnerEmail('');
    setPetName('');
    setPetBreed('');
    setPetWeight(5);
    setPetHairType('corto');
    setBehaviorAlerts([]);
    setPetNotes('');
    setPetSpecies('perro');
    setShowSearchDropdown(false);
  };

  const [petName, setPetName] = useState('');
  const [petSpecies, setPetSpecies] = useState<'perro' | 'gato'>('perro');
  const [petBreed, setPetBreed] = useState('');
  const [petWeight, setPetWeight] = useState(5);
  const [petHairType, setPetHairType] = useState<HairType>('corto');
  const [behaviorAlerts, setBehaviorAlerts] = useState<string[]>([]);
  const [newAlertText, setNewAlertText] = useState('');
  const [petNotes, setPetNotes] = useState('');

  const [selectedServiceId, setSelectedServiceId] = useState(services[0]?.id || '');
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  
  const [bookingDate, setBookingDate] = useState(() => {
    // Default to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [bookingTime, setBookingTime] = useState('');
  const [selectedGroomer, setSelectedGroomer] = useState('Cualquiera');
  const [tipPercent, setTipPercent] = useState<number>(0);
  const [creditCardNumber, setCreditCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Finished State
  const [confirmedBookingId, setConfirmedBookingId] = useState<string | null>(null);
  const [showWhatsAppMock, setShowWhatsAppMock] = useState(false);

  // Close search suggestions dropdown when clicking outside the autocomplete panel
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const panel = document.getElementById('db-autocomplete-panel');
      if (panel && !panel.contains(event.target as Node)) {
        setShowSearchDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Auto-calculate dog size based on weight (kg)
  const petSize = useMemo<DogSize>(() => {
    if (petWeight <= 6) return 'pequeño';
    if (petWeight <= 15) return 'mediano';
    if (petWeight <= 30) return 'grande';
    return 'gigante';
  }, [petWeight]);

  // Selected base service details
  const selectedService = useMemo(() => {
    return services.find(s => s.id === selectedServiceId) || services[0];
  }, [services, selectedServiceId]);

  // Pricing calculations
  const basePrice = useMemo(() => {
    if (!selectedService) return 0;
    return selectedService.priceMap[petSize];
  }, [selectedService, petSize]);

  const extrasPrice = useMemo(() => {
    return selectedExtras.reduce((sum, extraId) => {
      const extra = extras.find(e => e.id === extraId);
      return sum + (extra ? extra.price : 0);
    }, 0);
  }, [extras, selectedExtras]);

  const tipAmount = useMemo(() => {
    return Math.round((basePrice + extrasPrice) * (tipPercent / 100));
  }, [basePrice, extrasPrice, tipPercent]);

  const totalPrice = useMemo(() => {
    return basePrice + extrasPrice + tipAmount;
  }, [basePrice, extrasPrice, tipAmount]);

  // Min deposit payment calculation
  const depositPrice = useMemo(() => {
    return Math.round(totalPrice * (MIN_DEPOSIT_PERCENT / 100));
  }, [totalPrice]);

  // Duration calculations
  const totalDuration = useMemo(() => {
    if (!selectedService) return 0;
    const baseDuration = selectedService.durationMin[petSize];
    const extrasDuration = selectedExtras.reduce((sum, extraId) => {
      const extra = extras.find(e => e.id === extraId);
      return sum + (extra ? extra.durationMin : 0);
    }, 0);
    return baseDuration + extrasDuration;
  }, [selectedService, petSize, selectedExtras, extras]);

  const serviceBuffer = useMemo(() => {
    return selectedService ? selectedService.bufferMin : 15;
  }, [selectedService]);

  // Checking available times & preventing overbooking
  const availableTimeSlots = useMemo(() => {
    const slots = [];
    // Shop hours: 09:00 to 18:00
    for (let hour = 9; hour < 18; hour++) {
      for (const min of ['00', '30']) {
        slots.push(`${hour.toString().padStart(2, '0')}:${min}`);
      }
    }

    // Now filter according to strict overbooking logic
    // A slot is blocked if another appointment on 'bookingDate' overlaps with the requested duration + bufferTime.
    return slots.filter(timeSlot => {
      // Convert time slot to minutes from midnight
      const [sh, sm] = timeSlot.split(':').map(Number);
      const slotStart = sh * 60 + sm;
      const slotEnd = slotStart + totalDuration; // This is the core treatment window

      // Check overlaps with all existing appointments for that date
      const dateApts = appointments.filter(apt => apt.date === bookingDate && apt.status !== 'cancelada');
      
      for (const apt of dateApts) {
        const [ah, am] = apt.time.split(':').map(Number);
        const aptStart = ah * 60 + am;
        // The slot is unavailable if it overlaps the active treatment + cleanup buffer window
        const aptEndIncludingBuffer = aptStart + apt.duration + apt.bufferTime;
        
        // If they intersect:
        if (slotStart < aptEndIncludingBuffer && slotEnd > aptStart) {
          return false; // Conflicting slot
        }
      }
      return true;
    });
  }, [appointments, bookingDate, totalDuration]);

  // Alerts functions
  const addAlert = () => {
    if (newAlertText.trim() && !behaviorAlerts.includes(newAlertText.trim())) {
      setBehaviorAlerts([...behaviorAlerts, newAlertText.trim()]);
      setNewAlertText('');
    }
  };

  const removeAlert = (alertToRemove: string) => {
    setBehaviorAlerts(behaviorAlerts.filter(a => a !== alertToRemove));
  };

  // Preset triggers for alerts
  const alertPresets = [
    'Nervioso con secador',
    'Agresivo con otros perros',
    'Sensible en patitas',
    'Miedo a tijeras',
    'Sufre de calor extremo',
    'Piel atópica / Alergias'
  ];

  // Final Action: complete transaction
  const handleConfirmReservation = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Generate IDs programmatically, but reuse database selected client if available
    const clientId = selectedDbClient ? selectedDbClient.id : ('c_gen_' + Math.random().toString(36).substr(2, 9));
    
    // Find matching pet name within the selected client to reuse ID, or generate new
    const existingPet = selectedDbClient ? selectedDbClient.pets.find(p => p.name.toLowerCase() === petName.toLowerCase()) : null;
    const petId = existingPet ? existingPet.id : ('p_gen_' + Math.random().toString(36).substr(2, 9));
    
    const appointmentId = 'apt_gen_' + Math.random().toString(36).substr(2, 9);

    const newPet: Pet = {
      id: petId,
      name: petName,
      breed: petBreed || 'Mestizo',
      size: petSize,
      hairType: petHairType,
      weight: petWeight,
      behaviorAlerts,
      notes: petNotes,
      species: petSpecies,
      ownerId: clientId
    };

    const defaultValueEmail = `sin_correo@${branding.website || 'tekgroom.com'}`;

    const newClient: Client = selectedDbClient ? {
      ...selectedDbClient,
      name: ownerName,
      phone: ownerPhone,
      email: ownerEmail || defaultValueEmail,
      pets: selectedDbClient.pets.some(p => p.id === petId)
        ? selectedDbClient.pets.map(p => p.id === petId ? newPet : p)
        : [...selectedDbClient.pets, newPet]
    } : {
      id: clientId,
      name: ownerName,
      phone: ownerPhone,
      email: ownerEmail || defaultValueEmail,
      pets: [newPet]
    };

    const groomerAssigned = selectedGroomer === 'Cualquiera' 
      ? GROOMERS[Math.floor(Math.random() * GROOMERS.length)] 
      : selectedGroomer;

    const newApt: Appointment = {
      id: appointmentId,
      clientId,
      petId,
      serviceId: selectedServiceId,
      date: bookingDate,
      time: bookingTime || '10:00',
      duration: totalDuration,
      bufferTime: serviceBuffer,
      price: totalPrice,
      depositCharged: depositPrice,
      status: 'confirmada',
      paymentStatus: 'depositado', // deposit paid
      paymentMethod: 'online',
      notes: `Reserva Online 24/7. Extras: ${selectedExtras.join(', ')}. Notas: ${petNotes}`,
      extras: selectedExtras,
      tip: tipAmount,
      groomerName: groomerAssigned
    };

    onAddAppointment(newApt, newClient, newPet);
    setConfirmedBookingId(appointmentId);
    setShowWhatsAppMock(true);
    setStep(5);
  };

  return (
    <div id="client-portal-root" className="w-full max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden self-center animate-fade-in">
      
      {/* Visual Header */}
      <div className="bg-gradient-to-tr from-slate-900 via-slate-950 to-indigo-950 px-8 py-8 text-white relative">
        <div className="absolute right-4 top-4 bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-[10px] uppercase px-3 py-1 rounded-full font-mono font-bold tracking-widest">
          Consola Cliente 24/7
        </div>
        <div className="flex items-center gap-3 mb-2">
          <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center font-bold text-white text-lg tracking-wider shadow-md">
            {branding.name.substring(0, 2).toUpperCase()}
          </div>
          <h1 className="text-2xl font-display tracking-tight font-black">{branding.name.toUpperCase()} SPA</h1>
        </div>
        <p className="text-slate-300/80 text-sm max-w-xl">
          Agenda la sesión perfecta para tu mascota. Calcula precios según peso y pelo, paga tu anticipo de forma segura y recibe recordatorios en tiempo real.
        </p>

        {/* Wizard Steps indicator */}
        {step < 5 && (
          <div className="flex items-center justify-between mt-8 max-w-2xl text-xs font-mono">
            {[
              { num: 1, label: 'Mascota' },
              { num: 2, label: 'Servicios' },
              { num: 3, label: 'Fecha y Hora' },
              { num: 4, label: 'Confirmación' }
            ].map((s, index) => (
              <React.Fragment key={s.num}>
                <div className="flex items-center gap-2">
                  <div className={`h-6 w-6 rounded-full flex items-center justify-center font-bold ${
                    step >= s.num ? 'bg-[#5e54f3] text-white shadow-xs' : 'bg-slate-800 text-slate-400 border border-slate-750'
                  }`}>
                    {s.num}
                  </div>
                  <span className={step === s.num ? 'text-indigo-300 font-bold' : 'text-slate-400'}>
                    {s.label}
                  </span>
                </div>
                {index < 3 && <div className={`flex-1 h-0.5 mx-2 ${step > s.num ? 'bg-[#5e54f3]' : 'bg-slate-800'}`} />}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>

      {/* Main Form content */}
      <div className="p-8">
        
        {/* STEP 1: PET & OWNER METRICS */}
        {step === 1 && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-slate-150 pb-4">
              <h2 className="text-lg font-display font-black text-slate-900 flex items-center gap-2">
                <Smile className="text-indigo-600 h-5 w-5 animate-pulse" /> 1. Datos del Dueño y Mascota
              </h2>
              <p className="text-slate-405 text-slate-400 text-xs font-sans">Diligencia la información técnica para estructurar la tarifa idónea.</p>
            </div>

            {/* AUTOCOMPLETE FROM DATABASE SECTION */}
            <div id="db-autocomplete-panel" className="bg-gradient-to-r from-indigo-50/80 via-blue-50/40 to-slate-50/50 border border-indigo-150/80 p-5 rounded-3xl relative">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-7 w-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-xs font-black shadow-xs">
                  ⚡
                </div>
                <div className="text-left">
                  <h3 className="text-xs font-black text-indigo-950 uppercase tracking-widest">¿Cliente Registrado? Autocompletar desde Base de Datos</h3>
                  <p className="text-[11px] text-slate-500 font-sans mt-0.5">Escribe el nombre, teléfono o correo para cargar instantáneamente su cuenta y mascotas.</p>
                </div>
              </div>

              <div className="relative">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      id="db-client-search-input"
                      type="text"
                      placeholder="Buscar por Nombre, Teléfono o Correo..."
                      value={dbSearchQuery}
                      onChange={(e) => {
                        setDbSearchQuery(e.target.value);
                        setShowSearchDropdown(true);
                      }}
                      onFocus={() => setShowSearchDropdown(true)}
                      className="w-full text-xs font-bold border border-slate-200/90 rounded-2xl pl-10 pr-4 py-3 bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all font-sans shadow-2xs"
                    />
                    <span className="absolute left-3.5 top-3.5 text-slate-400 text-sm">🔍</span>
                  </div>
                  
                  {(selectedDbClient || dbSearchQuery) && (
                    <button
                      id="btn-client-search-clear"
                      type="button"
                      onClick={handleClearSelectedDbClient}
                      className="px-4 py-2 border border-slate-200 hover:bg-slate-100 bg-white rounded-xl text-slate-600 font-extrabold text-xs cursor-pointer flex items-center gap-1.5 transition-all shrink-0 shadow-2xs"
                      title="Nueva búsqueda o limpiar campos"
                    >
                      🔄 Limpiar / Nuevo
                    </button>
                  )}
                </div>

                {/* Autocomplete List Dropdown */}
                {showSearchDropdown && dbSearchQuery.trim() && (
                  <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200/90 rounded-2xl shadow-xl z-55 max-h-56 overflow-y-auto divide-y divide-slate-100">
                    {searchedDbClients.length > 0 ? (
                      searchedDbClients.map((c) => (
                        <button
                          id={`db-search-result-${c.id}`}
                          key={c.id}
                          type="button"
                          onClick={() => handleSelectDbClient(c)}
                          className="w-full text-left px-4 py-3 hover:bg-indigo-50/40 flex flex-col gap-1 transition-all cursor-pointer"
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-exrabold font-black text-slate-800 text-xs font-sans">{c.name}</span>
                            <span className="text-[9px] font-mono font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-150/40">
                              Base de datos ({c.pets.length} {c.pets.length === 1 ? 'Mascota' : 'Mascotas'})
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            📞 {c.phone} {c.email ? ` | ✉️ ${c.email}` : ''}
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="p-4 text-center text-xs text-slate-400 italic">
                        No se encontraron clientes registrados con "{dbSearchQuery}".
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Registered Pets Selection Shortcut */}
              {selectedDbClient && (
                <div id="db-selected-client-pets" className="mt-4 border-t border-slate-200/70 pt-3.5 space-y-2.5 animate-fade-in text-left">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">
                    🐶 Selecciona una mascota de {selectedDbClient.name} para autocompletar su ficha técnica:
                  </span>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {selectedDbClient.pets.map((p) => (
                      <button
                        id={`db-select-pet-btn-${p.id}`}
                        key={p.id}
                        type="button"
                        onClick={() => handleSelectDbPet(p)}
                        className="px-3.5 py-2.5 bg-white hover:bg-indigo-50/30 border border-slate-200 hover:border-indigo-300 rounded-2xl cursor-pointer text-left transition-all flex flex-col justify-start gap-1 shadow-2xs max-w-[220px] shrink-0 font-sans"
                      >
                        <span className="font-black text-slate-800 text-xs tracking-tight">🐾 {p.name}</span>
                        <span className="text-[10px] text-slate-405 text-slate-550">{p.breed} • {p.weight} kg</span>
                        <span className="text-[8.5px] font-mono text-indigo-700 font-bold bg-indigo-50/70 px-1.5 py-0.5 rounded-md border border-indigo-100 flex self-start mt-0.5">manto: {p.hairType}</span>
                      </button>
                    ))}
                    <button
                      id="db-select-newpet-btn"
                      type="button"
                      onClick={() => {
                        setPetName('');
                        setPetBreed('');
                        setPetWeight(5);
                        setPetHairType('corto');
                        setBehaviorAlerts([]);
                        setPetNotes('');
                      }}
                      className="px-3.5 py-2.5 bg-indigo-50/20 hover:bg-indigo-100/40 border border-dashed border-indigo-250 rounded-2xl cursor-pointer text-left transition-all text-indigo-700 flex flex-col justify-center items-center gap-1 text-[10.5px] font-bold shrink-0 shadow-2xs"
                    >
                      ➕ Nueva Mascota
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Owner inputs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-wider">Nombre Completo *</label>
                <input
                  id="owner-name-input"
                  type="text"
                  required
                  placeholder="Ej: Carolina Rojas"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  onFocus={() => setShowSearchDropdown(false)}
                  className="w-full text-sm border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-wider">Teléfono WhatsApp *</label>
                <input
                  id="owner-phone-input"
                  type="tel"
                  required
                  placeholder="Ej: +56 9 1234 5678"
                  value={ownerPhone}
                  onChange={(e) => setOwnerPhone(e.target.value)}
                  onFocus={() => setShowSearchDropdown(false)}
                  className="w-full text-sm border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-wider">Correo Electrónico</label>
                <input
                  id="owner-email-input"
                  type="email"
                  placeholder="Ej: carorojas@gmail.com"
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  onFocus={() => setShowSearchDropdown(false)}
                  className="w-full text-sm border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all bg-white"
                />
              </div>
            </div>

            {/* Pet technical fields */}
            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-6 mt-4">
              
              <div className="md:col-span-12">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-wider">Especie de Mascota *</label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setPetSpecies('perro')}
                    className={`flex-1 py-3 px-4 rounded-xl border text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      petSpecies === 'perro'
                        ? 'bg-indigo-650 border-indigo-650 text-white shadow-md ring-1 ring-indigo-500/10'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    🐶 Es un Perro
                  </button>
                  <button
                    type="button"
                    onClick={() => setPetSpecies('gato')}
                    className={`flex-1 py-3 px-4 rounded-xl border text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      petSpecies === 'gato'
                        ? 'bg-indigo-650 border-indigo-650 text-white shadow-md ring-1 ring-indigo-500/10'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    🐱 Es un Gato
                  </button>
                </div>
              </div>

              <div className="md:col-span-4">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-wider">Nombre de la Mascota *</label>
                <input
                  id="pet-name-input"
                  type="text"
                  required
                  placeholder="Ej: Coco"
                  value={petName}
                  onChange={(e) => setPetName(e.target.value)}
                  onFocus={() => setShowSearchDropdown(false)}
                  className="w-full bg-white text-sm border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all"
                />
              </div>

              <div className="md:col-span-4">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-wider">
                  {petSpecies === 'perro' ? 'Raza canina *' : 'Raza felina *'}
                </label>
                <input
                  id="pet-breed-input"
                  type="text"
                  required
                  placeholder={petSpecies === 'perro' ? "Ej: Pomerania, Golden Retriever" : "Ej: Siamés, Persa, Mestizo"}
                  value={petBreed}
                  onChange={(e) => setPetBreed(e.target.value)}
                  onFocus={() => setShowSearchDropdown(false)}
                  className="w-full bg-white text-sm border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all"
                />
              </div>

              <div className="md:col-span-4">
                <div className="flex justify-between mb-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Peso: <span className="text-indigo-600 font-sans font-black">{petWeight} kg</span></label>
                  <span className="text-[10px] font-mono text-indigo-700 bg-indigo-50 border border-indigo-150 px-2 py-0.5 rounded-lg capitalize font-bold">Tamaño: {petSize}</span>
                </div>
                <input
                  id="pet-weight-input"
                  type="range"
                  min="1"
                  max="70"
                  step="0.5"
                  value={petWeight}
                  onChange={(e) => setPetWeight(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer py-2"
                />
                <div className="flex justify-between text-[9px] font-mono text-slate-400">
                  <span>Pequeño (&lt;=6kg)</span>
                  <span>Mediano (6-15kg)</span>
                  <span>Grande (15-30kg)</span>
                  <span>Gigante (&gt;30kg)</span>
                </div>
              </div>

              <div className="md:col-span-6">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-wider">Tipo de Manto / Pelo (Clave Shampoo)</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { type: 'corto', label: 'Pelo Corto (Ej: Bulldog)' },
                    { type: 'largo', label: 'Pelo Largo (Ej: Maltés)' },
                    { type: 'rizado', label: 'Pelo Rizado (Ej: Poodle)' },
                    { type: 'doble_capa', label: 'Doble Capa (Ej: Husky)' }
                  ].map((item) => (
                    <button
                      id={`hairtype-btn-${item.type}`}
                      key={item.type}
                      type="button"
                      onClick={() => setPetHairType(item.type as HairType)}
                      className={`px-3 py-2.5 rounded-xl border text-left transition-all font-bold cursor-pointer ${
                        petHairType === item.type 
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-800 ring-1 ring-indigo-500/10' 
                          : 'border-slate-200 bg-white hover:bg-slate-150 text-slate-700'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="md:col-span-6">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-wider">Notas Clínicas o de Estilo</label>
                <textarea
                  id="pet-notes-input"
                  rows={3}
                  placeholder="¿Sufre de alergias cutáneas? ¿Prefiere algún corte de pelo específico de fantasía para la cara?"
                  value={petNotes}
                  onChange={(e) => setPetNotes(e.target.value)}
                  className="w-full bg-white text-xs border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all"
                />
              </div>

              <div className="md:col-span-12">
                <label className="block text-xs font-bold text-red-800 uppercase mb-2 flex items-center gap-1.5">
                  <ShieldAlert className="h-4 w-4 text-red-650" /> Alertas de Comportamiento e Inseguridad
                </label>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {alertPresets.map((preset) => {
                    const isSelected = behaviorAlerts.includes(preset);
                    return (
                      <button
                        id={`alert-preset-${preset.replace(/\s+/g, '-').toLowerCase()}`}
                        key={preset}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            removeAlert(preset);
                          } else {
                            setBehaviorAlerts([...behaviorAlerts, preset]);
                          }
                        }}
                        className={`text-[11px] px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                          isSelected 
                            ? 'bg-rose-50 border-rose-300 text-rose-800 font-bold' 
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {isSelected ? '✓ ' : '+ '} {preset}
                      </button>
                    );
                  })}
                </div>

                <div className="flex gap-2">
                  <input
                    id="new-alert-input"
                    type="text"
                    placeholder="Escribir otra alerta personalizada... (Ej: Muerde cuando tocan la cola)"
                    value={newAlertText}
                    onChange={(e) => setNewAlertText(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addAlert(); } }}
                    className="flex-1 bg-white text-xs border border-slate-200 rounded-xl px-4 py-2 focus:outline-none focus:ring-4 focus:ring-rose-100 focus:border-red-500 transition-all"
                  />
                  <button
                    id="add-custom-alert-btn"
                    type="button"
                    onClick={addAlert}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-4 rounded-xl transition-all cursor-pointer"
                  >
                    Agregar
                  </button>
                </div>

                {behaviorAlerts.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {behaviorAlerts.map(alert => (
                      <span key={alert} className="inline-flex items-center gap-1 text-[11px] bg-red-50 border border-red-200 text-red-700 px-2.5 py-0.5 rounded-full font-bold">
                        🚨 {alert}
                        <button type="button" onClick={() => removeAlert(alert)} className="hover:text-red-900 font-bold ml-1 text-xs">×</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

            </div>

            {/* Step navigation */}
            <div className="flex justify-end pt-4">
              <button
                id="next-step-1"
                type="button"
                disabled={!ownerName || !ownerPhone || !petName || !petBreed}
                onClick={() => setStep(2)}
                className={`flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold transition-all text-sm cursor-pointer ${
                  (!ownerName || !ownerPhone || !petName || !petBreed)
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-150'
                }`}
              >
                Elegir Servicios <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: SELECT SERVICES & ADDITIONAL ADDONS */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="border-b border-slate-150 pb-4 flex justify-between items-center">
              <div>
                <h2 className="text-lg font-display font-black text-slate-900">2. Selección de Servicios Base y Adicionales</h2>
                <p className="text-slate-400 text-xs">Tarifa calculada dinámicamente para un {petSpecies === 'perro' ? 'canino' : 'felino'} <span className="font-bold text-indigo-700 text-xs capitalize">{petSize} ({petWeight} kg)</span>.</p>
              </div>
              <span className="bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-mono font-bold px-3 py-1 rounded-full uppercase">
                {petSize}
              </span>
            </div>

            {/* Base services list */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-3 tracking-wider">Servicio Base Premium (Selecciona Uno)</label>
              <div className="grid grid-cols-1 gap-3">
                {services.map((serv) => {
                  const servicePrice = serv.priceMap[petSize];
                  const serviceDuration = serv.durationMin[petSize];
                  const isSelected = selectedServiceId === serv.id;
                  
                  return (
                    <div
                      id={`service-card-${serv.id}`}
                      key={serv.id}
                      onClick={() => setSelectedServiceId(serv.id)}
                      className={`p-5 rounded-3xl border-2 transition-all cursor-pointer relative flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
                        isSelected 
                          ? 'border-indigo-600 bg-indigo-50/30' 
                          : 'border-slate-100 hover:border-slate-200 bg-white'
                      }`}
                    >
                      {isSelected && (
                        <span className="absolute -top-2.5 left-5 bg-indigo-600 text-white font-mono text-[9px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-widest shadow-sm">
                          Seleccionado
                        </span>
                      )}
                      
                      <div className="flex-1">
                        <h4 className="font-display font-black text-sm text-slate-900">{serv.name}</h4>
                        <p className="text-slate-400 text-xs mt-1 leading-relaxed">{serv.description}</p>
                        
                        <div className="flex items-center gap-4 mt-3 text-[11px] font-mono text-slate-400">
                          <span className="flex items-center gap-1 text-slate-600 font-bold">
                            <Clock className="h-3.5 w-3.5 text-indigo-600" /> {serviceDuration} min.
                          </span>
                          <span>•</span>
                          <span>Buffer de desinfección: {serv.bufferMin} min. (Tiempo muerto)</span>
                          <span>•</span>
                          <span>Estimado Shampoo: {serv.shampooYieldMl[petSize]} ml</span>
                        </div>
                      </div>

                      <div className="text-right md:min-w-[124px]">
                        <span className="text-[9px] text-slate-400 block tracking-widest font-mono uppercase">TARIFARIO CANINO</span>
                        <span className="text-xl font-display font-black text-slate-900">
                          ${servicePrice.toLocaleString('es-CL')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Extras list checkboxes */}
            <div>
              <label className="block text-xs font-bold uppercase mb-3 flex items-center gap-1 text-slate-500 tracking-wider">
                <BadgePercent className="h-4 w-4 text-indigo-600" /> Extras Adicionales Inteligentes
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {extras.map((extra) => {
                  const isChecked = selectedExtras.includes(extra.id);
                  return (
                    <div
                      id={`extra-addon-card-${extra.id}`}
                      key={extra.id}
                      onClick={() => {
                        if (isChecked) {
                          setSelectedExtras(selectedExtras.filter(id => id !== extra.id));
                        } else {
                          setSelectedExtras([...selectedExtras, extra.id]);
                        }
                      }}
                      className={`p-4 rounded-3xl border transition-all cursor-pointer flex justify-between items-center gap-3 ${
                        isChecked 
                          ? 'border-indigo-600 bg-indigo-50/20 text-indigo-950 font-medium font-bold' 
                          : 'border-slate-150 bg-white hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-start gap-2 max-w-[85%]">
                        <input
                          id={`extra-checkbox-${extra.id}`}
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}} // handled by div click
                          className="mt-0.5 accent-indigo-600 scale-105"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-900">{extra.name}</p>
                          <p className="text-[10px] text-slate-400 line-clamp-1">{extra.description}</p>
                          <span className="text-[10px] text-indigo-600 font-mono font-bold">+{extra.durationMin} min. de ejecución</span>
                        </div>
                      </div>

                      <span className="text-xs font-sans font-bold text-indigo-900 bg-indigo-50 px-2 py-1 rounded-lg border border-indigo-100">
                        +${extra.price.toLocaleString('es-CL')}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pricing Summary Sidepanel */}
            <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl mt-4 border border-slate-800">
              <h4 className="text-xs font-mono font-bold uppercase text-indigo-300 tracking-widest mb-3">Detalle & Cotización en Tiempo Real</h4>
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-300 font-medium">{selectedService?.name} ({petSize})</span>
                  <span className="font-mono font-bold">${basePrice.toLocaleString('es-CL')}</span>
                </div>
                {selectedExtras.map(id => {
                  const extra = extras.find(e => e.id === id);
                  if (!extra) return null;
                  return (
                    <div key={id} className="flex justify-between text-slate-400 pl-4">
                      <span>+ {extra.name}</span>
                      <span className="font-mono">${extra.price.toLocaleString('es-CL')}</span>
                    </div>
                  );
                })}
                <hr className="border-slate-800 my-2" />
                <div className="flex justify-between text-sm">
                  <span className="text-slate-100 font-bold">Subtotal Servicios</span>
                  <span className="font-mono font-black text-indigo-300 text-base">${(basePrice + extrasPrice).toLocaleString('es-CL')}</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                  <span>Tiempo Total Requerido:</span>
                  <span>{totalDuration} minutos (+ {serviceBuffer} min. de limpieza posterior)</span>
                </div>
              </div>
            </div>

            {/* Step navigation */}
            <div className="flex justify-between pt-4">
              <button
                id="back-step-2"
                type="button"
                onClick={() => setStep(1)}
                className="flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all text-sm cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" /> Volver
              </button>
              <button
                id="next-step-2"
                type="button"
                onClick={() => setStep(3)}
                className="flex items-center gap-2 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all text-sm shadow-md cursor-pointer"
              >
                Elegir Fecha & Hora <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: DATE & HOURS SELECTION (STRICT OVERBOOK PREVENTION) */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="border-b border-slate-150 pb-4">
              <h2 className="text-lg font-display font-black text-slate-900 flex items-center gap-2">
                <Calendar className="text-indigo-600 h-5 w-5" /> 3. Agenda Online 24/7 de Horarios
              </h2>
              <p className="text-slate-400 text-xs font-sans">Visualiza cupos libres bloqueados por lógica automatizada anti-overbooking.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Date Input */}
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">1. Seleccionar Día de Reserva</label>
                <input
                  id="booking-date-input"
                  type="date"
                  value={bookingDate}
                  min={new Date().toISOString().split('T')[0]} // Cannot schedule parsed historical days
                  onChange={(e) => {
                    setBookingDate(e.target.value);
                    setBookingTime(''); // Reset time selection on date switch
                  }}
                  className="w-full text-sm border border-slate-200 cursor-pointer rounded-xl px-4 py-3 bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-650 font-sans"
                />

                <div className="bg-slate-50 border border-slate-200 p-4 rounded-3xl text-xs text-slate-755 space-y-2 mt-4 shadow-xxs">
                  <p className="font-bold text-slate-900 flex items-center gap-1">🛡️ Filtro de Solapamiento Activo</p>
                  <p className="leading-relaxed text-slate-400 font-sans">
                    Nuestra agenda calcula los <strong>{totalDuration} min</strong> que tomará {petName} más los <strong>{serviceBuffer} min</strong> de saneamiento preventivo. Solo se muestran módulos 100% disponibles.
                  </p>
                </div>
              </div>

              {/* Strict Non-Overlapping Time Slots */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-3 tracking-wider">2. Elegir Turno Disponible ({availableTimeSlots.length} libres)</label>
                
                {availableTimeSlots.length === 0 ? (
                  <div className="bg-amber-50 text-amber-800 p-6 rounded-3xl border border-amber-200 text-center flex flex-col items-center justify-center gap-2">
                    <AlertTriangle className="h-8 w-8 text-amber-600" />
                    <p className="text-xs font-bold font-sans">¡Día Completamente Agendado!</p>
                    <p className="text-[10px] text-gray-600 max-w-sm">
                      No quedan bloques libres compatibles con este servicio de <strong>{totalDuration} minutos</strong>. Por favor, selecciona otra fecha.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2 max-h-[220px] overflow-y-auto p-2 border border-slate-200 rounded-3xl bg-slate-50/55">
                    {availableTimeSlots.map((time) => {
                      const isSelected = bookingTime === time;
                      return (
                        <button
                          id={`time-slot-btn-${time.replace(':', '-')}`}
                          key={time}
                          type="button"
                          onClick={() => setBookingTime(time)}
                          className={`py-2.5 text-xs font-bold rounded-xl border font-mono transition-all cursor-pointer ${
                            isSelected 
                              ? 'bg-indigo-600 border-indigo-700 text-white shadow-sm shadow-indigo-150' 
                              : 'bg-white border-slate-250 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          {time}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>

            {/* Config: Groomer assignment */}
            <div className="bg-slate-50 p-5 rounded-3xl border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <p className="text-xs font-bold text-slate-800 tracking-wide">¿Deseas elegir un Estilista Canino específico?</p>
                <p className="text-slate-400 text-[10px]">Ciertos especialistas pueden variar su disponibilidad de propinas.</p>
              </div>
              
              <div className="flex gap-2">
                {['Cualquiera', ...GROOMERS].map((groomer) => (
                  <button
                    id={`groomer-select-${groomer.replace(/\s+/g, '-').toLowerCase()}`}
                    key={groomer}
                    type="button"
                    onClick={() => setSelectedGroomer(groomer)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                      selectedGroomer === groomer 
                        ? 'bg-indigo-600 border-indigo-700 text-white shadow-sm shadow-indigo-150' 
                        : 'bg-white border-slate-250 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {groomer}
                  </button>
                ))}
              </div>
            </div>

            {/* Step navigation */}
            <div className="flex justify-between pt-4">
              <button
                id="back-step-3"
                type="button"
                onClick={() => setStep(2)}
                className="flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 text-slate-650 font-bold hover:bg-slate-50 transition-all text-sm cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" /> Volver
              </button>
              <button
                id="next-step-3"
                type="button"
                disabled={!bookingTime}
                onClick={() => setStep(4)}
                className={`flex items-center gap-2 px-6 py-3.5 font-bold rounded-xl transition-all text-sm shadow-md text-white cursor-pointer ${
                  !bookingTime 
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                    : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-150'
                }`}
              >
                Paso de Depósito <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: PAYMENT AND CONFIRMATION OF DEPOSITS AND CANCEL POLICY */}
        {step === 4 && (
          <form onSubmit={handleConfirmReservation} className="space-y-6 animate-fade-in">
            <div className="border-b border-slate-150 pb-4">
              <h2 className="text-lg font-display font-black text-slate-900 flex items-center gap-2">
                <Clock className="text-indigo-650 h-5 w-5" /> 4. Garantía de Pago y Políticas de Cancelación
              </h2>
              <p className="text-slate-400 text-xs">Protegemos el tiempo de nuestros estilistas y garantizamos el cupo seguro.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              
              {/* Left summary info */}
              <div className="md:col-span-5 bg-slate-50 p-5 rounded-3xl border border-slate-200 space-y-4">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Resumen de la Cita</h3>
                
                <div className="text-xs space-y-2 border-b border-slate-200 pb-3">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Mascota:</span>
                    <span className="font-bold text-slate-900">{petName} ({petBreed})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Fecha:</span>
                    <span className="font-bold text-slate-900">{bookingDate} a las {bookingTime}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Estilista:</span>
                    <span className="font-bold text-slate-950">{selectedGroomer}</span>
                  </div>
                </div>

                <div className="text-xs space-y-1.5 border-b border-slate-200 pb-3">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Servicio Base ({petSize})</span>
                    <span className="font-bold text-slate-800">${basePrice.toLocaleString('es-CL')}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Adicionales ({selectedExtras.length})</span>
                    <span>+${extrasPrice.toLocaleString('es-CL')}</span>
                  </div>
                  
                  {/* TIP SELECTION */}
                  <div className="pt-2">
                    <span className="text-slate-605 font-bold block mb-1">Incentivo / Propina Estilista:</span>
                    <div className="grid grid-cols-4 gap-1">
                      {[0, 10, 15, 20].map((p) => (
                        <button
                          id={`tip-percent-btn-${p}`}
                          key={p}
                          type="button"
                          onClick={() => setTipPercent(p)}
                          className={`py-1 text-[10px] font-bold rounded border transition-all cursor-pointer ${
                            tipPercent === p 
                              ? 'bg-indigo-600 border-indigo-700 text-white' 
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {p}%
                        </button>
                      ))}
                    </div>
                    {tipAmount > 0 && (
                      <div className="flex justify-between mt-1 text-[11px] font-mono text-indigo-700 font-bold">
                        <span>Propina Adicional:</span>
                        <span>+${tipAmount.toLocaleString('es-CL')}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-1 text-right">
                  <span className="text-[10px] font-mono text-slate-400 block uppercase">Total Final Estimado</span>
                  <span className="text-2xl font-black font-display text-indigo-950 block">${totalPrice.toLocaleString('es-CL')}</span>
                </div>

                {/* Deposit required box */}
                <div className="bg-indigo-50 text-indigo-900 border border-indigo-100 p-4 rounded-2xl text-center shadow-xs">
                  <span className="text-[10px] font-mono tracking-widest text-indigo-800 uppercase block font-bold">Depósito de Reserva requerido</span>
                  <span className="text-xl font-black block mt-1 text-indigo-950">${depositPrice.toLocaleString('es-CL')}</span>
                  <span className="text-[9px] text-indigo-700 block mt-0.5">({MIN_DEPOSIT_PERCENT}% de anticipación exigida)</span>
                </div>
              </div>

              {/* Pay and cancel policy details */}
              <div className="md:col-span-7 space-y-4">
                
                {/* Mock Card Input fields */}
                <div className="bg-white border border-slate-200 p-5 rounded-3xl space-y-3 shadow-md">
                  <h4 className="text-xs font-bold text-slate-800 uppercase flex items-center gap-1">
                    💳 Pasarela Integrada WebPay/Stripe Mock
                  </h4>
                  
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Nombre del Tarjetahabiente *</label>
                    <input
                      id="cardholder-input"
                      type="text"
                      required
                      placeholder="Ej: Carolina Rojas M."
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-slate-50/50 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all font-sans"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Número de Tarjeta *</label>
                    <input
                      id="cardnumber-input"
                      type="text"
                      required
                      maxLength={19}
                      placeholder="4000 1234 5678 9010"
                      value={creditCardNumber}
                      onChange={(e) => setCreditCardNumber(e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim())}
                      className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-slate-50/50 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all font-mono tracking-widest"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Vencimiento *</label>
                      <input
                        id="cardexpiry-input"
                        type="text"
                        required
                        maxLength={5}
                        placeholder="MM/YY"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-slate-50/50 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">CVC *</label>
                      <input
                        id="cardcvv-input"
                        type="password"
                        required
                        maxLength={4}
                        placeholder="•••"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-slate-50/50 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-600 transition-all font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Cancel policy disclaimer */}
                <div className="bg-rose-50 text-rose-950 border border-rose-200 p-4 rounded-3xl text-xs space-y-1.5">
                  <p className="font-bold flex items-center gap-1 text-rose-800">
                    ⚠️ Cláusula & Políticas de Rescheduling Claros
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700 text-[10px] leading-relaxed">
                    <li>Puedes reprogramar o cancelar libremente hasta <strong>24 horas antes</strong> de tu cita asignada.</li>
                    <li>Las cancelaciones o inasistencias tardías (menores a 24 horas del agendamiento) se penalizan reteniendo el anticipo de <strong>${depositPrice.toLocaleString('es-CL')}</strong> para solventar gastos del personal implicado.</li>
                    <li>Sujeto a normas de convivencia y comportamiento seguro de la mascota.</li>
                  </ul>
                </div>

              </div>
            </div>

            {/* Step navigation */}
            <div className="flex justify-between pt-4">
              <button
                id="back-step-4"
                type="button"
                onClick={() => setStep(3)}
                className="flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all text-sm cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" /> Volver
              </button>
              <button
                id="confirm-booking-btn"
                type="submit"
                className="flex-1 max-w-[340px] flex items-center justify-center gap-2 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all text-sm shadow-lg leading-relaxed cursor-pointer"
              >
                Pagar Anticipo & Confirmar Cita 📲
              </button>
            </div>
          </form>
        )}

        {/* STEP 5: BOOKING SUCCESS (CONFIRMATION & WHATSAPP MOCK) */}
        {step === 5 && (
          <div className="flex flex-col items-center justify-center text-center py-10 space-y-6 animate-fade-in">
            <div className="h-16 w-16 bg-indigo-50 border border-indigo-150 rounded-full flex items-center justify-center shadow-inner">
              <CheckCircle className="h-10 w-10 text-indigo-600 animate-bounce" />
            </div>
            
            <div className="space-y-1">
              <h2 className="text-xl font-display font-black tracking-tight text-slate-900">¡Reserva de Spa Confirmada Exitosamente!</h2>
              <p className="text-slate-400 text-sm max-w-sm mx-auto">
                El depósito fue recibido. El estilista {selectedGroomer} tiene bloqueada la agenda para consentir a <strong>{petName}</strong>.
              </p>
            </div>

            {/* Receipt Summary Card */}
            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200 text-left w-full max-w-md text-xs space-y-3 shadow-xs">
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold">Código de Cita:</span>
                <span className="font-mono font-bold text-slate-900 uppercase bg-slate-200/60 px-2 py-0.5 rounded-lg">{confirmedBookingId?.substr(8, 8)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Mascota:</span>
                <span className="font-bold text-slate-900">{petName} (Raza: {petBreed})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Tratamiento:</span>
                <span className="font-bold text-slate-900">{selectedService?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Horario Bloqueado:</span>
                <span className="font-bold text-indigo-805 font-mono text-indigo-900">{bookingDate} a las {bookingTime} ({totalDuration} min)</span>
              </div>
              <hr className="border-slate-200" />
              <div className="flex justify-between font-bold text-sm">
                <span className="text-slate-900 font-black">Total Transacción:</span>
                <span className="text-indigo-950 font-black">${totalPrice.toLocaleString('es-CL')}</span>
              </div>
              <div className="flex justify-between text-indigo-700 font-bold bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-xl">
                <span>Anticipo Pagado:</span>
                <span>-${depositPrice.toLocaleString('es-CL')}</span>
              </div>
              <div className="flex justify-between text-slate-500 font-medium pl-1 text-[11px]">
                <span>Diferencia pendiente en local:</span>
                <span>${(totalPrice - depositPrice).toLocaleString('es-CL')}</span>
              </div>
            </div>

            {/* Live WhatsApp / Notification Mockup (Anti-No-Show Engine) */}
            {showWhatsAppMock && (
              <div className="w-full max-w-sm bg-[#e5ddd5] rounded-3xl border border-slate-200 shadow-xl p-4 font-sans text-xs relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-10 bg-[#075e54] text-white px-4 flex items-center justify-between">
                  <span className="font-bold flex items-center gap-1 font-sans">
                    <Smartphone className="h-4 w-4" /> WhatsApp {branding.name.toUpperCase()}
                  </span>
                  <span className="text-[10px] font-mono text-teal-200 font-bold">Enviado</span>
                </div>
                
                <div className="mt-8 space-y-2 text-left">
                  <div className="bg-white rounded-2xl p-3 shadow-md max-w-[90%] border-t-2 border-[#128c7e]">
                    <p className="font-bold text-[#128c7e] mb-1">¡Hola Masco-Amigo! 🐾🐾</p>
                    <p className="text-[11px] leading-relaxed text-slate-700">
                      Hola <strong>{ownerName}</strong>, confirmamos el turno spa para <strong>{petName}</strong> el día <strong>{bookingDate}</strong> a las <strong>{bookingTime} hs</strong>.<br /><br />
                      📍 <em>Estilista disponible: {selectedGroomer}</em>.<br />
                      💰 Anticipo depositado: <strong>${depositPrice.toLocaleString('es-CL')}</strong>.<br /><br />
                      ⚠️ Recordatorio: Si necesitas suspender o reprogramar, hazlo hasta 24hs antes por este enlace para evitar cargos de inasistencia:<br />
                      <span className="text-blue-600 font-bold underline font-mono block mt-1 hover:text-blue-800 cursor-pointer" onClick={() => { setStep(3); setShowWhatsAppMock(false); }}>
                        {branding.website}/cancel?id={confirmedBookingId?.substr(8, 6)}
                      </span>
                    </p>
                    <div className="text-right text-[8px] text-gray-400 mt-1 font-mono">
                      12:41 PM ✓✓
                    </div>
                  </div>
                </div>

                <div className="mt-4 bg-emerald-50 border border-emerald-250 text-emerald-950 p-2.5 text-[10px] rounded-2xl text-center">
                  📱 <strong>Motor Anti-No-Show:</strong> Mensaje de confirmación gatillado al instant a su WhatsApp.
                </div>
              </div>
            )}

            <div className="flex gap-3 mt-4">
              <button
                id="reset-booking-btn"
                type="button"
                onClick={() => {
                  setStep(1);
                  setPetName('');
                  setPetBreed('');
                  setOwnerName('');
                  setOwnerPhone('');
                  setSelectedExtras([]);
                  setBookingTime('');
                }}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                Agendar otra Mascota
              </button>
              <button
                id="close-portal-success-btn"
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
              >
                Cerrar e ir a Administración
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
