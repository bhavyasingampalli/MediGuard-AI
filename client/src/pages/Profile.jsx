import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../hooks/useApp';
import Card from '../components/common/Card';
import Button from '../components/common/Button';

const ProfilePage = () => {
  const { user, logout } = useApp();

  if (!user) return <div className="text-center py-10 text-sm text-slate-500">Loading profile...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-[#0F172A] dark:text-white">Your Profile</h2>
        <div className="flex gap-2">
          <Link to="/app/settings">
            <Button variant="outline" size="sm">Edit in Settings</Button>
          </Link>
          <Button onClick={logout} variant="danger" size="sm">Logout</Button>
        </div>
      </div>

      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Phone:</strong> {user.phone || '—'}</p>
          <p><strong>Age:</strong> {user.age || '—'}</p>
          <p><strong>Preferred Language:</strong> {user.preferredLanguage || 'en'}</p>
          <p>
            <strong>Emergency Contact:</strong> {user.emergencyContactName || 'Not set'} —{' '}
            {user.emergencyContactPhone || 'No phone'}
          </p>
        </div>
      </Card>
    </div>
  );
};

export default ProfilePage;
