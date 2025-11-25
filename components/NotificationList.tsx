import React from 'react';
import { NotificationItem } from '../types';

interface NotificationListProps {
  notifications: NotificationItem[];
}

export const NotificationList: React.FC<NotificationListProps> = ({ notifications }) => {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 pointer-events-none">
      {notifications.map(notif => (
        <div
          key={notif.id}
          className={`px-4 py-3 rounded-lg shadow-lg text-white transition-all animate-slide-in pointer-events-auto ${
            notif.type === 'success' ? 'bg-green-500' :
            notif.type === 'error' ? 'bg-red-500' : 'bg-blue-500'
          }`}
        >
          {notif.message}
        </div>
      ))}
    </div>
  );
};
