import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../hooks/useApp';
import SOSButton from '../components/emergency/SOSButton';
import HospitalFinder from '../components/emergency/HospitalFinder';
import MedicalID from '../components/emergency/MedicalID';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { PhoneCall, MessageSquare, Mail, AlertTriangle, BellRing, X } from 'lucide-react';

const EmergencyPage = () => {
  const {
    user,
    medicines,
    emergencyEscalations,
    dismissEscalation,
    triggerManualEscalationTest,
  } = useApp();

  const hasContact = Boolean(user?.emergencyContactName || user?.emergencyContactPhone);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-200">
            Emergency Distress & Contact Escalation Portal
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Automatic 10-minute unconfirmed reminder escalation, SOS triggers, and triage directory
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          icon={BellRing}
          onClick={() => triggerManualEscalationTest(medicines[0])}
        >
          Test 10-Min Escalation Alert
        </Button>
      </div>

      {/* 10-Minute Unconfirmed Reminder Escalations */}
      <Card
        title="10-Minute Unconfirmed Reminder Alerts"
        subtitle="Automatically triggered when a ringing medication alarm stays unconfirmed for 10 minutes"
        headerAction={
          <Badge variant={emergencyEscalations.length > 0 ? 'danger' : 'success'}>
            {emergencyEscalations.length} Active
          </Badge>
        }
        className="border-slate-200/40 dark:border-slate-800/40"
      >
        {!hasContact && (
          <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-300 flex items-center justify-between gap-3">
            <span>No emergency contact configured yet. Add a contact phone/email in Settings.</span>
            <Link to="/app/settings" className="font-bold underline shrink-0">
              Configure Contact
            </Link>
          </div>
        )}

        {emergencyEscalations.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">
            No unconfirmed dose escalations recorded. All alarms are acknowledged within 10 minutes.
          </p>
        ) : (
          <div className="space-y-3">
            {emergencyEscalations.map((esc) => {
              const smsText = encodeURIComponent(
                `MediGuard Alert: ${user?.name || 'Patient'} did not confirm ${esc.medicineName} (${esc.dosage}) after ${esc.delayMinutes} minutes. Location: ${esc.location}`
              );
              const mailSubj = encodeURIComponent(`MediGuard Alert: Unconfirmed Dose (${esc.medicineName})`);

              return (
                <div
                  key={esc.id}
                  className="p-4 rounded-2xl bg-rose-500/5 border border-rose-500/25 space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white">
                          Unconfirmed Medication: {esc.medicineName} ({esc.dosage})
                        </h4>
                        <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                          Escalated to <strong>{esc.contactName}</strong>
                          {esc.contactPhone ? ` (${esc.contactPhone})` : ''} • GPS: {esc.location}
                        </p>
                        <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-1">
                          {esc.deliveryNote}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => dismissEscalation(esc.id)}
                      className="p-1 text-slate-400 hover:text-slate-600"
                      title="Dismiss Alert"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-rose-500/15">
                    {esc.contactPhone && (
                      <>
                        <a
                          href={`tel:${esc.contactPhone}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 text-white font-bold hover:bg-rose-700"
                        >
                          <PhoneCall className="w-3.5 h-3.5" />
                          Call Contact
                        </a>
                        <a
                          href={`sms:${esc.contactPhone}?body=${smsText}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500/30 text-rose-600 dark:text-rose-400 font-bold hover:bg-rose-500/10"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          Send SMS
                        </a>
                      </>
                    )}
                    {esc.contactEmail && (
                      <a
                        href={`mailto:${esc.contactEmail}?subject=${mailSubj}&body=${smsText}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        Email Contact
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-1">
          <SOSButton />
        </div>
        <div className="lg:col-span-2 space-y-6">
          <MedicalID />
          <HospitalFinder />
        </div>
      </div>
    </div>
  );
};

export default EmergencyPage;
