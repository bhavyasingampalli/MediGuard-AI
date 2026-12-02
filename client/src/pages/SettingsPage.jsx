import React, { useState, useEffect } from 'react';
import { useApp } from '../hooks/useApp';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Badge from '../components/common/Badge';
import { Save, User, BellRing, Volume2, MapPin } from 'lucide-react';
import {
  getNotificationPermission,
  requestNotificationPermission,
  playChimeOnce,
  unlockAudio,
} from '../services/alarmService';

const SettingsPage = () => {
  const {
    user,
    updateProfile,
    alarmSettings,
    updateAlarmSettings,
    refreshLocation,
    currentLocation,
  } = useApp();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    age: user?.age || '',
    bloodType: user?.bloodType || '',
    allergies: user?.allergies || '',
    conditions: user?.conditions || '',
    weight: user?.weight || '',
    height: user?.height || '',
    emergencyContactName: user?.emergencyContactName || '',
    emergencyContactPhone: user?.emergencyContactPhone || '',
    emergencyContactEmail: user?.emergencyContactEmail || '',
    insuranceProvider: user?.insuranceProvider || '',
    policyNumber: user?.policyNumber || '',
  });

  const [saving, setSaving] = useState(false);
  const [notifPerm, setNotifPerm] = useState(getNotificationPermission());
  const [permMsg, setPermMsg] = useState('');

  useEffect(() => {
    if (!user) return;
    setFormData({
      name: user.name || '',
      age: user.age || '',
      bloodType: user.bloodType || '',
      allergies: user.allergies || '',
      conditions: user.conditions || '',
      weight: user.weight || '',
      height: user.height || '',
      emergencyContactName: user.emergencyContactName || '',
      emergencyContactPhone: user.emergencyContactPhone || '',
      emergencyContactEmail: user.emergencyContactEmail || '',
      insuranceProvider: user.insuranceProvider || '',
      policyNumber: user.policyNumber || '',
    });
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(formData);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRequestNotifications = async () => {
    const res = await requestNotificationPermission();
    setNotifPerm(res);
    setPermMsg(`Notification permission: ${res}`);
  };

  const handleTestSound = async () => {
    await unlockAudio();
    const ok = playChimeOnce(0.3);
    setPermMsg(ok ? 'Played Web Audio alarm chime.' : 'Unable to initialize browser Web Audio.');
  };

  const handleRequestGps = async () => {
    try {
      const pos = await refreshLocation();
      setPermMsg(`GPS active: ${pos.latitude.toFixed(4)}, ${pos.longitude.toFixed(4)}`);
    } catch (err) {
      setPermMsg(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-200">
          Account, Alarm & Emergency Contact Settings
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Manage your Medical ID, emergency escalation contact, sound alarms, and browser permissions
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-1 space-y-6">
          <Card
            title="Profile Summary"
            subtitle="Secure health storage checklist"
            className="border-slate-200/40 dark:border-slate-800/40"
          >
            <div className="space-y-4 py-2">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 leading-tight">
                    {user?.name || 'MediGuard User'}
                  </h4>
                  <span className="text-xs text-slate-400">{user?.email || 'Local Session'}</span>
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-3 text-xs leading-relaxed space-y-2 text-slate-600 dark:text-slate-400 font-medium">
                <div className="flex justify-between">
                  <span>Conditions:</span>
                  <span className="font-semibold text-[#0F172A] dark:text-slate-200">{user?.conditions || 'None'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Allergies:</span>
                  <span className="font-semibold text-rose-500">{user?.allergies || 'None'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Blood Group:</span>
                  <span className="font-semibold text-rose-500">{user?.bloodType || '—'}</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Alarm & Browser Permissions */}
          <Card
            title="Alarm & Sensor Permissions"
            subtitle="Configure smart alarms, sound & GPS"
            className="border-slate-200/40 dark:border-slate-800/40 space-y-4"
          >
            <div className="space-y-3 text-xs">
              <label className="flex items-center justify-between font-semibold cursor-pointer">
                <span>Play Alarm Sound</span>
                <input
                  type="checkbox"
                  checked={alarmSettings?.soundEnabled !== false}
                  onChange={(e) => updateAlarmSettings({ soundEnabled: e.target.checked })}
                  className="w-4 h-4 accent-emerald-500"
                />
              </label>

              <label className="flex items-center justify-between font-semibold cursor-pointer">
                <span>Browser Notifications</span>
                <input
                  type="checkbox"
                  checked={alarmSettings?.browserNotifications !== false}
                  onChange={(e) => updateAlarmSettings({ browserNotifications: e.target.checked })}
                  className="w-4 h-4 accent-emerald-500"
                />
              </label>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <Input
                  label="Default Snooze (min)"
                  type="number"
                  value={alarmSettings?.snoozeDefaultMinutes ?? 5}
                  onChange={(e) =>
                    updateAlarmSettings({ snoozeDefaultMinutes: Math.max(1, Number(e.target.value) || 5) })
                  }
                />
                <Input
                  label="Escalation Delay (min)"
                  type="number"
                  value={alarmSettings?.escalationDelayMinutes ?? 10}
                  onChange={(e) =>
                    updateAlarmSettings({ escalationDelayMinutes: Math.max(1, Number(e.target.value) || 10) })
                  }
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-slate-500">Notification Status:</span>
                <Badge variant={notifPerm === 'granted' ? 'success' : 'warning'}>{notifPerm}</Badge>
              </div>

              <div className="grid grid-cols-1 gap-2 pt-1">
                <Button type="button" variant="outline" size="sm" icon={BellRing} onClick={handleRequestNotifications}>
                  Enable Browser Notifications
                </Button>
                <Button type="button" variant="outline" size="sm" icon={Volume2} onClick={handleTestSound}>
                  Test Alarm Chime Sound
                </Button>
                <Button type="button" variant="outline" size="sm" icon={MapPin} onClick={handleRequestGps}>
                  {currentLocation ? 'Refresh GPS Location' : 'Enable GPS Permission'}
                </Button>
              </div>

              {permMsg && <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">{permMsg}</p>}
            </div>
          </Card>
        </div>

        {/* Profile Edit Forms */}
        <div className="lg:col-span-2">
          <Card
            title="Edit Clinical Medical ID & Emergency Contact"
            subtitle="Used for ER print cards, SOS beacons, and 10-minute missed-dose escalations"
            className="border-slate-200/40 dark:border-slate-800/40"
          >
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required={true}
                />
                <Input
                  label="Age"
                  name="age"
                  type="number"
                  value={formData.age}
                  onChange={handleChange}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label="Blood Group"
                  name="bloodType"
                  value={formData.bloodType}
                  onChange={handleChange}
                />
                <Input
                  label="Height (cm)"
                  name="height"
                  value={formData.height}
                  onChange={handleChange}
                />
                <Input
                  label="Weight (kg)"
                  name="weight"
                  value={formData.weight}
                  onChange={handleChange}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Allergies (comma separated)"
                  name="allergies"
                  value={formData.allergies}
                  onChange={handleChange}
                  helperText="List food, pharmaceutical, or insect allergies"
                />
                <Input
                  label="Chronic Diagnoses"
                  name="conditions"
                  value={formData.conditions}
                  onChange={handleChange}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-100 dark:border-slate-800 pt-4 mt-2">
                <Input
                  label="Emergency Contact Name"
                  name="emergencyContactName"
                  value={formData.emergencyContactName}
                  onChange={handleChange}
                  required={true}
                />
                <Input
                  label="Emergency Phone"
                  name="emergencyContactPhone"
                  value={formData.emergencyContactPhone}
                  onChange={handleChange}
                  required={true}
                />
                <Input
                  label="Emergency Email"
                  name="emergencyContactEmail"
                  type="email"
                  placeholder="caregiver@example.com"
                  value={formData.emergencyContactEmail}
                  onChange={handleChange}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Insurance Provider"
                  name="insuranceProvider"
                  value={formData.insuranceProvider}
                  onChange={handleChange}
                />
                <Input
                  label="Policy Number"
                  name="policyNumber"
                  value={formData.policyNumber}
                  onChange={handleChange}
                />
              </div>

              <div className="flex items-center justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                <Button
                  type="submit"
                  loading={saving}
                  variant="primary"
                  icon={Save}
                  className="font-bold text-xs"
                >
                  Save Profile Settings
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
