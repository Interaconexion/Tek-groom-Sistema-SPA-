/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Client, Pet, Appointment, Service, SpaBranding, HairType, DogSize } from '../types';
import { 
  Megaphone, 
  Send, 
  Download, 
  Search, 
  Users, 
  Mail, 
  Copy, 
  Check, 
  Sparkles, 
  Calendar, 
  ChevronRight, 
  Scissors, 
  VolumeX, 
  AlertTriangle, 
  Heart,
  TrendingUp,
  Award,
  Filter,
  RefreshCw,
  MessageSquare
} from 'lucide-react';

interface AdminMarketingProps {
  clients: Client[];
  appointments: Appointment[];
  services: Service[];
  branding: SpaBranding;
}

export default function AdminMarketing({
  clients,
  appointments,
  services,
  branding
}: AdminMarketingProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSegment, setSelectedSegment] = useState<'all' | 'star' | 'inactive' | 'new' | 'birthday' | 'mantolargo'>('all');
  const [copiedType, setCopiedType] = useState<'emails' | 'phones' | 'message' | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'campaigns'>('dashboard');
  
  // Selected client for campaign creator
  const [selectedCampaignClientId, setSelectedCampaignClientId] = useState<string | null>(clients[0]?.id || null);
  const [selectedTemplate, setSelectedTemplate] = useState<'reactivation' | 'birthday_promo' | 'manto_maintenance' | 'regular_check' | 'hypoallergenic'>('reactivation');
  const [customDiscount, setCustomDiscount] = useState('15%');

  // Dynamic overridable SPA details & message text for Campaigns (WhatsApp copy)
  const [campaignSpaName, setCampaignSpaName] = useState('');
  const [messageText, setMessageText] = useState('');
  const [prevCompiledText, setPrevCompiledText] = useState('');

  // Helper date parsing (considering current simulated date is 2026-06-19)
  const currentSimulatedDate = new Date('2026-06-19');

  // Compute stats per client
  const clientStats = useMemo(() => {
    return clients.map(client => {
      // Completed appointments for this client
      const completedApts = appointments.filter(a => a.clientId === client.id && a.status === 'completada');
      const allClientApts = appointments.filter(a => a.clientId === client.id);
      
      // Calculate total spend
      const totalSpent = completedApts.reduce((sum, current) => sum + current.price, 0);
      
      // Calculate last visit date
      let lastVisitDate: string | null = null;
      let daysSinceLastVisit: number | null = null;
      
      if (completedApts.length > 0) {
        // Sort by date descending
        const sorted = [...completedApts].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        lastVisitDate = sorted[0].date;
        const diffTime = Math.abs(currentSimulatedDate.getTime() - new Date(lastVisitDate).getTime());
        daysSinceLastVisit = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      }

      // Check if any pet has birthday in June (Month 6)
      const hasBirthdayThisMonth = client.pets.some(pet => {
        if (!pet.birthDate) return false;
        try {
          // birthDate can be YYYY-MM-DD or MM-DD
          const parts = pet.birthDate.split('-');
          const monthPart = parts.length === 3 ? parts[1] : parts[0];
          return parseInt(monthPart, 10) === 6; // June as 6
        } catch (e) {
          return false;
        }
      });

      // Segment Classification
      let segment: 'star' | 'inactive' | 'new' | 'regular' = 'regular';
      if (completedApts.length >= 3) {
        segment = 'star'; // Top spender or recurrent pet fan
      } else if (daysSinceLastVisit !== null && daysSinceLastVisit > 45) {
        segment = 'inactive'; // Lost or at risk of churn
      } else if (completedApts.length <= 1 && allClientApts.some(a => a.status === 'pendiente' || a.status === 'confirmada')) {
        segment = 'new'; // Newly onboarded client / first visit pending/done
      }

      // Check if has long-haired or curly/double-capa pets requiring frequent brushing CRM
      const hasHighBrushingNeeds = client.pets.some(p => p.hairType === 'largo' || p.hairType === 'rizado' || p.hairType === 'doble_capa');

      return {
        client,
        completedCount: completedApts.length,
        totalSpent,
        lastVisitDate,
        daysSinceLastVisit,
        hasBirthdayThisMonth,
        segment,
        hasHighBrushingNeeds
      };
    });
  }, [clients, appointments]);

  // Calculated Segment Counts
  const counts = useMemo(() => {
    return {
      all: clientStats.length,
      star: clientStats.filter(s => s.segment === 'star').length,
      inactive: clientStats.filter(s => s.segment === 'inactive').length,
      new: clientStats.filter(s => s.segment === 'new').length,
      birthday: clientStats.filter(s => s.hasBirthdayThisMonth).length,
      mantolargo: clientStats.filter(s => s.hasHighBrushingNeeds).length,
    };
  }, [clientStats]);

  // Filtrado de Clientes para el listado del dashboard
  const filteredClientStats = useMemo(() => {
    let result = clientStats;

    if (selectedSegment === 'star') {
      result = result.filter(s => s.segment === 'star');
    } else if (selectedSegment === 'inactive') {
      result = result.filter(s => s.segment === 'inactive');
    } else if (selectedSegment === 'new') {
      result = result.filter(s => s.segment === 'new');
    } else if (selectedSegment === 'birthday') {
      result = result.filter(s => s.hasBirthdayThisMonth);
    } else if (selectedSegment === 'mantolargo') {
      result = result.filter(s => s.hasHighBrushingNeeds);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(s => 
        s.client.name.toLowerCase().includes(q) ||
        s.client.phone.includes(q) ||
        s.client.email.toLowerCase().includes(q) ||
        s.client.pets.some(p => p.name.toLowerCase().includes(q) || p.breed.toLowerCase().includes(q))
      );
    }

    return result;
  }, [clientStats, selectedSegment, searchQuery]);

  // Dynamic template text compiling
  const activeCampaignClientStat = useMemo(() => {
    return clientStats.find(s => s.client.id === selectedCampaignClientId) || clientStats[0];
  }, [clientStats, selectedCampaignClientId]);

  const compiledCampaignText = useMemo(() => {
    if (!activeCampaignClientStat) return '';
    const { client } = activeCampaignClientStat;
    const petList = client.pets.map(p => p.name).join(' y ');
    const firstPet = client.pets[0];
    const petSpeciesIcon = firstPet?.species === 'gato' ? '🐱' : '🐶';
    
    // Fallback to official branding.name if campaign-specific SPA name is empty
    const currentName = campaignSpaName.trim() || branding.name;
    const cleanSpaName = currentName.toUpperCase();
    
    // Dynamic website domain mapping
    const rawWebsite = branding.website || 'tekgroom.com';
    const cleanWebsite = rawWebsite.includes('://') ? rawWebsite : `https://${rawWebsite}`;

    const templates = {
      reactivation: `🐾 *HOLA ${client.name.toUpperCase()} - REGALONEA A ${petList.toUpperCase()} EN ${cleanSpaName}* 🧴

Hace más de un mes que ${petList} no pasa por sus sesiones de spa y cuidado estético con nosotros. Alargarse de los tiempos regulares de peluquería y deslanado puede provocar nudos dolorosos o acumulación perjudicial de ácaros.

🎁 *¡Queremos regalarte un ${customDiscount} de DESCUENTO de bienvenida de retorno!*
Válido para agenda durante esta semana.

👇 Reserva su hora respondiendo directamente a este WhatsApp:
📲 *¡Escríbenos de vuelta por aquí mismo para coordinar su cupo!*

¡Dale el cuidado que merece! Te esperamos en ${branding.address}. 💖`,

      birthday_promo: `🎂 *¡FIESTA DE CUMPLEAÑOS CANINO EN ${cleanSpaName}!* 🥳🐾

¡Hola *${client.name}*! Vemos en nuestra bitácora inteligente que tu regalón *${firstPet?.name || 'su consentido'}* está de cumpleaños este mes. 🍰✨

Queremos celebrar su vida y aportarle energía renovada:
🎁 *Regalo de Cumpleaños:* Te dejamos un *${customDiscount} DCTO ESPECIAL* + un accesorio bandana gratis en su sesión de Baño Premium o Corte de Estilo durante todo este mes.

¡Se lo merece por ser tan excelente compañero!
👇 Agenda su sesión de regalo respondiendo de inmediato por aquí:
📲 *¡Reserva por WhatsApp respondiendo directamente a este chat!*

¡Un abrazo de parte de todo el equipo de estilistas caninos! 💖`,

      manto_maintenance: `✂️ *CUIDADO ESPECIAL DE MANTO LARGO Y RIZADO - ${cleanSpaName}* 🐩

Estimado/a *${client.name}*, saludamos fraternalmente a *${petList}*!

Como tutores de mascotas con manto espectacular (tipo ${firstPet?.hairType || 'largo_específico'}), sabemos que el mantenimiento preventivo constante es crítico. Sin deslanados ni hidratación experta cada 3 o 4 semanas, los mantos largos o rizados acumulan suciedad y nudos rebeldes que lastiman su sensible piel.

✨ Agenda hoy su sesión para revitalizar su manto respondiendo a este mensaje:
📲 *¡Escríbenos por aquí para agendar su cita directamente!*

📍 Ubicación: ${branding.address} • Fono consultoría: ${branding.phone}`,

      regular_check: `📅 *CONTROL SANO DE BAÑO & CORTE PERIÓDICO* 🐾

¡Hola *${client.name}*! Esperamos que *${petList}* esté rebosante de salud y diversión.

Agradecemos profundamente tu confianza continua en *${currentName}*. Para conservar su pelaje reluciente y sus uñas cortas a la medida higiénica perfecta, te recomendamos agendar su mantenimiento del mes. Un baño terapeútico preventivo elimina el estrés y protege su hogar de pelecho y alérgenos nocivos.

🕒 Contamos con horas disponibles esta semana con tus estilistas estrella de costumbre.
👇 Elige su horario ideal respondiendo directamente a este chat:
📲 *¡Reserva tu hora respondiendo a este WhatsApp!*`,

      hypoallergenic: `🌿 *SHAMPOO HIPOALERGÉNICO Y CUIDADO DERMATOLÓGICO* 🐾

Estimado/a *${client.name}*, nos preocupamos por la piel delicada de *${petList}*.

En nuestra ficha estética registramos indicaciones sensibles sobre alergias o piel delicada para *${firstPet?.name}*. Queremos recordarte que en *${currentName}* disponemos de fórmulas certificadas hipoalergénicas con extracto de avena y aloe vera orgánica, especial para calmar irritaciones cutáneas y restaurar su manto de forma dócil y fresca.

✨ Agenda tu siguiente baño dermatológico respondiendo por WhatsApp:
📲 *¡Pide tu add-on hipoalergénico respondiendo aquí directamente!*
¡Tu consentido quedará protegido y muy aliviado! 💖`
    };

    return templates[selectedTemplate];
  }, [activeCampaignClientStat, selectedTemplate, customDiscount, branding, campaignSpaName]);

  // Synchronous state state controller to reset edited copy but allow local modifications
  if (compiledCampaignText !== prevCompiledText) {
    setMessageText(compiledCampaignText);
    setPrevCompiledText(compiledCampaignText);
  }

  // Action: copy emails
  const handleCopyEmails = () => {
    const list = filteredClientStats.map(s => s.client.email).filter(Boolean).join(', ');
    navigator.clipboard.writeText(list);
    setCopiedType('emails');
    setTimeout(() => setCopiedType(null), 3000);
  };

  // Action: copy phone list formatted for digital campaign tools
  const handleCopyPhones = () => {
    const list = filteredClientStats.map(s => s.client.phone).filter(Boolean).join(', ');
    navigator.clipboard.writeText(list);
    setCopiedType('phones');
    setTimeout(() => setCopiedType(null), 3000);
  };

  // Action: Export/Download JSON Client Audiences
  const handleExportAudience = () => {
    const dataToExport = filteredClientStats.map(s => ({
      dueño: s.client.name,
      telefono: s.client.phone,
      email: s.client.email,
      segmento: s.segment,
      visitas_completas: s.completedCount,
      total_gastado_clp: s.totalSpent,
      ultimo_baño_fecha: s.lastVisitDate || 'Ninguno',
      mascotas: s.client.pets.map(p => `${p.name} (${p.breed}, ${p.species})`).join(' | ')
    }));

    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(dataToExport, null, 2))}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `audiencia_spa_marketing_${selectedSegment}_2026.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Setup sample segments indicators
  const segmentMetadata = {
    all: { label: 'Todos', desc: 'Base completa de clientes registrados', color: 'bg-slate-100 text-slate-800 border-slate-300' },
    star: { label: 'Clientes Estrella ★', desc: '≥ 3 sesiones exitosas realizadas', color: 'bg-amber-50 text-amber-800 border-amber-300' },
    inactive: { label: 'Inactivos Alerta Churn ⚠️', desc: 'Sin visitas en los últimos 45 días', color: 'bg-rose-50 text-rose-800 border-rose-300' },
    new: { label: 'Nuevos / Primerizos 👍', desc: '1 visita o registrados recientemente', color: 'bg-blue-50 text-blue-800 border-blue-300' },
    birthday: { label: 'Cumpleañeros 🎁', desc: 'Mascotas de cumpleaños este mes', color: 'bg-pink-50 text-pink-800 border-pink-300' },
    mantolargo: { label: 'Manto Estético Complejo ✂️', desc: 'Largo, rizado o doble capa que requiere brushing', color: 'bg-purple-50 text-purple-800 border-purple-300' },
  };

  return (
    <div id="admin-marketing-component" className="space-y-6 text-xs text-left animate-fade-in">
      
      {/* HEADER HERO AREA */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 relative overflow-hidden shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-1 z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-full font-bold text-[10px] uppercase font-mono tracking-wider">
            <Sparkles className="h-3.5 w-3.5" /> Módulo de Inteligencia CRM & WhatsApp Marketing
          </div>
          <h2 className="text-xl font-display font-black leading-tight tracking-tight">Dashboard de Seguimiento a Clientes</h2>
          <p className="text-slate-400 text-xs max-w-xl">
            Monitorea el ciclo de vida de los dueños de mascotas, segmenta audiencias fidelizadas y genera campañas automáticas listas para enviar por WhatsApp para evitar abandonos y nutrir tu marketing digital.
          </p>
        </div>

        <div className="flex gap-2.5 shrink-0 z-10 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`px-4.5 py-2.5 font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'dashboard' 
                ? 'bg-white text-slate-950 shadow-sm' 
                : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300'
            }`}
          >
            <Users className="h-4 w-4" /> Segmentación & Análisis
          </button>
          
          <button
            type="button"
            onClick={() => setActiveTab('campaigns')}
            className={`px-4.5 py-2.5 font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'campaigns' 
                ? 'bg-white text-slate-950 shadow-sm' 
                : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300'
            }`}
          >
            <Megaphone className="h-4 w-4" /> Lanzar Campaña CRM
          </button>
        </div>

        {/* Abstract background decorative circles */}
        <div className="absolute right-0 top-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl -z-0 pointer-events-none" />
      </div>

      {activeTab === 'dashboard' ? (
        <>
          {/* STATS DE SEGMENTOS (BENTO GRID STYLE) */}
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 pt-1">
            
            {/* ALL */}
            <div 
              onClick={() => setSelectedSegment('all')}
              className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                selectedSegment === 'all' 
                  ? 'border-slate-800 bg-slate-900 text-white shadow-md' 
                  : 'bg-white hover:bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-xl">👥</span>
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                  selectedSegment === 'all' ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600'
                }`}>
                  {counts.all}
                </span>
              </div>
              <h4 className="font-extrabold text-[11px] uppercase tracking-wider">Total Clientes</h4>
              <p className={`text-[9.5px] mt-1 ${selectedSegment === 'all' ? 'text-slate-400' : 'text-slate-500'}`}>Contactos en agenda</p>
            </div>

            {/* ESTRELLA */}
            <div 
              onClick={() => setSelectedSegment('star')}
              className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                selectedSegment === 'star' 
                  ? 'border-amber-400 bg-amber-50 shadow-md ring-1 ring-amber-300' 
                  : 'bg-white hover:bg-amber-50/20 border-slate-200'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-xl">⭐️</span>
                <span className="text-[10px] font-mono font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md border border-amber-200">
                  {counts.star}
                </span>
              </div>
              <h4 className="font-extrabold text-[11px] uppercase tracking-wider">Mascotas VIP</h4>
              <p className="text-[9.5px] mt-1 text-slate-500">≥ 3 cortes completados</p>
            </div>

            {/* INACTIVE (AT RISK) */}
            <div 
              onClick={() => setSelectedSegment('inactive')}
              className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                selectedSegment === 'inactive' 
                  ? 'border-rose-400 bg-rose-50 shadow-md ring-1 ring-rose-300' 
                  : 'bg-white hover:bg-rose-50/20 border-slate-200'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-xl">⚠️</span>
                <span className="text-[10px] font-mono font-bold bg-rose-100 text-rose-800 px-2 py-0.5 rounded-md border border-rose-200">
                  {counts.inactive}
                </span>
              </div>
              <h4 className="font-extrabold text-[11px] uppercase tracking-wider">En Churn / At Risk</h4>
              <p className="text-[9.5px] mt-1 text-slate-500">Inactivo &gt; 45 días sin baño</p>
            </div>

            {/* NEW */}
            <div 
              onClick={() => setSelectedSegment('new')}
              className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                selectedSegment === 'new' 
                  ? 'border-blue-400 bg-blue-50 shadow-md ring-1 ring-blue-300' 
                  : 'bg-white hover:bg-blue-50/20 border-slate-200'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-xl">👍</span>
                <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-md border border-blue-200">
                  {counts.new}
                </span>
              </div>
              <h4 className="font-extrabold text-[11px] uppercase tracking-wider">Nuevos Clientes Seeker</h4>
              <p className="text-[9.5px] mt-1 text-slate-500">Primerizas o recién creados</p>
            </div>

            {/* BIRTHDAY */}
            <div 
              onClick={() => setSelectedSegment('birthday')}
              className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                selectedSegment === 'birthday' 
                  ? 'border-pink-400 bg-pink-50 shadow-md ring-1 ring-pink-300' 
                  : 'bg-white hover:bg-pink-50/20 border-slate-200'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-xl">🎁</span>
                <span className="text-[10px] font-mono font-bold bg-pink-100 text-pink-800 px-2 py-0.5 rounded-md border border-pink-200">
                  {counts.birthday}
                </span>
              </div>
              <h4 className="font-extrabold text-[11px] uppercase tracking-wider">Cumpleañeros</h4>
              <p className="text-[9.5px] mt-1 text-slate-500">Cumplen años este mes</p>
            </div>

            {/* MANTO COMPLEJO */}
            <div 
              onClick={() => setSelectedSegment('mantolargo')}
              className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                selectedSegment === 'mantolargo' 
                  ? 'border-purple-400 bg-purple-50 shadow-md ring-1 ring-purple-300' 
                  : 'bg-white hover:bg-purple-50/15 border-slate-200'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-xl">✂️</span>
                <span className="text-[10px] font-mono font-bold bg-purple-100 text-purple-800 px-2 py-0.5 rounded-md border border-purple-200">
                  {counts.mantolargo}
                </span>
              </div>
              <h4 className="font-extrabold text-[11px] uppercase tracking-wider">Manto Delicado</h4>
              <p className="text-[9.5px] mt-1 text-slate-500">Largo/Capa doble (frecuente)</p>
            </div>

          </div>

          {/* DYNAMIC ACTION SUB-BAR FOR MARKETERS */}
          <div className="bg-slate-100 rounded-2xl border border-slate-200 p-4.5 flex flex-col md:flex-row justify-between items-center gap-4">
            
            <div className="text-left space-y-0.5">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Segmento Activo</span>
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-bold font-display text-slate-900 capitalize">
                  {segmentMetadata[selectedSegment].label} ({filteredClientStats.length})
                </h3>
                <span className="text-[10px] text-slate-400">• {segmentMetadata[selectedSegment].desc}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap text-xs">
              <button
                type="button"
                onClick={handleCopyEmails}
                className="px-3.5 py-1.5 bg-white hover:bg-slate-50 border border-slate-250 text-slate-800 font-bold rounded-lg cursor-pointer flex items-center gap-1.5 transition-all"
              >
                {copiedType === 'emails' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" /> ¡Correos Copiados!
                  </>
                ) : (
                  <>
                    <Mail className="h-3.5 w-3.5 text-slate-500" /> Copiar Correos ✉️
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCopyPhones}
                className="px-3.5 py-1.5 bg-white hover:bg-slate-50 border border-slate-250 text-slate-800 font-bold rounded-lg cursor-pointer flex items-center gap-1.5 transition-all"
              >
                {copiedType === 'phones' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" /> ¡Celulares Copiados!
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5 text-slate-500" /> Copiar Fono campañas
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleExportAudience}
                className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 font-black rounded-lg cursor-pointer flex items-center gap-1.5 transition-all"
              >
                <Download className="h-3.5 w-3.5" /> Alimentar Módulo Digital (JSON) 📥
              </button>
            </div>

          </div>

          <div className="grid grid-cols-1 gap-4">
            
            {/* DIRECTORY LISTING STATS */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
              
              <div className="flex justify-between items-center gap-4 flex-wrap pb-2 border-b border-slate-100">
                <h4 className="font-display font-black text-xs text-slate-400 uppercase tracking-widest">Base de Datos de Evolución de Clientes</h4>
                <div className="relative text-xs w-64">
                  <Search className="absolute left-3 top-2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Filtrar dueño, mascota, fono..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full text-[11px] border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:bg-white text-slate-800"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-[10px] uppercase font-mono text-slate-400 tracking-wider">
                      <th className="py-2.5 px-3">Cliente / Dueño</th>
                      <th className="py-2.5 px-3">Mascotas Vinculadas</th>
                      <th className="py-2.5 px-3">Segmentación</th>
                      <th className="py-2.5 px-3 text-right">Evolución Visitas</th>
                      <th className="py-2.5 px-3 text-right">Inversión Total</th>
                      <th className="py-2.5 px-3">Última Sesión</th>
                      <th className="py-2.5 px-3 text-center">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {filteredClientStats.map(({ client, completedCount, totalSpent, lastVisitDate, daysSinceLastVisit, hasBirthdayThisMonth, segment, hasHighBrushingNeeds }) => {
                      
                      // Highlight color classes per customer segment
                      const badgeClasses = {
                        star: 'bg-amber-100 text-amber-900 border border-amber-200',
                        inactive: 'bg-rose-100 text-rose-900 border border-rose-200',
                        new: 'bg-blue-105 bg-blue-100 text-blue-900 border border-blue-200',
                        regular: 'bg-slate-100 text-slate-800 border border-slate-200'
                      }[segment];

                      return (
                        <tr key={client.id} className="hover:bg-slate-50/70 transition-all text-xs">
                          
                          {/* Owner Name and Contacts */}
                          <td className="py-3.5 px-3">
                            <p className="font-bold text-slate-900">{client.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono mt-0.5">{client.phone} • {client.email}</p>
                          </td>

                          {/* Linked pets */}
                          <td className="py-3.5 px-3 max-w-xs">
                            <div className="flex flex-wrap gap-1">
                              {client.pets.map(pet => (
                                <span key={pet.id} className="inline-flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded-md text-[10px] text-slate-650 border border-slate-200/50">
                                  <span>{pet.species === 'gato' ? '🐱' : '🐶'}</span>
                                  <span className="font-bold">{pet.name}</span>
                                  <span className="text-[8.5px] text-slate-400">({pet.breed})</span>
                                </span>
                              ))}
                            </div>
                          </td>

                          {/* Segment Status badges */}
                          <td className="py-3.5 px-3">
                            <div className="flex flex-col gap-1 items-start">
                              <span className={`text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded-md ${badgeClasses}`}>
                                {segment === 'star' ? '🌟 VIP' : segment === 'inactive' ? '⚠️ Churn Risk' : segment === 'new' ? '👍 Prospecto' : '🐩 Regular'}
                              </span>
                              {hasBirthdayThisMonth && (
                                <span className="text-[8.5px] font-extrabold bg-pink-100 text-pink-800 border border-pink-200 px-1.5 py-0.5 rounded-md uppercase">
                                  🎂 CUMPLE ESTE MES
                                </span>
                              )}
                              {hasHighBrushingNeeds && (
                                <span className="text-[8.5px] font-extrabold bg-purple-100 text-purple-800 border border-purple-200 px-1.5 py-0.5 rounded-md uppercase">
                                  ✂️ Requiere Prevención Nudos
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Count of completed appointments */}
                          <td className="py-3.5 px-3 text-right font-mono font-bold text-slate-800">
                            {completedCount} {completedCount === 1 ? 'visita' : 'visitas'}
                          </td>

                          {/* Historical Total spent */}
                          <td className="py-3.5 px-3 text-right font-mono text-slate-900 font-extrabold text-[12px]">
                            ${totalSpent.toLocaleString('es-CL')}
                          </td>

                          {/* Days Since Last completed bath */}
                          <td className="py-3.5 px-3">
                            {lastVisitDate ? (
                              <div>
                                <p className="font-mono text-slate-800">{lastVisitDate}</p>
                                <p className={`text-[9.5px] font-bold mt-0.5 ${
                                  daysSinceLastVisit !== null && daysSinceLastVisit > 45 ? 'text-rose-600' : 'text-slate-400'
                                }`}>
                                  (Hace {daysSinceLastVisit} días)
                                </p>
                              </div>
                            ) : (
                              <span className="text-slate-400 italic">Sin visitas registradas</span>
                            )}
                          </td>

                          {/* Quick Launch campaign */}
                          <td className="py-3.5 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCampaignClientId(client.id);
                                if (segment === 'inactive') {
                                  setSelectedTemplate('reactivation');
                                } else if (hasBirthdayThisMonth) {
                                  setSelectedTemplate('birthday_promo');
                                } else if (hasHighBrushingNeeds) {
                                  setSelectedTemplate('manto_maintenance');
                                } else {
                                  setSelectedTemplate('regular_check');
                                }
                                setActiveTab('campaigns');
                              }}
                              className="px-2.5 py-1 bg-indigo-650 hover:bg-slate-900 border border-indigo-700 text-white font-bold rounded-lg cursor-pointer transition-all text-[10px]"
                            >
                              Preparar Campaña WhatsApp 📲
                            </button>
                          </td>

                        </tr>
                      );
                    })}

                    {filteredClientStats.length === 0 && (
                      <tr>
                        <td colSpan={7} className="text-center py-10 text-slate-400 italic">No hay clientes en este segmento de mercadeo o con los filtros activos.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

            </div>

          </div>
        </>
      ) : (
        /* TAB: CAMPAIGNS GENERATOR */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT: Select client & campaign triggers */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            
            <h3 className="font-display font-black text-xs text-slate-400 uppercase tracking-widest">1. Configurar Campaña Personalizada</h3>
            
            {/* Step A - Client selection */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 uppercase">Seleccionar Target (Mascota / Dueño)</label>
              <select
                id="select-campaign-client"
                value={selectedCampaignClientId || ''}
                onChange={(e) => setSelectedCampaignClientId(e.target.value)}
                className="w-full text-xs border border-slate-200 rounded-xl p-2.5 bg-slate-50/50 cursor-pointer font-sans"
              >
                {clientStats.map(stat => {
                  const petsStr = stat.client.pets.map(p => p.name).join(' & ');
                  const detailString = stat.daysSinceLastVisit 
                    ? `(Inactivo hace ${stat.daysSinceLastVisit} días)` 
                    : stat.completedCount > 0 ? `(${stat.completedCount} visitas)` : '(Sin visitas)';
                  return (
                    <option key={stat.client.id} value={stat.client.id}>
                      🐾 {stat.client.name} - Mascotas: {petsStr} {detailString}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Target specs display */}
            {activeCampaignClientStat && (
              <div className="bg-slate-50 rounded-2xl p-3 border border-slate-150 space-y-1.5 text-[11px]">
                <p className="font-bold text-slate-800">Diagnóstico del Hub Inteligente para este Cliente:</p>
                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                  <div className="bg-white p-1.5 rounded-lg border border-slate-100">
                    <span className="text-slate-400 uppercase block text-[8px]">Inversión Histórica:</span>
                    <span className="font-bold text-slate-700">${activeCampaignClientStat.totalSpent.toLocaleString('es-CL')} CLP</span>
                  </div>
                  <div className="bg-white p-1.5 rounded-lg border border-slate-100">
                    <span className="text-slate-400 uppercase block text-[8px]">Peluquerías Realizadas:</span>
                    <span className="font-bold text-slate-700">{activeCampaignClientStat.completedCount} completadas</span>
                  </div>
                  <div className="bg-white p-1.5 rounded-lg border border-slate-100">
                    <span className="text-slate-400 uppercase block text-[8px]">Días Inactivo:</span>
                    <span className="font-bold text-slate-700">
                      {activeCampaignClientStat.daysSinceLastVisit !== null ? `${activeCampaignClientStat.daysSinceLastVisit} días` : 'Ninguna visita'}
                    </span>
                  </div>
                  <div className="bg-white p-1.5 rounded-lg border border-slate-100">
                    <span className="text-slate-400 uppercase block text-[8px]">Tipo de Manto:</span>
                    <span className="font-bold text-slate-700">
                      {activeCampaignClientStat.client.pets[0]?.hairType || 'No especificado'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Step B - Choose template type */}
            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-slate-500 uppercase">Elegir Plantilla de Fidelización Marketing</label>
              
              <div className="space-y-1.5">
                {[
                  { id: 'reactivation', label: 'Recuperar Dormidos / Anti Churn', desc: 'Para mascotas con > 30 días de inactividad' },
                  { id: 'birthday_promo', label: 'Especial de Cumpleaños (Pet Promo)', desc: 'Envía saludos de cumple para fidelizar y descontar' },
                  { id: 'manto_maintenance', label: 'Cuidado y Brushing de Manto Especialized', desc: 'Recomendado para perros con mantos complejos largos o rizados' },
                  { id: 'regular_check', label: 'Control Mensual Higiénico de Rutina', desc: 'Invitación sana de mantenimiento preventivo mensual' },
                  { id: 'hypoallergenic', label: 'Dermatología Hipoalergénica Especial', desc: 'Promociona baños terapéuticos para mascotas con sensibilidad cutánea' }
                ].map(opt => (
                  <label 
                    key={opt.id}
                    className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-all text-xs ${
                      selectedTemplate === opt.id 
                        ? 'border-indigo-600 bg-indigo-50/50 font-bold' 
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="campaign-template-select"
                      value={opt.id}
                      checked={selectedTemplate === opt.id}
                      onChange={() => setSelectedTemplate(opt.id as any)}
                      className="mt-0.5 accent-indigo-650 cursor-pointer"
                    />
                    <div>
                      <p className="text-slate-800 text-[11px] leading-tight">{opt.label}</p>
                      <p className="text-[9.5px] text-slate-400 mt-0.5 font-normal">{opt.desc}</p>
                    </div>
                  </label>
                ))}
              </div>

            </div>

             {/* Variable Adjustment - discount */}
            {(selectedTemplate === 'reactivation' || selectedTemplate === 'birthday_promo') && (
              <div className="space-y-1.5 bg-indigo-50/20 border border-indigo-100 p-3 rounded-2xl">
                <label className="block text-[10px] font-bold text-indigo-950 uppercase tracking-wide">Porcentaje de Estímulo / Descuento</label>
                <div className="flex gap-2">
                  {['10%', '15%', '20%', 'Spa gratis en la colita', 'Cortauñas gratis'].map(disc => (
                    <button
                      key={disc}
                      type="button"
                      onClick={() => setCustomDiscount(disc)}
                      className={`px-2.5 py-1 text-[10px] font-bold border rounded-lg cursor-pointer transition-all ${
                        customDiscount === disc 
                          ? 'bg-indigo-650 border-indigo-650 text-white shadow-xs' 
                          : 'bg-white border-slate-200 hover:bg-indigo-50 text-slate-650'
                      }`}
                    >
                      {disc}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Custom SPA Name Modifier for Campaign templates */}
            <div className="space-y-2 bg-slate-50 border border-slate-150 p-4 rounded-2xl">
              <div className="flex justify-between items-center">
                <label className="block text-[10px] font-bold text-slate-500 uppercase">🏷️ Nombre del SPA en WhatsApp</label>
                {campaignSpaName && (
                  <button
                    type="button"
                    onClick={() => setCampaignSpaName('')}
                    className="text-[9px] text-indigo-600 hover:underline font-bold cursor-pointer"
                  >
                    Restablecer
                  </button>
                )}
              </div>
              <input
                type="text"
                value={campaignSpaName}
                onChange={(e) => setCampaignSpaName(e.target.value)}
                placeholder={`Mismo del local: "${branding.name}"`}
                className="w-full text-xs font-semibold border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-450 bg-white"
              />
              <p className="text-[9px] text-slate-400 leading-normal">
                Permite cambiar el nombre del SPA para esta campaña específica. Si lo dejas vacío, usa la configuración de marca oficial.
              </p>
            </div>

          </div>

          {/* RIGHT: Live device simulator compile and launch buttons */}
          <div className="lg:col-span-7 space-y-4">
            
            <h3 className="font-display font-black text-xs text-slate-400 uppercase tracking-widest">2. Vista Previa de la Campaña en WhatsApp</h3>

            <div className="bg-slate-200 p-8 rounded-3xl border border-slate-350 min-h-[380px] flex items-center justify-center relative overflow-hidden shadow-inner">
              
              {/* Simulator shell mock */}
              <div className="bg-slate-900 w-full max-w-sm rounded-[32px] overflow-hidden border-4 border-slate-800 shadow-2xl flex flex-col relative aspect-[9/16] max-h-[580px]">
                
                {/* Simulated Notch */}
                <div className="bg-slate-900 h-6 flex justify-center items-center relative gap-1 shrink-0 z-10 select-none">
                  <div className="w-20 h-3.5 bg-black rounded-b-xl" />
                  <span className="absolute right-6 text-[8px] text-white/80 font-mono">15:58 📶 🔋</span>
                </div>

                {/* WhatsApp Chat header */}
                <div className="bg-[#075e54] text-white p-3 shrink-0 flex items-center gap-3 select-none">
                  <div className="h-8 w-8 bg-teal-800/80 rounded-full flex items-center justify-center font-bold font-mono text-xs">
                    {(campaignSpaName.trim() || branding.name).substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h5 className="font-bold text-xs truncate max-w-[150px]">{campaignSpaName.trim() || branding.name}</h5>
                    <p className="text-[9px] text-emerald-300">En línea (Peluquería Canina)</p>
                  </div>
                </div>

                {/* Chat window body */}
                <div className="flex-1 bg-[#ece5dd] p-3 overflow-y-auto space-y-3 flex flex-col justify-end">
                  
                  {/* Chat speech bubble */}
                  <div className="bg-white rounded-2xl rounded-tr-none p-3.5 shadow-sm max-w-[85%] self-end relative border border-emerald-100/40 text-[10.5px] leading-relaxed text-slate-810 font-sans break-words text-left">
                    
                    <div className="whitespace-pre-line text-slate-800 font-sans">
                      {messageText}
                    </div>

                    {/* Speech bubble tail */}
                    <div className="absolute right-[-6px] top-0 w-3 h-3 bg-white border-t border-r border-[#ece5dd] transform rotate-45" />
                    
                    <p className="text-[8px] text-right text-slate-400 font-mono mt-1.5">15:58 ✓✓</p>
                  </div>

                </div>

                {/* Phone Bottom layout */}
                <div className="bg-slate-100 p-2 shrink-0 flex items-center gap-1.5 select-none text-[11px] text-slate-400">
                  <span className="mx-2 truncate">Teclado de envío...</span>
                </div>

              </div>

            </div>

            {/* Live Message Text Editor block for extreme personalization */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3 shadow-xs">
              <div className="flex justify-between items-center text-left">
                <div>
                  <h4 className="font-display font-black text-xs text-slate-500 uppercase tracking-widest">📝 Editor en Vivo del Mensaje a Enviar</h4>
                  <p className="text-[9px] text-slate-400">Puedes modificar cualquier parte del texto del mensaje antes de enviarlo por WhatsApp.</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMessageText(compiledCampaignText);
                  }}
                  className="px-2.5 py-1 text-[9.5px] text-indigo-650 bg-indigo-50 hover:bg-indigo-100 font-bold border border-indigo-200 rounded-lg cursor-pointer transition-all flex items-center gap-1"
                  title="Restaurar el texto generado por la plantilla"
                >
                  <RefreshCw className="h-3 w-3" /> Revertir Cambios
                </button>
              </div>
              <textarea
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                rows={9}
                className="w-full text-xs font-sans border border-slate-200 rounded-xl p-3.5 bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-indigo-400 leading-normal text-slate-800"
                placeholder="Escribe el mensaje de WhatsApp..."
              />
            </div>

            {/* WhatsApp triggering CTA buttons */}
            {activeCampaignClientStat && (
              <div className="flex justify-end gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(messageText);
                    setCopiedType('message');
                    setTimeout(() => setCopiedType(null), 3000);
                  }}
                  className="px-5 py-3 bg-white hover:bg-slate-50 text-slate-800 font-semibold rounded-2xl cursor-pointer border border-slate-200 hover:border-slate-350 transition-all flex items-center gap-2 text-xs"
                >
                  {copiedType === 'message' ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600" /> ¡Texto Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-slate-500" /> Copiar Mensaje 📋
                    </>
                  )}
                </button>

                <a
                  href={`https://api.whatsapp.com/send?phone=${activeCampaignClientStat.client.phone.replace(/\D/g, '')}&text=${encodeURIComponent(messageText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-2xl shadow-md cursor-pointer transition-all flex items-center gap-2 text-xs hover:scale-102"
                >
                  <MessageSquare className="h-4.5 w-4.5" /> Enviar Directo por WhatsApp de Dueño 🚀
                </a>
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
}
