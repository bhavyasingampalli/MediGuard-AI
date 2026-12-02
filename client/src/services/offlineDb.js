const DB_NAME = 'MediGuardOfflineDB';
const DB_VERSION = 1;

export const initOfflineDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('medicines')) {
        db.createObjectStore('medicines', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('reminders')) {
        db.createObjectStore('reminders', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('offlineLogs')) {
        db.createObjectStore('offlineLogs', { keyPath: 'id', autoIncrement: true });
      }
    };
    
    request.onsuccess = (e) => resolve(e.target.result);
    request.onerror = (e) => reject(e.target.error);
  });
};

export const offlineDb = {
  // Save all medicines locally
  setMedicines: async (medicines) => {
    const db = await initOfflineDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('medicines', 'readwrite');
      const store = tx.objectStore('medicines');
      
      // Clear first
      store.clear();
      
      // Put each
      medicines.forEach(med => {
        store.put(med);
      });
      
      tx.oncomplete = () => resolve(true);
      tx.onerror = (e) => reject(e.target.error);
    });
  },
  
  // Get all medicines locally
  getMedicines: async () => {
    const db = await initOfflineDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('medicines', 'readonly');
      const store = tx.objectStore('medicines');
      const request = store.getAll();
      
      request.onsuccess = () => resolve(request.result);
      request.onerror = (e) => reject(e.target.error);
    });
  },
  
  // Save today's reminders locally
  setReminders: async (reminders) => {
    const db = await initOfflineDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('reminders', 'readwrite');
      const store = tx.objectStore('reminders');
      
      store.clear();
      
      reminders.forEach(rem => {
        store.put(rem);
      });
      
      tx.oncomplete = () => resolve(true);
      tx.onerror = (e) => reject(e.target.error);
    });
  },
  
  // Get today's reminders locally
  getReminders: async () => {
    const db = await initOfflineDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('reminders', 'readonly');
      const store = tx.objectStore('reminders');
      const request = store.getAll();
      
      request.onsuccess = () => resolve(request.result);
      request.onerror = (e) => reject(e.target.error);
    });
  },
  
  // Queue a log (taken / skipped) while offline
  addOfflineLog: async (log) => {
    const db = await initOfflineDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('offlineLogs', 'readwrite');
      const store = tx.objectStore('offlineLogs');
      
      // log must contain: medicineId, medicineName, dosage, time, date, status, completedAt, notes
      store.add({
        ...log,
        timestamp: new Date().toISOString()
      });
      
      tx.oncomplete = () => resolve(true);
      tx.onerror = (e) => reject(e.target.error);
    });
  },
  
  // Retrieve all queued offline logs
  getOfflineLogs: async () => {
    const db = await initOfflineDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('offlineLogs', 'readonly');
      const store = tx.objectStore('offlineLogs');
      const request = store.getAll();
      
      request.onsuccess = () => resolve(request.result);
      request.onerror = (e) => reject(e.target.error);
    });
  },
  
  // Clear offline logs queue after sync
  clearOfflineLogs: async () => {
    const db = await initOfflineDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('offlineLogs', 'readwrite');
      const store = tx.objectStore('offlineLogs');
      store.clear();
      
      tx.oncomplete = () => resolve(true);
      tx.onerror = (e) => reject(e.target.error);
    });
  }
};
