/**
 * Utility for Google Sheets & Google Drive backup and restore.
 * Provides functions for authenticating with Google, creating/populating a spreadsheet,
 * and listing/importing data from existing backups in Drive.
 */

import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { Client, Appointment, Service, Pet } from '../types';

// Reuse app if already initialized
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/spreadsheets');
provider.addScope('https://www.googleapis.com/auth/drive.file');

let cachedAccessToken: string | null = null;
let cachedUser: User | null = null;

export const getCachedToken = () => cachedAccessToken;
export const getCachedUser = () => cachedUser;

export const initGoogleAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user && cachedAccessToken) {
      cachedUser = user;
      if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
    } else {
      cachedUser = null;
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('No se pudo obtener el token de acceso de Google');
    }
    cachedAccessToken = credential.accessToken;
    cachedUser = result.user;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('Error al iniciar sesión con Google:', error);
    throw error;
  }
};

export const logoutGoogle = async () => {
  await auth.signOut();
  cachedAccessToken = null;
  cachedUser = null;
};

// Spreadsheet interfaces
interface BackupData {
  clients: Client[];
  appointments: Appointment[];
  services: Service[];
}

export const createAndPopulateSpreadsheet = async (
  accessToken: string,
  data: BackupData
): Promise<string> => {
  const dateStr = new Date().toLocaleDateString('es-CL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  // 1. Create the spreadsheet
  const createResponse = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      properties: {
        title: `Respaldo TEK GROOM - ${dateStr}`
      },
      sheets: [
        { properties: { title: 'Clientes' } },
        { properties: { title: 'Mascotas' } },
        { properties: { title: 'Reservas e Historial' } },
        { properties: { title: 'Servicios Disponibles' } }
      ]
    })
  });

  if (!createResponse.ok) {
    const errorData = await createResponse.json();
    throw new Error(errorData.error?.message || 'Error al crear la hoja de cálculo');
  }

  const spreadsheet = await createResponse.json();
  const spreadsheetId = spreadsheet.spreadsheetId;
  const spreadsheetUrl = spreadsheet.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;

  // 2. Prepare spreadsheet values
  // A. Clientes values
  const clientsRowHeaders = ['ID Cliente', 'Nombre Cliente', 'WhatsApp/Celular', 'Email', 'Cant. Mascotas Registradas'];
  const clientsValues = [
    clientsRowHeaders,
    ...data.clients.map(c => [
      c.id,
      c.name,
      c.phone || 'Sin WhatsApp',
      c.email || 'Sin Email',
      c.pets.length
    ])
  ];

  // B. Mascotas values
  const petsRowHeaders = ['ID Mascota', 'ID Dueño', 'Nombre Dueño', 'Especie', 'Nombre Mascota', 'Raza Canina/Felina', 'Tamaño', 'Peso (kg)', 'Manto / Tipo Pelo', 'Alertas de Conducta', 'Notas Clínicas/Estéticas'];
  const petsValues = [
    petsRowHeaders,
    ...data.clients.flatMap(c => 
      c.pets.map(p => [
        p.id,
        c.id,
        c.name,
        p.species || 'perro',
        p.name,
        p.breed,
        p.size || 'mediano',
        p.weight,
        p.hairType || 'corto',
        p.behaviorAlerts.join(', ') || 'Ninguna',
        p.notes || '-'
      ])
    )
  ];

  // C. Reservas e Historial (With all precise relations at the end)
  const appointmentsRowHeaders = [
    'ID Cita', 'Fecha', 'Hora', 'Nombre Dueño', 'Nombre Mascota', 'Especie',
    'Servicio Contratado', 'Estado de la Cita', 'Estado de Pago', 'Precio Total ($)', 'Abono/Anticipo ($)', 'Saldo Pendiente ($)',
    'Estilista Asignado', 'Opiniones/Notas Estilista', 'Propina ($)',
    'ID Cliente', 'ID Mascota', 'ID Servicio', 'Método de Pago', 'Duración (min)', 'Buffer (min)', 'IDs de Extras'
  ];
  const appointmentsValues = [
    appointmentsRowHeaders,
    ...data.appointments.map(apt => {
      const client = data.clients.find(c => c.id === apt.clientId);
      const pet = client?.pets.find(p => p.id === apt.petId);
      const service = data.services.find(s => s.id === apt.serviceId);
      
      const price = apt.price || 0;
      const deposit = apt.depositCharged || 0;
      const balance = price - deposit;
      
      return [
        apt.id,
        apt.date,
        apt.time,
        client?.name || 'Cliente manual',
        pet?.name || 'Mascota manual',
        pet?.species || 'perro',
        service?.name || 'Servicio de Spa',
        apt.status,
        apt.paymentStatus || 'pendiente',
        price,
        deposit,
        balance,
        apt.groomerName || 'Cualquiera',
        apt.notes || '-',
        apt.tip || 0,
        apt.clientId,
        apt.petId,
        apt.serviceId,
        apt.paymentMethod || 'transferencia',
        apt.duration || 60,
        apt.bufferTime || 15,
        apt.extras.join(', ') || ''
      ];
    })
  ];

  // D. Servicios disponibles (full detail sizes columns)
  const servicesRowHeaders = [
    'ID Servicio', 'Nombre del Servicio', 'Descripción', 'Categoría',
    'Precio Pequeño ($)', 'Precio Mediano ($)', 'Precio Grande ($)', 'Precio Gigante ($)',
    'Duración Pequeño (min)', 'Duración Mediano (min)', 'Duración Grande (min)', 'Duración Gigante (min)',
    'Tiempo Buffer (min)',
    'Shampoo Pequeño (ml)', 'Shampoo Mediano (ml)', 'Shampoo Grande (ml)', 'Shampoo Gigante (ml)'
  ];
  const servicesValues = [
    servicesRowHeaders,
    ...data.services.map(s => [
      s.id,
      s.name,
      s.description,
      s.category,
      s.priceMap.pequeño || 0,
      s.priceMap.mediano || 0,
      s.priceMap.grande || 0,
      s.priceMap.gigante || 0,
      s.durationMin.pequeño || 0,
      s.durationMin.mediano || 0,
      s.durationMin.grande || 0,
      s.durationMin.gigante || 0,
      s.bufferMin || 15,
      s.shampooYieldMl?.pequeño || 0,
      s.shampooYieldMl?.mediano || 0,
      s.shampooYieldMl?.grande || 0,
      s.shampooYieldMl?.gigante || 0
    ])
  ];

  // 3. Batch Update spreadsheet values
  const updateResponse = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      valueInputOption: 'RAW',
      data: [
        { range: 'Clientes!A1', values: clientsValues },
        { range: 'Mascotas!A1', values: petsValues },
        { range: 'Reservas e Historial!A1', values: appointmentsValues },
        { range: 'Servicios Disponibles!A1', values: servicesValues }
      ]
    })
  });

  if (!updateResponse.ok) {
    const errorData = await updateResponse.json();
    throw new Error(errorData.error?.message || 'Error al poblar datos en la hoja de cálculo');
  }

  // Formatting headers through batchUpdate
  try {
    const sheetIds = spreadsheet.sheets.map((s: any) => s.properties.sheetId);
    
    const requests = sheetIds.map((id: number) => ({
      repeatCell: {
        range: {
          sheetId: id,
          startRowIndex: 0,
          endRowIndex: 1,
          startColumnIndex: 0,
          endColumnIndex: 25
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: { red: 0.92, green: 0.94, blue: 0.99 }, // Indigo tint
            textFormat: {
              bold: true,
              fontSize: 10,
              fontFamily: 'Arial',
              foregroundColor: { red: 0.1, green: 0.1, blue: 0.3 }
            }
          }
        },
        fields: 'userEnteredFormat(backgroundColor,textFormat)'
      }
    }));

    await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}:batchUpdate`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ requests })
    });
  } catch (e) {
    console.warn('Omitiendo el formateo estético de la planilla:', e);
  }

  // Limpieza automática: mantener solo los 3 respaldos más recientes en Drive
  try {
    await cleanupOldBackups(accessToken, spreadsheetId);
  } catch (cleanErr) {
    console.error('Error al realizar la limpieza automática de copias de respaldo:', cleanErr);
  }

  return spreadsheetUrl;
};

/**
 * Elimina un archivo específico de Google Drive usando su ID.
 * Requiere el scope https://www.googleapis.com/auth/drive.file y que el archivo haya sido creado por la app.
 */
export const deleteFileFromDrive = async (accessToken: string, fileId: string): Promise<void> => {
  try {
    const url = `https://www.googleapis.com/drive/v3/files/${fileId}`;
    const response = await fetch(url, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.warn(`No se pudo eliminar el archivo ${fileId} de Google Drive:`, errorData);
    } else {
      console.log(`Archivo de respaldo antiguo con ID ${fileId} eliminado exitosamente para ahorrar espacio.`);
    }
  } catch (error) {
    console.error(`Error al intentar eliminar el archivo ${fileId} de Drive:`, error);
  }
};

/**
 * Busca todos los respaldos existentes en Google Drive y elimina los más antiguos,
 * garantizando que solo permanezcan las 3 copias más recientes.
 */
export const cleanupOldBackups = async (
  accessToken: string,
  newSpreadsheetId?: string
): Promise<void> => {
  try {
    let backupsList = await listBackupsInDrive(accessToken);

    // Asegurar que la nueva planilla de respaldo se considere como la más reciente si aún no está indexada en el query de Drive
    if (newSpreadsheetId && !backupsList.some(b => b.id === newSpreadsheetId)) {
      backupsList = [
        { 
          id: newSpreadsheetId, 
          name: 'Respaldo TEK GROOM (Nuevo)', 
          webViewLink: '', 
          modifiedTime: new Date().toISOString() 
        },
        ...backupsList
      ];
    }

    // Filtrar IDs duplicados por seguridad
    const seen = new Set<string>();
    const uniqueBackups = backupsList.filter(b => {
      if (seen.has(b.id)) return false;
      seen.add(b.id);
      return true;
    });

    // Si hay más de 3 copias de respaldo, eliminar las excedentes (de la cuarta en adelante)
    if (uniqueBackups.length > 3) {
      const extraBackups = uniqueBackups.slice(3);
      console.log(`Se detectaron ${uniqueBackups.length} respaldos. Eliminando las ${extraBackups.length} copias más antiguas...`);
      for (const oldBackup of extraBackups) {
        // No borrar si por alguna razón no tiene ID
        if (oldBackup.id) {
          await deleteFileFromDrive(accessToken, oldBackup.id);
        }
      }
    }
  } catch (err) {
    console.error('Error durante el proceso de limpieza de respaldos antiguos en Google Drive:', err);
  }
};

// --- Google Drive Backup Discovery & Restore Operations ---

export interface DriveBackupFile {
  id: string;
  name: string;
  webViewLink: string;
  modifiedTime: string;
}

export const listBackupsInDrive = async (accessToken: string): Promise<DriveBackupFile[]> => {
  const query = encodeURIComponent("mimeType='application/vnd.google-apps.spreadsheet' and name contains 'Respaldo TEK GROOM' and trashed = false");
  const url = `https://www.googleapis.com/drive/v3/files?q=${query}&orderBy=modifiedTime+desc&fields=files(id,name,webViewLink,modifiedTime)&pageSize=15`;
  
  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${accessToken}`
    }
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error?.message || 'No se pudieron listar los respaldos de Google Drive');
  }

  const data = await response.json();
  return data.files || [];
};

export interface ImportedData {
  clients: Client[];
  appointments: Appointment[];
  services: Service[];
}

export const fetchSpreadsheetData = async (accessToken: string, spreadsheetId: string) => {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchGet?ranges=Clientes!A2:E&ranges=Mascotas!A2:K&ranges=Reservas%20e%20Historial!A2:V&ranges=Servicios%20Disponibles!A2:Q`;
  
  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${accessToken}`
    }
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error?.message || 'No se pudo leer la información de la planilla seleccionada');
  }

  const data = await response.json();
  const valueRanges = data.valueRanges || [];
  
  return {
    clientsRange: valueRanges[0]?.values || [],
    petsRange: valueRanges[1]?.values || [],
    appointmentsRange: valueRanges[2]?.values || [],
    servicesRange: valueRanges[3]?.values || []
  };
};

export const restoreFromSpreadsheet = async (
  accessToken: string,
  spreadsheetId: string
): Promise<ImportedData> => {
  const { clientsRange, petsRange, appointmentsRange, servicesRange } = await fetchSpreadsheetData(accessToken, spreadsheetId);

  // 1. Clientes
  const clientsList: Client[] = clientsRange.map((row: any) => {
    const id = row[0] || `c-${Math.random().toString(36).substr(2, 9)}`;
    const name = row[1] || 'Sin Nombre';
    const phone = row[2] === 'Sin WhatsApp' ? '' : (row[2] || '');
    const email = row[3] === 'Sin Email' ? '' : (row[3] || '');
    return {
      id,
      name,
      phone,
      email,
      pets: []
    };
  });

  // 2. Mascotas
  const petsList: Pet[] = petsRange.map((row: any) => {
    const id = row[0] || `p-${Math.random().toString(36).substr(2, 9)}`;
    const ownerId = row[1] || '';
    const species = (row[3] || 'perro') as 'perro' | 'gato';
    const name = row[4] || 'Sin Nombre';
    const breed = row[5] || 'Desconocida';
    const size = (row[6] || 'mediano') as any;
    const weight = parseFloat(row[7]) || 0;
    const hairType = (row[8] || 'corto') as any;
    const behaviorAlerts = row[9] ? row[9].split(',').map((s: string) => s.trim()).filter((s: string) => s !== 'Ninguna' && s !== '') : [];
    const notes = row[10] === '-' ? '' : (row[10] || '');
    
    return {
      id,
      name,
      breed,
      size,
      hairType,
      weight,
      behaviorAlerts,
      notes,
      ownerId,
      species
    };
  });

  // Link pets back to owners
  clientsList.forEach(client => {
    client.pets = petsList.filter(pet => pet.ownerId === client.id);
  });

  // 3. Reservas
  const appointmentsList: Appointment[] = appointmentsRange.map((row: any) => {
    return {
      id: row[0] || `apt-${Math.random().toString(36).substr(2, 9)}`,
      date: row[1] || '',
      time: row[2] || '',
      status: (row[7] || 'pendiente') as any,
      paymentStatus: (row[8] || 'pendiente') as any,
      price: parseFloat(row[9]) || 0,
      depositCharged: parseFloat(row[10]) || 0,
      groomerName: row[12] === 'Cualquiera' ? '' : (row[12] || ''),
      notes: row[13] === '-' ? '' : (row[13] || ''),
      tip: parseFloat(row[14]) || 0,
      clientId: row[15] || '',
      petId: row[16] || '',
      serviceId: row[17] || '',
      paymentMethod: (row[18] || 'transferencia') as any,
      duration: parseInt(row[19]) || 60,
      bufferTime: parseInt(row[20]) || 15,
      extras: row[21] ? row[21].split(',').map((s: string) => s.trim()).filter((s: string) => s !== '') : []
    };
  });

  // 4. Servicios
  const servicesList: Service[] = servicesRange.map((row: any) => {
    const id = row[0] || `s-${Math.random().toString(36).substr(2, 9)}`;
    const name = row[1] || 'Servicio';
    const description = row[2] || '';
    const category = (row[3] || 'baño') as any;
    
    const pricePequeño = parseFloat(row[4]) || 12000;
    const priceMediano = parseFloat(row[5]) || 15000;
    const priceGrande = parseFloat(row[6]) || 20000;
    const priceGigante = parseFloat(row[7]) || 25000;

    const durPequeño = parseInt(row[8]) || 45;
    const durMediano = parseInt(row[9]) || 60;
    const durGrande = parseInt(row[10]) || 75;
    const durGigante = parseInt(row[11]) || 90;

    const bufferMin = parseInt(row[12]) || 15;

    const shPequeño = parseFloat(row[13]) || 50;
    const shMediano = parseFloat(row[14]) || 75;
    const shGrande = parseFloat(row[15]) || 100;
    const shGigante = parseFloat(row[16]) || 150;

    return {
      id,
      name,
      description,
      category,
      priceMap: {
        pequeño: pricePequeño,
        mediano: priceMediano,
        grande: priceGrande,
        gigante: priceGigante
      },
      durationMin: {
        pequeño: durPequeño,
        mediano: durMediano,
        grande: durGrande,
        gigante: durGigante
      },
      bufferMin,
      shampooYieldMl: {
        pequeño: shPequeño,
        mediano: shMediano,
        grande: shGrande,
        gigante: shGigante
      }
    };
  });

  return {
    clients: clientsList,
    appointments: appointmentsList,
    services: servicesList
  };
};
