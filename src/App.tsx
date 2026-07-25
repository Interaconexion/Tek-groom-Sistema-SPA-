/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Client, Pet, Service, ExtraAddon, Appointment, TimeBlock, DogSize, HairType, MonitoringRecord, SpaBranding, ServiceCategory } from './types';
import { 
  INITIAL_SERVICES, 
  INITIAL_EXTRAS, 
  INITIAL_CLIENTS, 
  INITIAL_APPOINTMENTS, 
  INITIAL_TIMEBLOCKS 
} from './data/initialData';

// Subcomponents
import ClientPortal from './components/ClientPortal';
import AdminDashboard from './components/AdminDashboard';
import AdminCalendar from './components/AdminCalendar';
import AdminClients from './components/AdminClients';
import AdminServices from './components/AdminServices';
import AdminReminders from './components/AdminReminders';
import AdminBranding from './components/AdminBranding';
import AdminMarketing from './components/AdminMarketing';

// Icons
import { 
  Sparkles, 
  Calendar, 
  Users, 
  Settings, 
  Smartphone, 
  Bell, 
  LayoutDashboard, 
  Workflow, 
  Cat, 
  Lock,
  Megaphone,
  Check
} from 'lucide-react';

const THEMES: Record<string, {
  bg: string;
  text: string;
  border: string;
  lightBg: string;
  lightText: string;
  hover: string;
}> = {
  indigo: { bg: 'bg-indigo-600', text: 'text-indigo-600', border: 'border-indigo-600', lightBg: 'bg-indigo-50', lightText: 'text-indigo-950', hover: 'hover:bg-indigo-700' },
  emerald: { bg: 'bg-emerald-600', text: 'text-emerald-600', border: 'border-emerald-605', lightBg: 'bg-emerald-50', lightText: 'text-emerald-950', hover: 'hover:bg-emerald-700' },
  rose: { bg: 'bg-rose-650', text: 'text-rose-600', border: 'border-rose-600', lightBg: 'bg-rose-50', lightText: 'text-rose-950', hover: 'hover:bg-rose-700' },
  sky: { bg: 'bg-sky-600', text: 'text-sky-600', border: 'border-sky-600', lightBg: 'bg-sky-50', lightText: 'text-sky-950', hover: 'hover:bg-sky-700' },
  violet: { bg: 'bg-violet-600', text: 'text-violet-600', border: 'border-violet-600', lightBg: 'bg-violet-50', lightText: 'text-violet-950', hover: 'hover:bg-violet-700' },
  amber: { bg: 'bg-amber-600', text: 'text-amber-600', border: 'border-amber-600', lightBg: 'bg-amber-50', lightText: 'text-amber-950', hover: 'hover:bg-amber-700' },
};

export default function App() {
  // Views states
  const [currentView, setCurrentView] = useState<'admin' | 'portal'>('admin');
  const [adminSubView, setAdminSubView] = useState<'dashboard' | 'calendar' | 'clients' | 'services' | 'reminders' | 'branding' | 'marketing'>('dashboard');

  // Persistence States synced with localStorage
  const [services, setServices] = useState<Service[]>(() => {
    const saved = localStorage.getItem('tekgroom_services');
    return saved ? JSON.parse(saved) : INITIAL_SERVICES;
  });

  const [extras, setExtras] = useState<ExtraAddon[]>(() => {
    const saved = localStorage.getItem('tekgroom_extras');
    return saved ? JSON.parse(saved) : INITIAL_EXTRAS;
  });

  const [clients, setClients] = useState<Client[]>(() => {
    const saved = localStorage.getItem('tekgroom_clients');
    return saved ? JSON.parse(saved) : INITIAL_CLIENTS;
  });

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem('tekgroom_appointments');
    return saved ? JSON.parse(saved) : INITIAL_APPOINTMENTS;
  });

  const [timeBlocks, setTimeBlocks] = useState<TimeBlock[]>(() => {
    const saved = localStorage.getItem('tekgroom_timeblocks');
    return saved ? JSON.parse(saved) : INITIAL_TIMEBLOCKS;
  });

  const [branding, setBranding] = useState<SpaBranding>(() => {
    const saved = localStorage.getItem('tekgroom_branding');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Safe failover
      }
    }
    return {
      name: 'TEK GROOM',
      tagline: 'Spa de Mascotas & Estética',
      phone: '+56 9 8765 4321',
      email: 'recepcion@tekgroom.com',
      address: 'Av. Orompello 450, Local 3',
      website: 'tekgroom.com',
      instagram: '@tekgroomspa',
      facebook: 'tekgroomspa',
      primaryColor: 'indigo'
    };
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('tekgroom_services', JSON.stringify(services));
  }, [services]);

  useEffect(() => {
    localStorage.setItem('tekgroom_clients', JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem('tekgroom_appointments', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem('tekgroom_timeblocks', JSON.stringify(timeBlocks));
  }, [timeBlocks]);

  useEffect(() => {
    localStorage.setItem('tekgroom_branding', JSON.stringify(branding));
  }, [branding]);

  useEffect(() => {
    localStorage.setItem('tekgroom_extras', JSON.stringify(extras));
  }, [extras]);

  const theme = THEMES[branding.primaryColor || 'indigo'] || THEMES.indigo;

  // Global Actions handlers
  const handleAddAppointment = (newApt: Appointment, newClient: Client, newPet: Pet) => {
    // 1. Check if client already exists in local database (either by phone or email)
    const existingClientIndex = clients.findIndex(c => 
      c.phone === newClient.phone || c.email === newClient.email
    );

    let updatedClients = [...clients];

    if (existingClientIndex > -1) {
      // Owner exists. We link the new pet to them if not present.
      const owner = updatedClients[existingClientIndex];
      const hasPet = owner.pets.some(p => p.name.toLowerCase() === newPet.name.toLowerCase() && p.breed.toLowerCase() === newPet.breed.toLowerCase());
      
      if (!hasPet) {
        // Point the new pet's ownerId to existing client
        const petWithCorrectOwnerId = { ...newPet, ownerId: owner.id };
        owner.pets.push(petWithCorrectOwnerId);
        // Correct the appointment's clientId
        newApt.clientId = owner.id;
        newApt.petId = petWithCorrectOwnerId.id;
      } else {
        const foundPet = owner.pets.find(p => p.name.toLowerCase() === newPet.name.toLowerCase() && p.breed.toLowerCase() === newPet.breed.toLowerCase());
        if (foundPet) {
          newApt.clientId = owner.id;
          newApt.petId = foundPet.id;
        }
      }
    } else {
      // Brand new client & pet structure
      updatedClients.push(newClient);
    }

    setClients(updatedClients);
    setAppointments(prev => [newApt, ...prev]);
  };

  const handleCancelAppointment = (appointmentId: string, applyPolicy: boolean) => {
    setAppointments(prev => prev.map(apt => {
      if (apt.id === appointmentId) {
        return {
          ...apt,
          status: 'cancelada' as const,
          paymentStatus: applyPolicy ? 'depositado' as const : 'pendiente' as const, // deposit retained if policy applied
          notes: applyPolicy 
            ? `${apt.notes || ''} [Cancelación Tardía: Retención de depositos aplicada según reglas].` 
            : `${apt.notes || ''} [Cancelada sin cargos].`
        };
      }
      return apt;
    }));
  };

  const handleModifyAppointmentStatus = (
    appointmentId: string, 
    status: Appointment['status'], 
    paymentStatus?: Appointment['paymentStatus']
  ) => {
    setAppointments(prev => prev.map(apt => {
      if (apt.id === appointmentId) {
        return {
          ...apt,
          status,
          ...(paymentStatus ? { paymentStatus } : {})
        };
      }
      return apt;
    }));
  };

  const handleAddTimeBlock = (block: TimeBlock) => {
    setTimeBlocks(prev => [...prev, block]);
  };

  const handleDeleteTimeBlock = (blockId: string) => {
    setTimeBlocks(prev => prev.filter(b => b.id !== blockId));
  };

  const handleAddPetToClient = (clientId: string, pet: Pet) => {
    setClients(prev => prev.map(c => {
      if (c.id === clientId) {
        return {
          ...c,
          pets: [...c.pets, pet]
        };
      }
      return c;
    }));
  };

  const handleModifyPetAlerts = (clientId: string, petId: string, alerts: string[]) => {
    setClients(prev => prev.map(c => {
      if (c.id === clientId) {
        return {
          ...c,
          pets: c.pets.map(p => {
            if (p.id === petId) {
              return { ...p, behaviorAlerts: alerts };
            }
            return p;
          })
        };
      }
      return c;
    }));
  };

  const handleUpdateClient = (clientId: string, updatedData: { name: string; phone: string; email: string }) => {
    setClients(prev => prev.map(c => {
      if (c.id === clientId) {
        return {
          ...c,
          ...updatedData
        };
      }
      return c;
    }));
  };

  const handleUpdatePet = (clientId: string, petId: string, updatedPet: Pet) => {
    setClients(prev => prev.map(c => {
      if (c.id === clientId) {
        return {
          ...c,
          pets: c.pets.map(p => p.id === petId ? updatedPet : p)
        };
      }
      return c;
    }));
  };

  const handleUpdateServicePrices = (serviceId: string, size: DogSize, newPrice: number, newDuration: number) => {
    setServices(prev => prev.map(s => {
      if (s.id === serviceId) {
        return {
          ...s,
          priceMap: { ...s.priceMap, [size]: newPrice },
          durationMin: { ...s.durationMin, [size]: newDuration }
        };
      }
      return s;
    }));
  };

  const handleUpdateServiceBuffer = (serviceId: string, buffer: number) => {
    setServices(prev => prev.map(s => {
      if (s.id === serviceId) {
        return {
          ...s,
          bufferMin: buffer
        };
      }
      return s;
    }));
  };

  const handleDeleteService = (serviceId: string) => {
    setServices(prev => prev.filter(s => s.id !== serviceId));
  };

  const handleUpdateServiceInfo = (serviceId: string, name: string, description: string, category: ServiceCategory) => {
    setServices(prev => prev.map(s => {
      if (s.id === serviceId) {
        return {
          ...s,
          name,
          description,
          category
        };
      }
      return s;
    }));
  };

  const handleAddService = (newService: Service) => {
    setServices(prev => [...prev, newService]);
  };

  const handleUpdateExtraInfo = (extraId: string, name: string, description: string, price: number, durationMin: number) => {
    setExtras(prev => prev.map(ex => {
      if (ex.id === extraId) {
        return {
          ...ex,
          name,
          description,
          price,
          durationMin
        };
      }
      return ex;
    }));
  };

  const handleAddExtra = (newExtra: ExtraAddon) => {
    setExtras(prev => [...prev, newExtra]);
  };

  const handleDeleteExtra = (extraId: string) => {
    setExtras(prev => prev.filter(ex => ex.id !== extraId));
  };

  const handleCreateClientWithPet = (newClient: Client) => {
    setClients(prev => [newClient, ...prev]);
  };

  const handleAddMonitoringRecord = (clientId: string, petId: string, record: MonitoringRecord) => {
    setClients(prev => prev.map(c => {
      if (c.id === clientId) {
        return {
          ...c,
          pets: c.pets.map(p => {
            if (p.id === petId) {
              const currentRecords = p.monitoringRecords || [];
              return {
                ...p,
                monitoringRecords: [...currentRecords, record]
              };
            }
            return p;
          })
        };
      }
      return c;
    }));
  };

  // Simulating message popups triggered on the user's phone for recordatorios
  const [mockNotificationText, setMockNotificationText] = useState<string | null>(null);
  
  const handleTriggerSimulatedMobileMessage = (appointmentId: string, templateType: 'confirmacion' | 'reminder_24h' | 'reschedule') => {
    const apt = appointments.find(a => a.id === appointmentId);
    if (!apt) return;
    const client = clients.find(c => c.id === apt.clientId);
    const pet = client?.pets.find(p => p.id === apt.petId);

    const baseMessage = templateType === 'confirmacion' 
      ? `💬 Confirmación enviada a ${client?.name}: Agendamiento de ${pet?.name} el ${apt.date} a las ${apt.time} hs.`
      : templateType === 'reminder_24h'
      ? `🚨 Alerta Anti-No-Show enviada a ${client?.name}: Recordatorio crítico de 24 horas para su cita.`
      : `📲 Invitación de Rescheduling enviada a ${client?.name}: Enlace para reprogramación libre de Overbooking.`;
    
    setMockNotificationText(baseMessage);
    
    // Automatically fade notify after 4 seconds
    setTimeout(() => {
      setMockNotificationText(null);
    }, 5000);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col justify-between">
      
      {/* GLOBAL BANNER DESIGN LEVEL */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            
            {/* Logo brand and name indicators */}
            <div className="flex items-center gap-3">
              <div className={`h-10 w-10 rounded-xl ${theme.bg} text-white flex items-center justify-center font-bold tracking-tight text-lg shadow-md transform rotate-1`}>
                {branding.name.substring(0, 2).toUpperCase()}
              </div>
              <div className="text-left">
                <h1 className="text-lg font-display font-black tracking-tighter text-slate-850 leading-none">{branding.name}</h1>
                <p className="text-[10px] font-bold text-slate-400 capitalize tracking-widest mt-0.5">{branding.tagline || 'Spa de Mascotas & Estética'}</p>
              </div>
            </div>

            {/* HIGH-CONTRAST CONSOLE MODES TAB SELECTORS */}
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                id="view-toggle-admin"
                onClick={() => setCurrentView('admin')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  currentView === 'admin' 
                    ? 'bg-white text-slate-900 shadow-xs' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Lock className={`h-3.5 w-3.5 ${theme.text}`} /> Consola Operativa
              </button>
              
              <button
                id="view-toggle-portal"
                onClick={() => setCurrentView('portal')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  currentView === 'portal' 
                    ? `${theme.bg} text-white shadow-xs` 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" /> Reserva Online 24/7
              </button>
            </div>

            {/* Quick stats context */}
            <div className="hidden md:flex items-center gap-2 text-xs font-mono text-slate-500 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Base Activa: {clients.length} Clientes / {appointments.length} Reservas</span>
            </div>

          </div>
        </div>
      </header>

      {/* FLOATING SUCCESS POPUP PREVIEW LOG */}
      {mockNotificationText && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white font-sans text-xs px-5 py-4 rounded-3xl shadow-2xl max-w-sm flex items-start gap-3 border border-indigo-500/20 animate-slide-up">
          <div className="bg-indigo-900/60 p-1.5 rounded-xl text-indigo-400">
            <Bell className="h-4 w-4 animate-swing" />
          </div>
          <div>
            <p className="font-bold text-slate-200">Gatillados Anti-No-Show</p>
            <p className="text-slate-400 mt-1 leading-relaxed text-[11px]">{mockNotificationText}</p>
          </div>
        </div>
      )}

      {/* CURRENT ACTIVE SCREEN WRAPPER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col justify-center">

        {currentView === 'portal' ? (
          
          /* CLIENT-SIDE CONSOLE GUEST VIEW RESERVATION 24/7 */
          <div className="py-4">
            <ClientPortal 
              services={services}
              extras={extras}
              appointments={appointments}
              clients={clients}
              branding={branding}
              onAddAppointment={handleAddAppointment}
              onClose={() => setCurrentView('admin')}
            />
          </div>

        ) : (
          
          /* ADMIN-SIDE INTERNAL SALON WORK CONSOLE */
          <div className="space-y-6">
            
            {/* SUB-VIEW NAVIGATION TRACK BAR */}
            <div className="flex flex-wrap gap-2 pb-1.5 border-b border-slate-200">
              {[
                { id: 'dashboard', label: 'Rendimiento', icon: LayoutDashboard },
                { id: 'calendar', label: 'Agenda Núcleo', icon: Calendar },
                { id: 'clients', label: 'Clientes & Mascotas', icon: Users },
                { id: 'marketing', label: 'Fidelización & Marketing', icon: Megaphone },
                { id: 'services', label: 'Catálogo Tarifario', icon: Settings },
                { id: 'reminders', label: 'Consola Anti-No-Show', icon: Bell },
                { id: 'branding', label: 'Personalizar Spa', icon: Sparkles }
              ].map((sub) => {
                const IconComp = sub.icon;
                const isActive = adminSubView === sub.id;
                return (
                  <button
                    id={`admin-subview-tab-${sub.id}`}
                    key={sub.id}
                    onClick={() => setAdminSubView(sub.id as any)}
                    className={`px-4.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                      isActive 
                        ? `${theme.lightBg} ${theme.lightText} border-b-2 ${theme.border} font-extrabold` 
                        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                    }`}
                  >
                    <IconComp className={`h-4 w-4 shrink-0 ${theme.text}`} /> {sub.label}
                  </button>
                );
              })}
            </div>

            {/* DYNAMIC VISTA DISPLAY */}
            <div className="pt-2">
              
              {(branding.isSubscriptionActive === false || (branding.licenseExpirationDate ? new Date(branding.licenseExpirationDate) < new Date('2026-06-19') : false)) && adminSubView !== 'branding' ? (
                <div id="license-blocked-screen" className="bg-white rounded-3xl border border-rose-200 p-8 shadow-lg max-w-2xl mx-auto text-left space-y-6 my-10 animate-fade-in text-slate-800">
                  
                  {/* Warning layout header */}
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl shrink-0 border border-rose-100">
                      <Lock className="h-8 w-8 animate-pulse" />
                    </div>
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-rose-100 text-rose-800 rounded-full font-bold text-[9px] uppercase tracking-wider font-mono">
                        Sesión Suspendida — Control de Insumos Activos
                      </div>
                      <h3 className="text-lg font-display font-black text-rose-950 mt-1">
                        Consola Bloqueada por Cláusula de Compra de Shampoo
                      </h3>
                      <p className="text-xs text-rose-700/80 leading-normal font-sans">
                        Este software se incluye gratis para peluquerías en convenio con la compra periódica de shampoo profesional <b>TEK GROOM</b>. Tu acceso queda temporalmente deshabilitado porque no se registra un lote de suministro activo.
                      </p>
                    </div>
                  </div>

                  {/* Operational context check */}
                  <div className="bg-slate-50 rounded-2xl p-4.5 border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-sans">
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block">Licencia CRM:</span>
                      <span className="font-bold text-rose-600 uppercase">Suspendida ❌</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block">Botellas de Shampoo:</span>
                      <span className="font-bold text-slate-850 font-mono">{branding.shampooBottlesCount !== undefined ? branding.shampooBottlesCount : 0} Botellas</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block">Fecha Límite:</span>
                      <span className="font-bold text-slate-850 font-mono">{branding.licenseExpirationDate || 'No registrada'}</span>
                    </div>
                  </div>

                  {/* Informational checklist outlining the mechanism requested by user */}
                  <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-150">
                    <h4 className="font-display font-black text-xs text-slate-500 uppercase tracking-wider">¿Cómo funciona la restricción comercial?</h4>
                    
                    <ul className="space-y-2 text-[11px] text-slate-600 list-none pl-0">
                      <li className="flex items-start gap-2.5">
                        <span className="text-emerald-600 font-bold">🧴 1. Obligación de Consumo:</span>
                        <span>Cada lote de shampoo despachado incluye un código de activación en la guía de despacho para rehabilitar el uso de la aplicación.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="text-emerald-600 font-bold">📊 2. Cubicación de Stock:</span>
                        <span>El sistema calcula el gasto de shampoo según los perros atendidos. Evita que utilicen la agenda digital si cambian de proveedor de insumos.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="text-emerald-600 font-bold">🔓 3. Desbloqueo Fácil:</span>
                        <span>Ingresa tu token en el configurador de marca o haz clic abajo para simular una compra de renovación rápida.</span>
                      </li>
                    </ul>
                  </div>

                  {/* Direct reactivation option inside the barrier block */}
                  <div className="pt-4 border-t border-slate-150 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setAdminSubView('branding')}
                      className="px-4 py-2.5 bg-slate-105 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl text-xs transition-style cursor-pointer flex items-center gap-1.5"
                    >
                      Ir a Configuración de Licencia ⚙️
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const renewed = {
                          ...branding,
                          isSubscriptionActive: true,
                          licenseExpirationDate: '2026-09-30',
                          shampooBottlesCount: 15,
                          shampooLicenseKey: 'RECARGA-AUTO-COMPRA'
                        };
                        setBranding(renewed);
                        localStorage.setItem('tekgroom_branding', JSON.stringify(renewed));
                      }}
                      className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl text-xs transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 hover:scale-102"
                    >
                      <Check className="h-4 w-4" /> Simular Compra de Suministros (Reactivar) 🛒
                    </button>
                  </div>

                </div>
              ) : (
                <>
                  {adminSubView === 'dashboard' && (
                    <AdminDashboard 
                      appointments={appointments}
                      clients={clients}
                      services={services}
                      onNavigateToView={(view) => {
                        if (view === 'portal') setCurrentView('portal');
                        else setAdminSubView(view as any);
                      }}
                      onRestoreData={(data) => {
                        if (data.clients) setClients(data.clients);
                        if (data.appointments) setAppointments(data.appointments);
                        if (data.services) setServices(data.services);
                      }}
                    />
                  )}

                  {adminSubView === 'calendar' && (
                    <AdminCalendar 
                      appointments={appointments}
                      timeBlocks={timeBlocks}
                      clients={clients}
                      services={services}
                      branding={branding}
                      onAddAppointment={handleAddAppointment}
                      onCancelAppointment={handleCancelAppointment}
                      onModifyAppointmentStatus={handleModifyAppointmentStatus}
                      onAddTimeBlock={handleAddTimeBlock}
                      onDeleteTimeBlock={handleDeleteTimeBlock}
                    />
                  )}

                  {adminSubView === 'clients' && (
                    <AdminClients 
                      clients={clients}
                      appointments={appointments}
                      onAddPetToClient={handleAddPetToClient}
                      onModifyPetAlerts={handleModifyPetAlerts}
                      onAddClientWithPet={handleCreateClientWithPet}
                      onAddMonitoringRecord={handleAddMonitoringRecord}
                      onUpdateClient={handleUpdateClient}
                      onUpdatePet={handleUpdatePet}
                    />
                  )}

                  {adminSubView === 'marketing' && (
                    <AdminMarketing 
                      clients={clients}
                      appointments={appointments}
                      services={services}
                      branding={branding}
                    />
                  )}

                  {adminSubView === 'services' && (
                    <AdminServices 
                      services={services}
                      extras={extras}
                      onUpdateServicePrices={handleUpdateServicePrices}
                      onUpdateServiceBuffer={handleUpdateServiceBuffer}
                      onDeleteService={handleDeleteService}
                      onUpdateServiceInfo={handleUpdateServiceInfo}
                      onAddService={handleAddService}
                      onUpdateExtraInfo={handleUpdateExtraInfo}
                      onAddExtra={handleAddExtra}
                      onDeleteExtra={handleDeleteExtra}
                    />
                  )}

                  {adminSubView === 'reminders' && (
                    <AdminReminders 
                      appointments={appointments}
                      clients={clients}
                      services={services}
                      branding={branding}
                      onTriggerSimulatedMobileMessage={handleTriggerSimulatedMobileMessage}
                    />
                  )}

                  {adminSubView === 'branding' && (
                    <AdminBranding
                      branding={branding}
                      onUpdateBranding={setBranding}
                    />
                  )}
                </>
              )}

            </div>

          </div>

        )}

      </main>

      {/* FOOTER GENERAL DECLARATIONS */}
      <footer className="bg-white border-t border-gray-100 py-6 mt-12 text-center text-xs text-gray-400">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 {branding.name} SPA. Reservas 24/7 y Gestión de Peluquería Canina con Presupuesto por Tamaño.</p>
          <p className="text-[10px] text-gray-300 mt-1">Gatillado de recordatorios automáticos por WhatsApp e inasistencias tardías protegidas con políticas de depósito.</p>
        </div>
      </footer>

    </div>
  );
}
