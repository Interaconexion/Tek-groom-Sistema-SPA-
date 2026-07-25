/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Client, Service, ExtraAddon, Appointment, TimeBlock } from '../types';

export const INITIAL_SERVICES: Service[] = [
  {
    id: 's-bath',
    name: 'Baño Spa Termal',
    description: 'Bañoterapia con agua templada ozonizada, shampoo hipoalergénico de alta nutrición, secado manual con soplador de bajo ruido, cepillado profundo, limpieza de oídos y perfume frutal premium.',
    category: 'baño',
    durationMin: {
      pequeño: 45,
      mediano: 60,
      grande: 90,
      gigante: 120,
    },
    priceMap: {
      pequeño: 25000,
      mediano: 35000,
      grande: 48000,
      gigante: 65000,
    },
    bufferMin: 15, // 15 mins buffer setup/cleaning
    shampooYieldMl: {
      pequeño: 50,
      mediano: 100,
      grande: 180,
      gigante: 250,
    }
  },
  {
    id: 's-cut',
    name: 'Corte de Pelo Estilizado & Baño',
    description: 'Incluye Baño Spa Termal más corte de pelo con máquina y tijera según estándar de la raza o requerimiento del cliente. Detallado higiénico completo.',
    category: 'corta',
    durationMin: {
      pequeño: 75,
      mediano: 90,
      grande: 120,
      gigante: 150,
    },
    priceMap: {
      pequeño: 35000,
      mediano: 48000,
      grande: 62000,
      gigante: 85000,
    },
    bufferMin: 20, // 20 mins buffer
    shampooYieldMl: {
      pequeño: 50,
      mediano: 100,
      grande: 180,
      gigante: 250,
    }
  },
  {
    id: 's-groom',
    name: 'Grooming Completo TEK Premium',
    description: 'El servicio estrella de spa. Baño spa de ozono, mascarilla de keratina repolarizadora profunda, corte estilizado de fantasía, corte de uñas con limado láser, exfoliación de almohadillas con bálsamo hidratante orgánica y cepillado dental.',
    category: 'grooming_completo',
    durationMin: {
      pequeño: 100,
      mediano: 120,
      grande: 160,
      gigante: 200,
    },
    priceMap: {
      pequeño: 55000,
      mediano: 70000,
      grande: 95000,
      gigante: 125000,
    },
    bufferMin: 25,
    shampooYieldMl: {
      pequeño: 70,
      mediano: 130,
      grande: 210,
      gigante: 300,
    }
  }
];

export const INITIAL_EXTRAS: ExtraAddon[] = [
  {
    id: 'e-teeth',
    name: 'Cepillado de Dientes con Spray de Ozono',
    price: 6000,
    durationMin: 10,
    description: 'Elimina bacterias, refresca el aliento y remueve sarro blando con cepillo de cerdas ultrasuaves.'
  },
  {
    id: 'e-nails',
    name: 'Corte de Uñas con Lima Diamante',
    price: 8000,
    durationMin: 15,
    description: 'Corte higiénico seguido de un pulido con torno de baja velocidad para evitar bordes afilados.'
  },
  {
    id: 'e-keratina',
    name: 'Tratamiento de Keratina Hidratante Profunda',
    price: 12000,
    durationMin: 15,
    description: 'Ideal para mantos largos, deshidratados o con nudos. Aporta brillo sedoso extremo.'
  },
  {
    id: 'e-glándulas',
    name: 'Drenaje de Glándulas Anal y Baño Antiséptico',
    price: 7000,
    durationMin: 10,
    description: 'Drenaje clínico asistido y aspersión de loción protectora de pH balanceado.'
  },
  {
    id: 'e-pads',
    name: 'Bálsamo Regenerador de Almohadillas & Nariz',
    price: 5000,
    durationMin: 5,
    description: 'Aplicación de cera natural de abeja y coco para sanar grietas producidas por el asfalto caliente.'
  }
];

export const INITIAL_CLIENTS: Client[] = [
  {
    id: 'c-1',
    name: 'Mariana Silva',
    phone: '+56 9 8472 2911',
    email: 'mariana.silva@outlook.com',
    pets: [
      {
        id: 'p-1',
        name: 'Toby',
        breed: 'Poodle Toy',
        size: 'pequeño',
        hairType: 'rizado',
        weight: 3.8,
        behaviorAlerts: ['Nervioso con secador de alta potencia', 'Inquieto al cortar uñas'],
        notes: 'Tiene la piel sensible, usar siempre agua templada y shampoo hipoalergénico.',
        ownerId: 'c-1',
        birthDate: '2021-06-19'
      },
      {
        id: 'p-2',
        name: 'Mochi',
        breed: 'Malteado',
        size: 'pequeño',
        hairType: 'largo',
        weight: 4.5,
        behaviorAlerts: [],
        notes: 'Muy amigable, le gusta que le cepillen el lomo.',
        ownerId: 'c-1',
        birthDate: '2022-04-05'
      }
    ]
  },
  {
    id: 'c-2',
    name: 'Roberto Gómez',
    phone: '+56 9 7226 5014',
    email: 'roberto.g@gmail.com',
    pets: [
      {
        id: 'p-3',
        name: 'Rocco',
        breed: 'Golden Retriever',
        size: 'grande',
        hairType: 'doble_capa',
        weight: 32.5,
        behaviorAlerts: ['Reactivo a otros perros machos', 'Se cansa de estar parado mucho rato'],
        notes: 'Sufre del calor. Retirar abundante subpelo durante el cepillado higiénico.',
        ownerId: 'c-2',
        birthDate: '2019-12-11'
      }
    ]
  },
  {
    id: 'c-3',
    name: 'Carolina Fuentes',
    phone: '+56 9 5554 1102',
    email: 'caro_fuentes@vtr.net',
    pets: [
      {
        id: 'p-4',
        name: 'Luna',
        breed: 'Pomerania',
        size: 'pequeño',
        hairType: 'doble_capa',
        weight: 3.1,
        behaviorAlerts: ['Nerviosa con ruidos fuertes súbitos'],
        notes: 'No cortar el pelo muy corto (peligro de alopecia por rapado). Cepillar doble capa con suavidad.',
        ownerId: 'c-3',
        birthDate: '2023-06-18'
      },
      {
        id: 'p-5',
        name: 'Goliath',
        breed: 'San Bernardo',
        size: 'gigante',
        hairType: 'largo',
        weight: 62.0,
        behaviorAlerts: ['Pesado de manejar', 'Baba abundante'],
        notes: 'Requiere dos personas para subir a la tina de spa. Muy noble.',
        ownerId: 'c-3',
        birthDate: '2020-03-14'
      }
    ]
  },
  {
    id: 'c-4',
    name: 'Andrés Morales',
    phone: '+56 9 6311 9884',
    email: 'amorales@clight.cl',
    pets: [
      {
        id: 'p-6',
        name: 'Bruno',
        breed: 'Bulldog Francés',
        size: 'mediano',
        hairType: 'corto',
        weight: 12.2,
        behaviorAlerts: ['Dificultad respiratoria si se estresa mucho', 'Se rasca constantemente'],
        notes: 'Limpiar muy bien los pliegues de la cara. Secar completamente húmedo entre pliegues.',
        ownerId: 'c-4',
        birthDate: '2024-06-25'
      }
    ]
  },
  {
    id: 'c-5',
    name: 'Sofía Valenzuela',
    phone: '+56 9 4118 7002',
    email: 'sofia.v@gmail.com',
    pets: [
      {
        id: 'p-7',
        name: 'Simba',
        breed: 'Siamés',
        size: 'pequeño',
        hairType: 'corto',
        weight: 4.2,
        species: 'gato',
        behaviorAlerts: ['Asustadizo', 'Maúlla constante durante el secado'],
        notes: 'Le encanta que le acaricien detrás de las orejas. El baño debe ser rápido para evitar estresarlo.',
        ownerId: 'c-5',
        birthDate: '2022-08-30'
      }
    ]
  }
];

// Let's seed some appointments.
// We'll calculate the dates based on current day (2026-06-18) to show a rich active schedule!
// Let's create appointments for today, yesterday, and the next few days.
export const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-1',
    clientId: 'c-1',
    petId: 'p-1',
    serviceId: 's-cut',
    date: '2026-06-18', // Today
    time: '09:00',
    duration: 90, // Base 75min + extras 15min (e-nails)
    bufferTime: 20,
    price: 43000, // 35000 base + 8000 extras
    depositCharged: 15000,
    status: 'completada',
    paymentStatus: 'pagado_total',
    paymentMethod: 'tarjeta',
    notes: 'Toby estuvo un poco ansioso en las patitas pero logramos cortar sus uñas. El corte quedó hermoso.',
    extras: ['e-nails'],
    tip: 5000,
    groomerName: 'Carlos Pérez'
  },
  {
    id: 'apt-2',
    clientId: 'c-2',
    petId: 'p-3',
    serviceId: 's-bath',
    date: '2026-06-18', // Today
    time: '11:00',
    duration: 100, // Base 90min + extra 10min (e-teeth)
    bufferTime: 15,
    price: 54000, // 48000 base + 6000 extras
    depositCharged: 20000,
    status: 'confirmada',
    paymentStatus: 'depositado',
    paymentMethod: 'online',
    notes: 'Recuerda aislarlo de otros machos en la sala de espera.',
    extras: ['e-teeth'],
    tip: 0,
    groomerName: 'Andrea Soto'
  },
  {
    id: 'apt-3',
    clientId: 'c-3',
    petId: 'p-4',
    serviceId: 's-groom',
    date: '2026-06-18', // Today
    time: '14:00',
    duration: 120, // Base 100min + extra 15min + 5min (120min rounded)
    bufferTime: 25,
    price: 72000, // 55000 base + 12000 (keratina) + 5000 (pads)
    depositCharged: 30000,
    status: 'pendiente',
    paymentStatus: 'depositado',
    paymentMethod: 'online',
    notes: 'Traer su mantita favorita para el secado.',
    extras: ['e-keratina', 'e-pads'],
    tip: 6000,
    groomerName: 'Carlos Pérez'
  },
  {
    id: 'apt-4',
    clientId: 'c-4',
    petId: 'p-6',
    serviceId: 's-bath',
    date: '2026-06-19', // Tomorrow
    time: '10:00',
    duration: 70, // Base 60min + extra 10min (e-glándulas)
    bufferTime: 15,
    price: 42000, // 35000 base + 7000 extras
    depositCharged: 15000,
    status: 'confirmada',
    paymentStatus: 'depositado',
    paymentMethod: 'transferencia',
    notes: 'Monitorear respiración.',
    extras: ['e-glándulas'],
    tip: 0,
    groomerName: 'Andrea Soto'
  },
  {
    id: 'apt-5',
    clientId: 'c-3',
    petId: 'p-5',
    serviceId: 's-bath',
    date: '2026-06-19', // Tomorrow
    time: '12:00',
    duration: 135, // Base 120 + 15 (e-nails)
    bufferTime: 15,
    price: 73000, // 65000 base + 8000 extras
    depositCharged: 25000,
    status: 'confirmada',
    paymentStatus: 'depositado',
    paymentMethod: 'online',
    extras: ['e-nails'],
    tip: 8000,
    groomerName: 'Mateo Rivas'
  }
];

export const INITIAL_TIMEBLOCKS: TimeBlock[] = [
  {
    id: 'tb-1',
    date: '2026-06-18',
    startTime: '13:00',
    endTime: '13:45',
    reason: 'Sanitización profunda de tinas terapéuticas y almuerzo de personal'
  },
  {
    id: 'tb-2',
    date: '2026-06-19',
    startTime: '14:00',
    endTime: '14:30',
    reason: 'Calibración técnica de sopladores térmicos de bajo ruido'
  }
];

export const GROOMERS = ['Carlos Pérez', 'Andrea Soto', 'Mateo Rivas'];
export const CANCELLATION_POLICY_FEE = 10000; // CLP o unidades monetarias para inasistencia tardía
export const MIN_DEPOSIT_PERCENT = 30; // 30% of total as minimum deposit
