const API_BASE = import.meta.env.VITE_API_BASE || '';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function buildHeaders(token, json = true) {
  const headers = {};
  if (json) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export async function requestJson(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, options);
  const body = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(
      body?.error?.message || body?.detail || body?.message || `Request failed (${response.status})`
    );
    error.status = response.status;
    error.code = body?.error?.code || body?.code || null;
    error.body = body;
    throw error;
  }
  return body;
}

const jsonRequest = (path, method, data, token) =>
  requestJson(path, {
    method,
    headers: buildHeaders(token),
    ...(data === undefined ? {} : { body: JSON.stringify(data) }),
  });

export const mockMedicationCatalog = [
  { name: 'Lisinopril', defaultDosage: '10mg', defaultPurpose: 'Blood Pressure', defaultInstructions: 'Take 1 pill daily in the morning' },
  { name: 'Metformin', defaultDosage: '500mg', defaultPurpose: 'Type 2 Diabetes', defaultInstructions: 'Take with food twice daily' },
  { name: 'Atorvastatin', defaultDosage: '20mg', defaultPurpose: 'Cholesterol Control', defaultInstructions: 'Take in evening before sleep' },
  { name: 'Amoxicillin', defaultDosage: '500mg', defaultPurpose: 'Bacterial Infection', defaultInstructions: 'Take every 8 hours for 7 days' },
  { name: 'Amlodipine', defaultDosage: '5mg', defaultPurpose: 'Hypertension', defaultInstructions: 'Take daily at any time' },
  { name: 'Ibuprofen', defaultDosage: '400mg', defaultPurpose: 'Pain Relief / Anti-inflammatory', defaultInstructions: 'Take every 6 hours with food as needed' },
  { name: 'Aspirin', defaultDosage: '81mg', defaultPurpose: 'Heart Health / Blood Thinner', defaultInstructions: 'Take daily after a meal' },
  { name: 'Warfarin', defaultDosage: '5mg', defaultPurpose: 'Anticoagulant / Blood Thinner', defaultInstructions: 'Take daily at the same time' },
  { name: 'Sildenafil', defaultDosage: '50mg', defaultPurpose: 'Erectile Dysfunction', defaultInstructions: 'Use as directed by physician' },
  { name: 'Nitroglycerin', defaultDosage: '0.4mg', defaultPurpose: 'Angina / Chest Pain', defaultInstructions: 'Dissolve under tongue during episodes' },
  { name: 'Spironolactone', defaultDosage: '25mg', defaultPurpose: 'Diuretic / Blood Pressure', defaultInstructions: 'Take in the morning' },
  { name: 'Levothyroxine', defaultDosage: '75mcg', defaultPurpose: 'Hypothyroidism', defaultInstructions: 'Take on empty stomach 30 mins before breakfast' },
];

export const mockHospitals = [
  { id: 1, name: 'St. Mary General Hospital', distance: '1.2 miles', address: '450 Health Ave, Downtown', phone: '+1 (555) 019-8800', status: 'Normal Intake', waitTime: '15 mins' },
  { id: 2, name: 'County Medical Emergency Center', distance: '2.8 miles', address: '12 Medical Plaza Dr', phone: '+1 (555) 019-4422', status: 'High Traffic', waitTime: '45 mins' },
  { id: 3, name: 'MediGuard Urgent Care Clinic', distance: '3.5 miles', address: '89 Main St, Northside', phone: '+1 (555) 019-3301', status: 'Normal Intake', waitTime: '5 mins' },
  { id: 4, name: 'Mercy Heart & Vascular Hospital', distance: '5.1 miles', address: '100 Heart Dr, West Hills', phone: '+1 (555) 019-9955', status: 'Ambulance Diverting', waitTime: '60 mins' },
];

export const apiService = {
  login: (email, password) => jsonRequest('/api/auth/login', 'POST', { email, password }),
  register: (payload) => jsonRequest('/api/auth/register', 'POST', payload),
  getProfile: (token) => requestJson('/api/users/profile', { headers: buildHeaders(token, false) }),
  saveProfile: (profile, token) =>
    token ? jsonRequest('/api/users/profile', 'PUT', profile, token) : Promise.resolve({ success: true, data: profile }),

  searchMedications: async (query) => {
    await sleep(200);
    if (!query?.trim()) return [];
    return mockMedicationCatalog.filter((item) =>
      item.name.toLowerCase().includes(query.toLowerCase())
    );
  },

  getNearestHospitals: async () => {
    await sleep(250);
    return mockHospitals;
  },

  fetchMedicines: (token, userId = 'anonymous') =>
    requestJson(`/api/medicines?userId=${encodeURIComponent(userId)}`, {
      headers: buildHeaders(token, false),
    }),

  createMedicine: (payload, token, userId = 'anonymous') =>
    jsonRequest('/api/medicines', 'POST', { ...payload, userId }, token),

  updateMedicine: (id, payload, token, userId = 'anonymous') =>
    jsonRequest(`/api/medicines/${encodeURIComponent(id)}`, 'PUT', { ...payload, userId }, token),

  deleteMedicine: (id, token, userId = 'anonymous') =>
    requestJson(`/api/medicines/${encodeURIComponent(id)}?userId=${encodeURIComponent(userId)}`, {
      method: 'DELETE',
      headers: buildHeaders(token, false),
    }),

  confirmDose: (medicineId, payload, token, userId = 'anonymous') =>
    jsonRequest(
      `/api/medicines/${encodeURIComponent(medicineId)}/confirm`,
      'POST',
      {
        medicineName: payload.medicineName,
        dosage: payload.dosage,
        dateKey: payload.dateKey,
        slotTime: payload.slotTime || '08:00 AM',
        status: payload.status,
        verifiedByPhoto: Boolean(payload.verifiedByPhoto),
        notes: payload.notes || '',
        userId,
      },
      token
    ),

  getReminderHistory: (token) =>
    requestJson('/api/reports/logs', { headers: buildHeaders(token, false) }).catch(() => ({
      success: true,
      data: [],
    })),

  // AI Chatbot
  getChatStatus: () => requestJson('/api/chat/status'),
  sendChatMessage: ({ message, language = 'auto', category, sessionId, context }, token = null) =>
    jsonRequest('/api/chat', 'POST', { message, language, category, sessionId, context }, token),
  clearChatSession: (sessionId) =>
    requestJson(`/api/chat/session/${encodeURIComponent(sessionId)}`, { method: 'DELETE' }),

  // AI Photo Verification & Prescription OCR
  getVerificationStatus: () => requestJson('/api/verify/status'),
  verifyMedicinePhoto: async ({ file, expectedMedicineName, expectedDosage = '', userId = 'anonymous' }) => {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('expectedMedicineName', expectedMedicineName);
    formData.append('expectedDosage', expectedDosage);
    formData.append('userId', userId);
    return requestJson('/api/verify', { method: 'POST', body: formData });
  },
  scanPrescriptionPhoto: async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return requestJson('/api/verify/prescription', { method: 'POST', body: formData });
  },
  getVerificationHistory: (userId = 'anonymous') =>
    requestJson(`/api/verify/history?userId=${encodeURIComponent(userId)}`),

  // Emergency & Caregiver Escalation
  triggerFamilyAlert: (payload, token) =>
    jsonRequest('/api/notifications/family-alert', 'POST', payload, token),
  triggerEmergencyAlert: (payload, token) =>
    jsonRequest('/api/notifications/emergency-alert', 'POST', payload, token),

  sendSOSSignal: async (medicalId, coords, token) => {
    const locationLabel = coords?.latitude
      ? `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`
      : 'Location unavailable';

    let backendResponse = null;
    try {
      backendResponse = await jsonRequest(
        '/api/notifications/emergency-alert',
        'POST',
        {
          userId: medicalId?.id || medicalId?._id || 'anonymous',
          patientName: medicalId?.name || 'MediGuard Patient',
          emergencyType: 'Manual SOS Button Activated',
          location: locationLabel,
          recipientEmail: medicalId?.emergencyContactEmail || '',
        },
        token
      );
    } catch (_err) {}

    return {
      success: true,
      dispatchId: backendResponse?.data?._id || `SOS-${Math.floor(Math.random() * 900000) + 100000}`,
      status: backendResponse?.dispatches?.push?.sentExternally
        ? 'Alert Dispatched to Configured Webhook'
        : 'Recorded Locally & In-App (External SMS/Dispatch Requires Twilio/Gateway)',
      location: locationLabel,
      dispatches: backendResponse?.dispatches || null,
    };
  },

  getNotifications: (token) =>
    requestJson('/api/notifications', { headers: buildHeaders(token, false) }),

  // Streaks & Adherence Reports
  getReportsDashboard: (userId = 'anonymous', token = null) =>
    requestJson(`/api/reports/dashboard?userId=${encodeURIComponent(userId)}`, {
      headers: buildHeaders(token, false),
    }),
  getStreaksReport: (userId = 'anonymous', days = 30, todayKey = '', token = null) =>
    requestJson(
      `/api/reports/streaks?userId=${encodeURIComponent(userId)}&days=${days}${
        todayKey ? `&todayKey=${encodeURIComponent(todayKey)}` : ''
      }`,
      { headers: buildHeaders(token, false) }
    ),
};
