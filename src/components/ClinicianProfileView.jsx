import React from 'react';
// TODO: Import necessary hooks/context to access shared state (clinicians, patients, groups, notifications, activityLog, currentClinician)
// import { useOutletContext } from 'react-router-dom'; // Example if using Outlet context from MainLayout/App

// Mock data access (replace with actual state/context access)
const mockCurrentClinician = { id: 'afinstad', name: 'Audun Finstad', initials: 'AF' };
const mockPatients = [ /* Assume access to patientsData */ ];
const mockGroups = [ /* Assume access to groupsData */ ];
const mockNotifications = [ /* Assume access to notificationsData */ ];
const mockActivityLog = [ /* Assume access to activityLogData */ ];

const ClinicianProfileView = () => {
  // TODO: Get actual data from state/context
  // const { dashboardData, genAI } = useOutletContext(); // Example
  const currentClinician = mockCurrentClinician; // Replace with actual
  const patients = mockPatients; // Replace with actual
  const groups = mockGroups; // Replace with actual
  const notifications = mockNotifications; // Replace with actual
  const activityLog = mockActivityLog; // Replace with actual

  // TODO: Filter data based on currentClinician.id
  const followedPatients = patients.filter(p => p.followers?.includes(currentClinician.id));
  const managedGroups = groups.filter(g => g.leadClinicianId === currentClinician.id);
  const clinicianNotifications = notifications.filter(n => n.clinicianId === currentClinician.id); // Or adjust based on notification logic
  const clinicianActivityLog = activityLog.filter(log => log.clinicianId === currentClinician.id);

  // TODO: Implement mark as read for notifications

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-semibold text-gray-800 mb-6">
        {currentClinician.name}'s Profile
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column 1: Following & Managing */}
        <div className="lg:col-span-1 space-y-6">
          {/* Following Patients */}
          <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-700 mb-3">Following Patients ({followedPatients.length})</h2>
            {/* TODO: Display list of followed patients */}
            {followedPatients.length > 0 ? (
              <ul className="space-y-2 text-sm">
                {followedPatients.slice(0, 5).map(p => <li key={p.id}>{p.name}</li>)}
                {followedPatients.length > 5 && <li>...and {followedPatients.length - 5} more</li>}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">Not following any patients yet.</p>
            )}
          </div>

          {/* Managing Groups */}
          <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-700 mb-3">Managed Groups ({managedGroups.length})</h2>
            {/* TODO: Display list of managed groups */}
            {managedGroups.length > 0 ? (
              <ul className="space-y-2 text-sm">
                {managedGroups.map(g => <li key={g.id}>{g.name}</li>)}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">Not managing any groups.</p>
            )}
          </div>
        </div>

        {/* Column 2: Notifications & Activity */}
        <div className="lg:col-span-2 space-y-6">
           {/* Notifications */}
           <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-700 mb-3">Notifications ({clinicianNotifications.length})</h2>
            {/* TODO: Display list of notifications with read/unread status and actions */}
            {clinicianNotifications.length > 0 ? (
               <ul className="space-y-2 text-sm">
                 {clinicianNotifications.slice(0, 5).map(n => (
                   <li key={n.id} className={`${n.readStatus ? 'text-gray-500' : 'font-medium text-gray-800'}`}>
                     {n.message} ({new Date(n.timestamp).toLocaleTimeString()})
                     {/* TODO: Add mark as read button */}
                   </li>
                 ))}
                 {clinicianNotifications.length > 5 && <li>...and {clinicianNotifications.length - 5} more</li>}
               </ul>
             ) : (
               <p className="text-sm text-gray-500">No notifications.</p>
             )}
          </div>

          {/* Activity Log */}
          <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-700 mb-3">My Activity</h2>
            {/* TODO: Display list of activity log entries */}
             {clinicianActivityLog.length > 0 ? (
               <ul className="space-y-2 text-sm text-gray-500">
                 {clinicianActivityLog.slice(0, 10).map(log => (
                   <li key={log.id}>
                     [{new Date(log.timestamp).toLocaleString()}] {log.actionType}: {log.details}
                   </li>
                 ))}
                 {clinicianActivityLog.length > 10 && <li>...and {clinicianActivityLog.length - 10} more</li>}
               </ul>
             ) : (
               <p className="text-sm text-gray-500">No activity recorded yet.</p>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClinicianProfileView;