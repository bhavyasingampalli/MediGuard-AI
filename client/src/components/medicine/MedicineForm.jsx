import React, { useState } from 'react';
import { useApp } from '../../hooks/useApp';
import Input from '../common/Input';
import Button from '../common/Button';
import { MapPin, BellRing, Crosshair } from 'lucide-react';
import { getCurrentPosition } from '../../services/locationService';

const MedicineForm = ({ onClose, medicine = null }) => {
  const { addMedicine, updateMedicine } = useApp();

  const [formData, setFormData] = useState(() => ({
    name: medicine?.name || '',
    dosage: medicine?.dosage || '',
    medicineType: medicine?.medicineType || 'Tablet',
    frequency: medicine?.frequency || 'Daily',
    time: medicine?.time || '08:00 AM',
    startDate: medicine?.startDate || new Date().toISOString().slice(0, 10),
    endDate: medicine?.endDate || '',
    duration: medicine?.duration || 'Ongoing',
    purpose: medicine?.purpose || '',
    instructions: medicine?.instructions || '',
    alarmEnabled: medicine?.alarmEnabled ?? true,
    locationTrigger: medicine?.locationTrigger || {
      enabled: false,
      label: 'Home',
      latitude: '',
      longitude: '',
      radiusMeters: 250,
      triggerOn: 'enter',
    },
  }));

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState('');

  const frequencies = [
    { label: 'Once Daily', value: 'Daily' },
    { label: 'Twice Daily', value: 'Twice daily' },
    { label: 'Three times Daily', value: 'Three times daily' },
    { label: 'As needed (PRN)', value: 'As needed' },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Medication name is required';
    if (!formData.dosage.trim()) newErrors.dosage = 'Dosage/Strength is required';
    if (!formData.purpose.trim()) newErrors.purpose = 'Purpose (e.g. Hypertension) is required';

    if (formData.locationTrigger.enabled) {
      const lat = Number(formData.locationTrigger.latitude);
      const lng = Number(formData.locationTrigger.longitude);
      if (
        formData.locationTrigger.latitude === '' ||
        formData.locationTrigger.longitude === '' ||
        Number.isNaN(lat) ||
        Number.isNaN(lng)
      ) {
        setLocError('Capture your GPS location or enter valid latitude/longitude coordinates.');
        return;
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const payload = {
      ...formData,
      endDate: formData.endDate || null,
      reminderEnabled: formData.alarmEnabled,
      locationTrigger: {
        ...formData.locationTrigger,
        latitude: formData.locationTrigger.enabled ? Number(formData.locationTrigger.latitude) : null,
        longitude: formData.locationTrigger.enabled ? Number(formData.locationTrigger.longitude) : null,
        radiusMeters: Number(formData.locationTrigger.radiusMeters) || 250,
      },
    };

    setSaving(true);
    try {
      if (medicine) await updateMedicine(medicine.id, payload);
      else await addMedicine(payload);
      onClose();
    } catch (error) {
      setErrors((prev) => ({ ...prev, submit: error.message || 'Unable to save medicine' }));
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const updateLocationField = (field, value) => {
    setLocError('');
    setFormData((prev) => ({
      ...prev,
      locationTrigger: {
        ...prev.locationTrigger,
        [field]: value,
      },
    }));
  };

  const handleUseCurrentLocation = async () => {
    setLocating(true);
    setLocError('');
    try {
      const pos = await getCurrentPosition();
      setFormData((prev) => ({
        ...prev,
        locationTrigger: {
          ...prev.locationTrigger,
          enabled: true,
          latitude: pos.latitude.toFixed(6),
          longitude: pos.longitude.toFixed(6),
        },
      }));
    } catch (err) {
      setLocError(err.message);
    } finally {
      setLocating(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Medication Name"
          name="name"
          placeholder="e.g. Lisinopril"
          value={formData.name}
          onChange={handleChange}
          error={errors.name}
          required={true}
        />
        <Input
          label="Dosage / Strength"
          name="dosage"
          placeholder="e.g. 10mg or 500mg"
          value={formData.dosage}
          onChange={handleChange}
          error={errors.dosage}
          required={true}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Medicine Type"
          name="medicineType"
          type="select"
          options={['Tablet', 'Capsule', 'Liquid', 'Injection', 'Inhaler', 'Drops', 'Cream'].map((value) => ({ label: value, value }))}
          value={formData.medicineType}
          onChange={handleChange}
        />
        <Input
          label="Start Date"
          name="startDate"
          type="date"
          value={formData.startDate}
          onChange={handleChange}
          required
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Frequency"
          name="frequency"
          type="select"
          options={frequencies}
          value={formData.frequency}
          onChange={handleChange}
        />
        <Input
          label="Schedule Time(s)"
          name="time"
          placeholder="e.g. 08:00 AM, 08:00 PM"
          value={formData.time}
          onChange={handleChange}
          helperText="Separate multiple times with commas"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Duration"
          name="duration"
          placeholder="e.g. Ongoing, 7 days, 1 month"
          value={formData.duration}
          onChange={handleChange}
        />
        <Input
          label="Primary Medical Indication"
          name="purpose"
          placeholder="e.g. Blood Pressure / Pain Relief"
          value={formData.purpose}
          onChange={handleChange}
          error={errors.purpose}
          required={true}
        />
      </div>

      <Input
        label="Clinical Instructions & Warnings"
        name="instructions"
        type="textarea"
        placeholder="e.g. Take immediately after food. Avoid consuming grapefruit."
        value={formData.instructions}
        onChange={handleChange}
        rows={2}
      />

      <Input
        label="End Date (optional)"
        name="endDate"
        type="date"
        value={formData.endDate}
        onChange={handleChange}
      />

      {/* Smart Alarm & Geolocation Reminder Controls */}
      <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-800 space-y-3">
        <label className="flex items-center justify-between cursor-pointer text-xs font-bold text-slate-700 dark:text-slate-200">
          <span className="flex items-center gap-2">
            <BellRing className="w-4 h-4 text-emerald-500" />
            Enable Smart Audio Alarm & 10-min Escalation
          </span>
          <input
            type="checkbox"
            checked={formData.alarmEnabled}
            onChange={(e) => setFormData((prev) => ({ ...prev, alarmEnabled: e.target.checked }))}
            className="w-4 h-4 accent-emerald-500"
          />
        </label>

        <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800 space-y-3">
          <label className="flex items-center justify-between cursor-pointer text-xs font-bold text-slate-700 dark:text-slate-200">
            <span className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-sky-500" />
              Location-Based Reminder (Geolocation Geofence)
            </span>
            <input
              type="checkbox"
              checked={formData.locationTrigger.enabled}
              onChange={(e) => updateLocationField('enabled', e.target.checked)}
              className="w-4 h-4 accent-sky-500"
            />
          </label>

          {formData.locationTrigger.enabled && (
            <div className="space-y-3 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <Input
                  label="Place Label"
                  placeholder="Home / Office / Pharmacy"
                  value={formData.locationTrigger.label}
                  onChange={(e) => updateLocationField('label', e.target.value)}
                />
                <Input
                  label="Trigger When"
                  type="select"
                  options={[
                    { label: 'Arriving at place', value: 'enter' },
                    { label: 'Leaving place', value: 'exit' },
                  ]}
                  value={formData.locationTrigger.triggerOn}
                  onChange={(e) => updateLocationField('triggerOn', e.target.value)}
                />
                <Input
                  label="Radius (meters)"
                  type="number"
                  value={formData.locationTrigger.radiusMeters}
                  onChange={(e) => updateLocationField('radiusMeters', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
                <Input
                  label="Latitude"
                  placeholder="e.g. 28.6139"
                  value={formData.locationTrigger.latitude}
                  onChange={(e) => updateLocationField('latitude', e.target.value)}
                />
                <Input
                  label="Longitude"
                  placeholder="e.g. 77.2090"
                  value={formData.locationTrigger.longitude}
                  onChange={(e) => updateLocationField('longitude', e.target.value)}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  loading={locating}
                  icon={Crosshair}
                  onClick={handleUseCurrentLocation}
                  className="w-full"
                >
                  Use My GPS
                </Button>
              </div>
              {locError && <p className="text-xs text-rose-500 font-semibold">{locError}</p>}
            </div>
          )}
        </div>
      </div>

      {errors.submit && <p role="alert" className="text-sm text-rose-600">{errors.submit}</p>}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? 'Saving...' : medicine ? 'Save Changes' : 'Add Medication'}
        </Button>
      </div>
    </form>
  );
};

export default MedicineForm;
