import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../hooks/useApp';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import MedicineForm from '../components/medicine/MedicineForm';
import InteractionChecker from '../components/medicine/InteractionChecker';
import {
  Plus,
  Trash2,
  Clock,
  AlertCircle,
  BellRing,
  MapPin,
  Camera,
  Crosshair,
} from 'lucide-react';
import { calculateDistanceMeters } from '../services/locationService';

const MedicinePage = () => {
  const {
    medicines,
    deleteMedicine,
    triggerTestAlarm,
    currentLocation,
    locationError,
    geofenceActive,
    refreshLocation,
    toggleGeofenceMonitoring,
  } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-200">
            Medication Tracker
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Maintain your daily schedule, smart alarms, and geolocation reminders
          </p>
        </div>
        <Button
          onClick={() => setIsModalOpen(true)}
          variant="primary"
          icon={Plus}
          className="w-full sm:w-auto"
        >
          Add Medication
        </Button>
      </div>

      {/* Geolocation Geofence Monitor Bar */}
      <Card glass={true} className="border-slate-200/40 dark:border-slate-800/40">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className={`p-2.5 rounded-xl ${geofenceActive ? 'bg-sky-500/15 text-sky-500' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Location-Based Reminder Monitor {geofenceActive ? '(Active)' : '(Idle)'}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {currentLocation
                  ? `Current GPS: ${currentLocation.latitude.toFixed(4)}, ${currentLocation.longitude.toFixed(4)} (±${currentLocation.accuracy}m)`
                  : 'Enable browser location permission to trigger geofenced medicine alarms while app is open.'}
              </p>
              {locationError && (
                <p className="text-xs text-rose-500 font-semibold mt-1">{locationError}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button size="sm" variant="outline" icon={Crosshair} onClick={() => refreshLocation().catch(() => { })}>
              Check GPS
            </Button>
            <Button
              size="sm"
              variant={geofenceActive ? 'outline' : 'primary'}
              onClick={() => toggleGeofenceMonitoring(!geofenceActive)}
            >
              {geofenceActive ? 'Pause Monitor' : 'Start Monitor'}
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Active Medications list */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            Active Regimen ({medicines.length})
          </h3>

          {medicines.length === 0 ? (
            <Card className="text-center py-16 space-y-3">
              <AlertCircle className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">No active medications logged</p>
              <p className="text-xs text-slate-400 dark:text-slate-500">Add medications manually or use the AI prescription scanner</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {medicines.map((med) => {
                const geo = med.locationTrigger;
                const dist =
                  geo?.enabled && currentLocation && geo.latitude != null
                    ? calculateDistanceMeters(
                      currentLocation.latitude,
                      currentLocation.longitude,
                      Number(geo.latitude),
                      Number(geo.longitude)
                    )
                    : null;

                return (
                  <Card
                    key={med.id}
                    title={med.name}
                    subtitle={med.purpose}
                    headerAction={
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => { setEditingMedicine(med); setIsModalOpen(true); }}
                          className="px-2 py-1 text-xs font-semibold rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteMedicine(med.id).catch(() => {})}
                          className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                          title="Delete Medication"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    }
                    footer={
                      <div className="w-full flex items-center justify-between gap-2 text-slate-500 dark:text-slate-400 text-[11px]">
                        <span className="font-semibold">{med.duration} • {med.dosage}</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => triggerTestAlarm(med)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 font-bold hover:bg-amber-100"
                          >
                            <BellRing className="w-3 h-3" />
                            Ring Alarm
                          </button>
                          <button
                            onClick={() => navigate(`/app/scanner?tab=verify&medicine=${encodeURIComponent(med.name)}&id=${encodeURIComponent(med.id)}`)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-teal-50 text-[#0F766E] dark:bg-teal-950/30 dark:text-teal-400 font-bold hover:bg-teal-100"
                          >
                            <Camera className="w-3 h-3" />
                            Verify
                          </button>
                        </div>
                      </div>
                    }
                    className="flex flex-col justify-between"
                  >
                    <div className="space-y-3 my-2 flex-1">
                      <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                        <Clock className="w-4 h-4 text-[#0F766E]" />
                        <span className="font-semibold">{med.time}</span>
                        <span>({med.frequency})</span>
                      </div>

                      {geo?.enabled && (
                        <div className="flex items-center justify-between gap-2 text-[11px] px-2.5 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/30 text-sky-700 dark:text-sky-300 font-semibold">
                          <span className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            {geo.triggerOn === 'exit' ? 'Leaving' : 'Arriving at'} {geo.label || 'Zone'} ({geo.radiusMeters}m)
                          </span>
                          {dist !== null && <span>{dist}m away</span>}
                        </div>
                      )}

                      {med.instructions && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-normal italic bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                          "{med.instructions}"
                        </p>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Drug-to-Drug Interaction checker */}
        <div className="lg:col-span-1">
          <InteractionChecker />
        </div>
      </div>

      {/* Add Medication Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Register New Medication"
        size="md"
      >
        <MedicineForm onClose={() => setIsModalOpen(false)} />
      </Modal>
    </div>
  );
};

export default MedicinePage;
