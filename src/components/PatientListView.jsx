import React, { useState, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom'; // Import useOutletContext
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./ui/tabs";
// Assuming Dialog, Input, Label are available after manual addition - Uncommenting now
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea"; // Import Textarea
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"; // Add Select
import { RadioGroup, RadioGroupItem } from "./ui/radio-group"; // Add RadioGroup
// Assuming ContextMenu components are available after manual addition
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  ContextMenuSub,
  ContextMenuSubTrigger,
  ContextMenuSubContent,
} from "./ui/context-menu";
import QuestionnaireStatsModal from './QuestionnaireStatsModal'; // Import the new modal
import GroupStatistics from './GroupStatistics'; // Import the new statistics component

// --- Mock Data ---

// Logged-in Clinician (as requested)
const currentClinician = { id: 'afinstad', name: 'Audun Finstad', initials: 'AF' };

// Other Clinicians (for testing followers)
const mockClinicians = [
  currentClinician,
  { id: 'csalter', name: 'Charlotte Salter', initials: 'CS' },
  { id: 'mfinstad', name: 'Malin Finstad', initials: 'MF' },
];

// Mock data - Initial state (adding followers)
const initialPatients = [
  { id: 1, initial: 'S', name: 'Sander Andersen', email: 'sander@entirebody.no', tags: ['Wearables'], groupIds: [], followers: ['afinstad'] },
  { id: 2, initial: 'M', name: 'Marte Hagelund', email: 'martehagelund@outlook.com', tags: ['Wearables'], groupIds: [], followers: [] },
  { id: 3, initial: 'E', name: 'Egil Andre Fagerland', email: 'egilfagerland@gmail.com', tags: ['Wearables', 'Sharing 7 files'], groupIds: [], followers: ['afinstad', 'csalter'] },
  { id: 4, initial: 'J', name: 'Jan Einar Vaage', email: 'jev@helsetelefonen.no', tags: [], groupIds: [], followers: [] },
  { id: 5, initial: 'F', name: 'Fredrik Hagelund', email: 'hagelund123@gmail.com', tags: [], groupIds: [], followers: [] },
  { id: 6, initial: 'P', name: 'Preben Brecke', email: 'privaterelay.appleid.com', tags: ['Wearables'], groupIds: [], followers: [] }, // Email truncated in image
  { id: 7, initial: 'd', name: 'dordi blekken', email: 'privaterelay.appleid.com', tags: [], groupIds: [], followers: [] }, // Email truncated in image
  { id: 8, initial: 'E', name: 'Even Mork', email: 'evenmork@gmail.com', tags: [], groupIds: [], followers: [] },
  { id: 9, initial: 'S', name: 'Selvi Foseide Foseide', email: 'sfoseide@hotmail.com', tags: [], groupIds: [], followers: [] },
  { id: 10, initial: 'L', name: 'Line Bruu', email: 'line@epivity.com', tags: [], groupIds: [], followers: [] },
  { id: 11, initial: 'A', name: 'Anders Berdal Vaage', email: 'anders@epivity.com', tags: ['Wearables', 'Sharing 1 file'], groupIds: [], followers: [] },
  { id: 12, initial: 'R', name: 'Ruth Foseide Thorkildsen', email: 'ruth@epivity.com', tags: ['Wearables'], groupIds: [], followers: [] },
  { id: 13, initial: 'T', name: 'Tobias Flenning', email: 'tobiasen04@icloud.com', tags: ['Wearables'], groupIds: [], followers: [] },
  { id: 14, initial: 'H', name: 'Hilde Kristine Hjemdal', email: 'hilde@epivity.com', tags: [], groupIds: [], followers: [] },
  { id: 15, initial: 'M', name: 'Morten Sandberg', email: 'morten@epivity.com', tags: ['2 unread questionnaires responses', 'Wearables', 'Sharing 1 file'], groupIds: [], followers: ['afinstad', 'mfinstad'] },
  { id: 16, initial: 'S', name: 'Sverre Sundsdal', email: 'sundsdal@gmail.com', tags: ['Wearables', 'Sharing 3 files'], groupIds: [], followers: ['afinstad'] },
];

// Mock initial groups state (adding leadClinicianId)
const initialGroups = [
    { id: 'group-1', name: 'Pilot Study', description: 'Initial pilot group for testing core features.', members: [1, 3, { type: 'email', value: 'new.pilot@example.com' }], sentQuestionnaires: [], leadClinicianId: 'afinstad' },
    { id: 'group-2', name: 'High-Risk', description: '', members: [15, 16], sentQuestionnaires: [], leadClinicianId: null },
    { id: 'group-3', name: 'Wearables Trial', description: 'Patients participating in the wearable device integration trial.', members: [1, 2, 3, 6, 11, 12, 13, 15, 16], sentQuestionnaires: [], leadClinicianId: 'csalter' }, // Added another group for testing
];

// Mock Notifications & Activity Log
const initialNotifications = []; // Example: { id: 'n1', clinicianId: 'afinstad', patientId: 1, type: 'file', message: 'Sander Andersen uploaded journal.pdf', timestamp: new Date(), readStatus: false }
const initialActivityLog = []; // Example: { id: 'a1', clinicianId: 'afinstad', actionType: 'follow_patient', details: 'Started following Sander Andersen (ID: 1)', timestamp: new Date() }
// Helper function to get group names for a patient
const getGroupNames = (patientGroupIds, groups) => {
    return patientGroupIds
        .map(groupId => groups.find(g => g.id === groupId)?.name)
        .filter(Boolean); // Filter out undefined if group not found
};

// Helper function to get clinician initials
const getClinicianInitials = (clinicianId, clinicians) => {
    return clinicians.find(c => c.id === clinicianId)?.initials || '?';
};

const PatientListView = () => {
  const { genAI } = useOutletContext(); // Get genAI from context
  // --- State Management ---
  const [cliniciansData, setCliniciansData] = useState(mockClinicians);
  const [patientsData, setPatientsData] = useState(() => {
      // Initialize patients with followers and assign initial group memberships
      const updatedPatients = initialPatients.map(p => ({
          ...p,
          // Ensure followers array exists, default to empty if not present in initialPatients definition
          followers: p.followers || [],
          groupIds: [] // Start fresh for groupIds calculation below
      }));

      initialGroups.forEach(group => {
          group.members.forEach(member => {
              if (typeof member === 'number') { // Existing patient ID
                  const patientIndex = updatedPatients.findIndex(p => p.id === member);
                  if (patientIndex !== -1 && !updatedPatients[patientIndex].groupIds.includes(group.id)) {
                      updatedPatients[patientIndex].groupIds.push(group.id);
                  }
              }
          });
      });
      return updatedPatients;
  });
  const [groupsData, setGroupsData] = useState(() => {
      // Ensure leadClinicianId exists
      return initialGroups.map(g => ({
          ...g,
          leadClinicianId: g.leadClinicianId !== undefined ? g.leadClinicianId : null,
          description: g.description || '' // Ensure description exists
      }));
  });
  const [notificationsData, setNotificationsData] = useState(initialNotifications);
  const [activityLogData, setActivityLogData] = useState(initialActivityLog);
  const [activeTab, setActiveTab] = useState('all'); // 'all' or group.id
  const [isCreateGroupModalOpen, setIsCreateGroupModalOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  // State for Add Member modal
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState(''); // Group to add member to
  const [memberType, setMemberType] = useState('existing'); // 'existing' or 'placeholder'
  const [selectedPatientId, setSelectedPatientId] = useState(''); // ID string from input/select
  const [placeholderType, setPlaceholderType] = useState('email'); // 'email' or 'phone'
  const [placeholderValue, setPlaceholderValue] = useState('');
  // State for Send Questionnaire to Group modal
  const [isSendGroupQModalOpen, setIsSendGroupQModalOpen] = useState(false);
  const [selectedQuestionnaireIdForGroup, setSelectedQuestionnaireIdForGroup] = useState('');
  const [targetGroupIdForSend, setTargetGroupIdForSend] = useState(''); // Store which group modal is for
  // State for Stats Modal
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);
  const [selectedSentQuestionnaireData, setSelectedSentQuestionnaireData] = useState(null); // Holds data for the modal

  // --- Mock Activity/Notification Logging --- (Placeholders for now)
  const logActivity = (actionType, details) => {
      console.log(`ACTIVITY LOGGED [${currentClinician.name}]: ${actionType} - ${details}`);
      const newLog = {
          id: `a${Date.now()}`,
          clinicianId: currentClinician.id,
          actionType,
          details,
          timestamp: new Date()
      };
      // In a real app, update state: setActivityLogData(prev => [...prev, newLog]);
  };

  const generateNotification = (patientId, type, message) => {
      console.log(`NOTIFICATION GENERATED for Patient ${patientId}: ${type} - ${message}`);
      const newNotification = {
          id: `n${Date.now()}`,
          // This should ideally go to all followers, but for now, just log
          clinicianId: 'all_followers', // Placeholder
          patientId,
          type,
          message,
          timestamp: new Date(),
          readStatus: false
      };
      // In a real app, update state: setNotificationsData(prev => [...prev, newNotification]);
  };

  // Memoize filtered patients based on active tab
  const filteredPatients = useMemo(() => {
    if (activeTab === 'all') {
      return patientsData;
    }
    const currentGroup = groupsData.find(g => g.id === activeTab);
    if (!currentGroup) return [];

    // Include existing patients and placeholders
    const groupMembers = [];
    currentGroup.members.forEach(member => {
        if (typeof member === 'number') { // Existing patient ID
            const patient = patientsData.find(p => p.id === member);
            if (patient) {
                groupMembers.push(patient);
            }
        } else if (typeof member === 'object' && member !== null && member.type && member.value) { // Placeholder
            groupMembers.push({
                id: `placeholder-${member.type}-${member.value}`, // Unique key for rendering
                isPlaceholder: true,
                type: member.type,
                value: member.value,
                name: `Placeholder (${member.type})`,
                email: member.type === 'email' ? member.value : '-',
                initial: '?',
                tags: ['Placeholder'],
                groupIds: [currentGroup.id] // Belongs to this group
            });
        }
    });
    return groupMembers;

  }, [activeTab, patientsData, groupsData]);

  // Handle creating a new group
  const handleCreateGroup = (e) => {
      e.preventDefault(); // Prevent default form submission if wrapped in form
      if (!newGroupName.trim()) return; // Basic validation

      const newGroup = {
          id: `group-${Date.now()}`, // Simple unique ID generation
          name: newGroupName.trim(),
          members: [],
          sentQuestionnaires: [], // Initialize sent questionnaires
      };

      setGroupsData(prevGroups => [...prevGroups, newGroup]);
      setNewGroupName(''); // Reset input
      setIsCreateGroupModalOpen(false); // Close modal
  };

  // Handle adding a member (existing or placeholder) to a group
  const handleAddMember = (e) => {
      e.preventDefault();
      if (!selectedGroupId) return; // Must select a group

      const targetGroupIndex = groupsData.findIndex(g => g.id === selectedGroupId);
      if (targetGroupIndex === -1) return; // Group not found

      let updatedGroups = [...groupsData];
      let updatedPatients = [...patientsData];

      if (memberType === 'existing') {
          const patientIdToAdd = parseInt(selectedPatientId, 10); // Assuming ID is entered/selected as number
          if (isNaN(patientIdToAdd)) return; // Invalid patient ID

          const targetPatientIndex = updatedPatients.findIndex(p => p.id === patientIdToAdd);
          if (targetPatientIndex === -1) return; // Patient not found

          // Add patient ID to group members if not already present
          if (!updatedGroups[targetGroupIndex].members.includes(patientIdToAdd)) {
              updatedGroups[targetGroupIndex] = {
                  ...updatedGroups[targetGroupIndex],
                  members: [...updatedGroups[targetGroupIndex].members, patientIdToAdd]
              };
          }

          // Add group ID to patient's groupIds if not already present
          if (!updatedPatients[targetPatientIndex].groupIds.includes(selectedGroupId)) {
              updatedPatients[targetPatientIndex] = {
                  ...updatedPatients[targetPatientIndex],
                  groupIds: [...updatedPatients[targetPatientIndex].groupIds, selectedGroupId]
              };
          }
      } else { // Placeholder
          if (!placeholderValue.trim()) return; // Placeholder value required

          const placeholder = {
              type: placeholderType,
              value: placeholderValue.trim()
          };

          // Avoid adding duplicate placeholders (simple check by value and type)
          const exists = updatedGroups[targetGroupIndex].members.some(m =>
              typeof m === 'object' && m.type === placeholder.type && m.value === placeholder.value
          );

          if (!exists) {
              updatedGroups[targetGroupIndex] = {
                  ...updatedGroups[targetGroupIndex],
                  members: [...updatedGroups[targetGroupIndex].members, placeholder]
              };
          }
      }

      setGroupsData(updatedGroups);
      setPatientsData(updatedPatients);

      // Reset modal state
      setIsAddMemberModalOpen(false);
      setSelectedGroupId('');
      setMemberType('existing');
      setSelectedPatientId('');
      setPlaceholderType('email');
      setPlaceholderValue('');
  };

  // Handle adding a patient to a specific group from context menu
  const handleAddToGroup = (patientId, groupId) => {
      setPatientsData(prevPatients =>
          prevPatients.map(p =>
              p.id === patientId && !p.groupIds.includes(groupId)
                  ? { ...p, groupIds: [...p.groupIds, groupId] }
                  : p
          )
      );
      setGroupsData(prevGroups =>
          prevGroups.map(g =>
              g.id === groupId && !g.members.includes(patientId)
                  ? { ...g, members: [...g.members, patientId] }
                  : g
          )
      );
      console.log(`Added patient ${patientId} to group ${groupId}`);
      logActivity('add_patient_to_group', `Added patient ${patientId} to group ${groupId}`);
  };

  // Placeholder for sending questionnaire
  const handleSendQuestionnaire = (patientId, questionnaireName) => {
      console.log(`TODO: Send questionnaire "${questionnaireName}" to patient ${patientId}`);
      // Here you would typically trigger an API call or another state update
      logActivity('send_questionnaire_patient', `Sent "${questionnaireName}" to patient ${patientId}`);
      generateNotification(patientId, 'questionnaire', `Questionnaire "${questionnaireName}" sent.`);
  };

  // Questionnaire list (copied from ClinicView - consider lifting state later)
  const availableQuestionnaires = [
    { id: 'q1', title: 'Consultation (standard)', type: 'ai' }, // Added type for potential future use
    { id: 'q2', title: 'First consultation (try to understand upsell)', type: 'ai' },
    { id: 'q3', title: 'Lifestyle consultation', type: 'ai' },
    { id: 'q4', title: 'Health check', type: 'strict' },
    { id: 'q5', title: 'Occupational Health', type: 'strict' },
    { id: 'q6', title: 'RAND 36', type: 'strict' },
  ];

  // Handle sending questionnaire to all members of a group and generating stats
  const handleSendQuestionnaireToGroup = async (e) => { // Make async
      e.preventDefault();
      if (!targetGroupIdForSend || !selectedQuestionnaireIdForGroup || !genAI) return;

      const group = groupsData.find(g => g.id === targetGroupIdForSend);
      const questionnaire = availableQuestionnaires.find(q => q.id === selectedQuestionnaireIdForGroup);

      if (!group || !questionnaire) return;

      const actualMembers = group.members.filter(m => typeof m === 'number');
      const memberCount = actualMembers.length;

      console.log(`Sending questionnaire "${questionnaire.title}" to ${memberCount} members of group "${group.name}"...`);

      // --- Generate Plausible Stats using Gemini ---
      let generatedStats = { seenCount: 0, openedCount: 0, answeredCount: 0, answerStats: [] }; // Default stats
      if (memberCount > 0) {
          try {
              const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }); // Or your preferred model
              const prompt = `
              Generate plausible statistics for a questionnaire titled "${questionnaire.title}" sent to ${memberCount} patients in a clinical group.
              Assume a realistic response rate and engagement.
              Provide the output as a JSON object with the following structure:
              {
                "seenCount": number (<= ${memberCount}),
                "openedCount": number (<= seenCount),
                "answeredCount": number (<= openedCount),
                "answerStats": [ // Array of objects, one for each hypothetical question
                  { "question": "Brief summary of a likely question in this questionnaire", "answers": { "Option A": percentage, "Option B": percentage, ... } },
                  { "question": "Another likely question summary", "answers": { "Yes": percentage, "No": percentage } },
                  { "question": "A likely rating scale question summary", "answers": { "1": percentage, "2": percentage, "3": percentage, "4": percentage, "5": percentage } }
                  // Include 3-5 representative questions. Percentages for each question should sum to 100.
                ]
              }
              Ensure the output is ONLY the JSON object, without any surrounding text or markdown formatting.
              `;

              console.log("Sending prompt to Gemini for stats generation...");
              const result = await model.generateContent(prompt);
              const response = result.response;
              const text = response.text();
              console.log("Gemini Raw Response:", text);

              // Attempt to parse the JSON response
              try {
                  // Clean potential markdown ```json ... ```
                  const cleanedText = text.replace(/^```json\s*|```$/g, '').trim();
                  generatedStats = JSON.parse(cleanedText);
                  console.log("Parsed Generated Stats:", generatedStats);
                  // Basic validation
                  if (typeof generatedStats.seenCount !== 'number' || typeof generatedStats.openedCount !== 'number' || typeof generatedStats.answeredCount !== 'number' || !Array.isArray(generatedStats.answerStats)) {
                      throw new Error("Generated stats JSON structure is invalid.");
                  }
              } catch (parseError) {
                  console.error("Failed to parse Gemini stats response:", parseError, "Raw text:", text);
                  // Keep default stats on error
              }

          } catch (error) {
              console.error("Error generating questionnaire stats with Gemini:", error);
              // Keep default stats on error
          }
      }
      // --- End Stat Generation ---

      // Update group state to record the sent questionnaire WITH stats
      setGroupsData(prevGroups => prevGroups.map(g =>
          g.id === targetGroupIdForSend
              ? {
                  ...g,
                  sentQuestionnaires: [
                      ...g.sentQuestionnaires,
                      {
                          questionnaireId: questionnaire.id,
                          questionnaireTitle: questionnaire.title,
                          sentAt: new Date(),
                          memberCountAtSend: memberCount, // Store how many members it was sent to
                          stats: generatedStats // Store the generated stats
                      }
                  ]
                }
              : g
      ));

      // Reset and close modal
      setIsSendGroupQModalOpen(false);
      setSelectedQuestionnaireIdForGroup('');
      setTargetGroupIdForSend('');
      logActivity('send_questionnaire_group', `Sent "${questionnaire.title}" to group "${group.name}" (${memberCount} members)`);
      // Generate notifications for each member (simplified for now)
      actualMembers.forEach(memberId => {
          generateNotification(memberId, 'questionnaire', `Questionnaire "${questionnaire.title}" sent to group "${group.name}".`);
      });
  };

  // Helper to open the modal
  const openSendGroupQModal = (groupId) => {
      setTargetGroupIdForSend(groupId);
      setSelectedQuestionnaireIdForGroup(''); // Reset selection
      setIsSendGroupQModalOpen(true);
  };

  // Helper to open the stats modal
  const openStatsModal = (sentQuestionnaireData) => {
      setSelectedSentQuestionnaireData(sentQuestionnaireData);
      setIsStatsModalOpen(true);
  };

  // --- Follow/Unfollow Handlers ---
  const handleFollowPatient = (patientId) => {
      setPatientsData(prevPatients =>
          prevPatients.map(p =>
              p.id === patientId && !p.followers.includes(currentClinician.id)
                  ? { ...p, followers: [...p.followers, currentClinician.id] }
                  : p
          )
      );
      logActivity('follow_patient', `Started following patient ${patientId}`);
      console.log(`Clinician ${currentClinician.id} started following patient ${patientId}`);
  };

  const handleUnfollowPatient = (patientId) => {
      // Check if the current clinician is the lead for any group this patient is in
      const patient = patientsData.find(p => p.id === patientId);
      if (!patient) return;

      const isLeadForPatientGroup = groupsData.some(group =>
          group.leadClinicianId === currentClinician.id &&
          patient.groupIds.includes(group.id)
      );

      if (isLeadForPatientGroup) {
          alert("Lead clinicians cannot unfollow patients in their managed groups."); // Simple alert for now
          console.warn(`Clinician ${currentClinician.id} cannot unfollow patient ${patientId} as they are lead of a group the patient belongs to.`);
          return;
      }

      setPatientsData(prevPatients =>
          prevPatients.map(p =>
              p.id === patientId
                  ? { ...p, followers: p.followers.filter(followerId => followerId !== currentClinician.id) }
                  : p
          )
      );
      logActivity('unfollow_patient', `Stopped following patient ${patientId}`);
      console.log(`Clinician ${currentClinician.id} stopped following patient ${patientId}`);
  };

  // --- Handle Group Description Change ---
  const handleDescriptionChange = (groupId, newDescription) => {
      setGroupsData(prevGroups =>
          prevGroups.map(g =>
              g.id === groupId ? { ...g, description: newDescription } : g
          )
      );
      // In a real app, you might debounce this or save on blur/button click
      console.log(`Updated description for group ${groupId}`);
      // logActivity('update_group_description', `Updated description for group ${groupId}`); // Optional logging
  };

  return (
    <div className="p-4 md:p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-semibold mb-4 text-gray-800">Patients</h1>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="flex justify-between items-center mb-4">
            <TabsList>
                <TabsTrigger value="all">All Patients</TabsTrigger>
                {groupsData.map((group) => (
                <TabsTrigger key={group.id} value={group.id}>
                    {group.name}
                </TabsTrigger>
                ))}
            </TabsList>
            <div className="space-x-2">
                {/* Create Group Button with Dialog */}
                <Dialog open={isCreateGroupModalOpen} onOpenChange={setIsCreateGroupModalOpen}>
                    <DialogTrigger asChild>
                        <Button variant="outline" size="sm">Create Group</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                        <DialogTitle>Create New Group</DialogTitle>
                        <DialogDescription>
                            Enter a name for the new patient group.
                        </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleCreateGroup}>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="group-name" className="text-right">
                                    Name
                                </Label>
                                <Input
                                    id="group-name"
                                    value={newGroupName}
                                    onChange={(e) => setNewGroupName(e.target.value)}
                                    className="col-span-3"
                                    required
                                />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit">Create Group</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>

                {/* Add Member Button with Dialog */}
                <Dialog open={isAddMemberModalOpen} onOpenChange={setIsAddMemberModalOpen}>
                    <DialogTrigger asChild>
                        <Button variant="outline" size="sm" disabled={groupsData.length === 0}>Add Member</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add Member to Group</DialogTitle>
                            <DialogDescription>Select a group and add an existing patient or a placeholder.</DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleAddMember}>
                            <div className="grid gap-4 py-4">
                                {/* Group Selection */}
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="group-select" className="text-right">Group</Label>
                                    <Select value={selectedGroupId} onValueChange={setSelectedGroupId} required>
                                        <SelectTrigger id="group-select" className="col-span-3">
                                            <SelectValue placeholder="Select a group" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {groupsData.map(group => (
                                                <SelectItem key={group.id} value={group.id}>{group.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Member Type Selection */}
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label className="text-right">Type</Label>
                                    <RadioGroup value={memberType} onValueChange={setMemberType} className="col-span-3 flex space-x-4">
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="existing" id="type-existing" />
                                            <Label htmlFor="type-existing">Existing Patient</Label>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="placeholder" id="type-placeholder" />
                                            <Label htmlFor="type-placeholder">Placeholder</Label>
                                        </div>
                                    </RadioGroup>
                                </div>

                                {/* Conditional Inputs */}
                                {memberType === 'existing' ? (
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="patient-select" className="text-right">Patient</Label>
                                        <Select value={selectedPatientId} onValueChange={setSelectedPatientId} required>
                                            <SelectTrigger id="patient-select" className="col-span-3">
                                                <SelectValue placeholder="Select an existing patient" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {patientsData
                                                    // Filter out patients already in the selected group
                                                    .filter(p => {
                                                        const group = groupsData.find(g => g.id === selectedGroupId);
                                                        // Ensure group exists and patient is not already a member (checking by ID)
                                                        return !group || !group.members.some(member => typeof member === 'number' && member === p.id);
                                                    })
                                                    .map(patient => (
                                                        <SelectItem key={patient.id} value={String(patient.id)}>
                                                            {patient.name} ({patient.email})
                                                        </SelectItem>
                                                    ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                ) : (
                                    <>
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <Label htmlFor="placeholder-type" className="text-right">Placeholder</Label>
                                            <Select value={placeholderType} onValueChange={setPlaceholderType}>
                                                <SelectTrigger id="placeholder-type" className="col-span-3">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="email">Email</SelectItem>
                                                    <SelectItem value="phone">Phone</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <Label htmlFor="placeholder-value" className="text-right">Value</Label>
                                            <Input
                                                id="placeholder-value"
                                                type={placeholderType === 'email' ? 'email' : 'tel'}
                                                value={placeholderValue}
                                                onChange={(e) => setPlaceholderValue(e.target.value)}
                                                className="col-span-3"
                                                placeholder={`Enter ${placeholderType}`}
                                                required
                                            />
                                        </div>
                                    </>
                                )}
                            </div>
                            <DialogFooter>
                                <Button type="submit">Add Member</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </div>
     {/* Misplaced follower code removed */}

        {/* Content for "All Patients" Tab */}
        <TabsContent value="all">
          <GroupStatistics patients={filteredPatients} /> {/* Add stats for All Patients */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <Table>
              <TableHeader>
                  <TableRow><TableHead className="w-12 px-4 py-3"></TableHead>
                      <TableHead className="px-4 py-3">Patient</TableHead>
                      <TableHead className="px-4 py-3">Groups</TableHead>
                      <TableHead className="px-4 py-3">Followers</TableHead> {/* New Column */}
                      <TableHead className="px-4 py-3 text-right">Tags</TableHead>
                  </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPatients.map((patient) => (
                  <ContextMenu key={patient.id}>
                      <ContextMenuTrigger asChild>
                          <TableRow className="hover:bg-gray-50 border-b last:border-b-0 data-[state=open]:bg-gray-100">
                              <TableCell className="w-12 px-4 py-3">
                              <div className={`flex items-center justify-center h-8 w-8 rounded-full ${patient.isPlaceholder ? 'bg-gray-100' : 'bg-gray-200'} text-gray-600 font-medium text-sm`}>
                                  {patient.initial}
                              </div>
                              </TableCell>
                              <TableCell className="px-4 py-3">
                              <div className={`font-medium ${patient.isPlaceholder ? 'text-gray-500 italic' : 'text-gray-900'}`}>{patient.name}</div>
                              <div className="text-sm text-gray-500">{patient.email}</div>
                              </TableCell>
                              {/* Groups Column */}
                              <TableCell className="px-4 py-3">
                                  <div className="flex flex-wrap gap-1">
                                      {getGroupNames(patient.groupIds, groupsData).map(groupName => (
                                          <Badge key={groupName} variant="secondary" className="text-xs">
                                              {groupName}
                                          </Badge>
                                      ))}
                                  </div>
                              </TableCell>
                              {/* Followers Column */}
                              <TableCell className="px-4 py-3">
                                  <div className="flex -space-x-2 overflow-hidden">
                                      {(patient.followers || []).map(followerId => (
                                          <div key={followerId} title={cliniciansData.find(c=>c.id === followerId)?.name || 'Unknown Clinician'} className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-gray-300 flex items-center justify-center text-xs font-medium text-gray-700">
                                              {getClinicianInitials(followerId, cliniciansData)}
                                          </div>
                                      ))}
                                      {(patient.followers || []).length === 0 && <span className="text-xs text-gray-400">-</span>}
                                  </div>
                              </TableCell>
                              <TableCell className="px-4 py-3 text-right">
                              <div className="flex justify-end space-x-2">
                                  {patient.tags.map((tag, index) => (
                                  <Badge
                                      key={index}
                                      variant={patient.isPlaceholder ? 'outline' : tag.includes('unread') ? "destructive" : tag.includes('Sharing') ? "secondary" : "outline"}
                                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                                      patient.isPlaceholder ? 'bg-gray-100 text-gray-600' :
                                      tag.includes('unread') ? 'bg-red-100 text-red-700' :
                                      tag.includes('Sharing') ? 'bg-blue-100 text-blue-700' :
                                      tag.includes('Wearables') ? 'bg-yellow-100 text-yellow-700' :
                                      'bg-gray-100 text-gray-600' // Default/fallback
                                      }`}
                                  >
                                      {tag}
                                  </Badge>
                                  ))}
                              </div>
                              </TableCell>
                          </TableRow>
                      </ContextMenuTrigger>
                      {!patient.isPlaceholder && ( // Only show menu for actual patients
                          <ContextMenuContent>
                              <ContextMenuSub>
                                  <ContextMenuSubTrigger>Add to Group</ContextMenuSubTrigger>
                                  <ContextMenuSubContent>
                                      {groupsData
                                          .filter(group => !patient.groupIds.includes(group.id)) // Show groups patient is not in
                                          .map(group => (
                                              <ContextMenuItem key={group.id} onSelect={() => handleAddToGroup(patient.id, group.id)}>
                                                  {group.name}
                                              </ContextMenuItem>
                                          ))
                                      }
                                      {groupsData.filter(group => !patient.groupIds.includes(group.id)).length === 0 && (
                                          <ContextMenuItem disabled>No available groups</ContextMenuItem>
                                      )}
                                  </ContextMenuSubContent>
                              </ContextMenuSub>
                              <ContextMenuSub>
                                  <ContextMenuSubTrigger>Send Questionnaire</ContextMenuSubTrigger>
                                  <ContextMenuSubContent>
                                      {availableQuestionnaires.map(questionnaire => (
                                          <ContextMenuItem key={questionnaire.id} onSelect={() => handleSendQuestionnaire(patient.id, questionnaire.title)}>
                                              {questionnaire.title}
                                          </ContextMenuItem>
                                      ))}
                                      {/* Add more items or logic as needed */}
                                  </ContextMenuSubContent>
                              </ContextMenuSub>
                              <ContextMenuItem
                                 onSelect={() => handleFollowPatient(patient.id)}
                                 disabled={patient.followers.includes(currentClinician.id)}
                               >
                                 Follow Patient
                              </ContextMenuItem>
                              <ContextMenuItem
                                 onSelect={() => handleUnfollowPatient(patient.id)}
                                 disabled={!patient.followers.includes(currentClinician.id) || groupsData.some(g => g.leadClinicianId === currentClinician.id && patient.groupIds.includes(g.id))}
                               >
                                 Unfollow Patient
                              </ContextMenuItem>
                          </ContextMenuContent>
                      )}
                  </ContextMenu>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* Content for each Group Tab */}
        {groupsData.map((group) => (
            <TabsContent key={group.id} value={group.id}>
                {/* Display Lead Clinician */}
                {group.leadClinicianId && (
                    <div className="mb-3 text-sm text-gray-600">
                        Lead Clinician: <span className="font-medium">{cliniciansData.find(c => c.id === group.leadClinicianId)?.name || 'Unknown'}</span>
                    </div>
                )}
                {/* Group Notes Textarea */}
                <div className="mb-4">
                    {/* Label removed as requested */}
                    <Textarea
                        id={`group-desc-${group.id}`} // ID remains for accessibility if needed elsewhere
                        placeholder="Add a note for this group..."
                        value={group.description}
                        onChange={(e) => handleDescriptionChange(group.id, e.target.value)}
                        className="text-sm min-h-[60px]" // Adjust styling as needed
                    />
                </div>

                <GroupStatistics patients={filteredPatients} /> {/* Add stats for this Group */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <Table>
                        {/* Consistent Table Header */}
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-12 px-4 py-3"></TableHead> {/* Initial */}
                                <TableHead className="px-4 py-3">Member</TableHead>
                                <TableHead className="px-4 py-3 text-right">Tags / Type</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredPatients // Already filtered for this group tab
                                .map((member) => (
                                <ContextMenu key={member.id}>
                                    <ContextMenuTrigger asChild>
                                        <TableRow className="hover:bg-gray-50 border-b last:border-b-0 data-[state=open]:bg-gray-100">
                                            <TableCell className="w-12 px-4 py-3">
                                            <div className={`flex items-center justify-center h-8 w-8 rounded-full ${member.isPlaceholder ? 'bg-gray-100' : 'bg-gray-200'} text-gray-600 font-medium text-sm`}>
                                                {member.initial}
                                            </div>
                                            </TableCell>
                                            <TableCell className="px-4 py-3">
                                            <div className={`font-medium ${member.isPlaceholder ? 'text-gray-500 italic' : 'text-gray-900'}`}>{member.name}</div>
                                            <div className="text-sm text-gray-500">{member.email}</div>
                                            </TableCell>
                                            <TableCell className="px-4 py-3 text-right">
                                                {member.isPlaceholder ? (
                                                    <Badge variant="outline" className="text-xs">{`Placeholder: ${member.type}`}</Badge>
                                                ) : (
                                                    <div className="flex justify-end space-x-2">
                                                        {member.tags.map((tag, index) => (
                                                        <Badge
                                                            key={index}
                                                            variant={tag.includes('unread') ? "destructive" : tag.includes('Sharing') ? "secondary" : "outline"}
                                                            className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                                                            tag.includes('unread') ? 'bg-red-100 text-red-700' :
                                                            tag.includes('Sharing') ? 'bg-blue-100 text-blue-700' :
                                                            tag.includes('Wearables') ? 'bg-yellow-100 text-yellow-700' :
                                                            'bg-gray-100 text-gray-600' // Default/fallback
                                                            }`}
                                                        >
                                                            {tag}
                                                        </Badge>
                                                        ))}
                                                    </div>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    </ContextMenuTrigger>
                                    {!member.isPlaceholder && ( // Only show menu for actual patients
                                        <ContextMenuContent>
                                            <ContextMenuSub>
                                                <ContextMenuSubTrigger>Add to Group</ContextMenuSubTrigger>
                                                <ContextMenuSubContent>
                                                    {groupsData
                                                        .filter(g => !member.groupIds.includes(g.id)) // Show groups patient is not in
                                                        .map(g => (
                                                            <ContextMenuItem key={g.id} onSelect={() => handleAddToGroup(member.id, g.id)}>
                                                                {g.name}
                                                            </ContextMenuItem>
                                                        ))
                                                    }
                                                    {groupsData.filter(g => !member.groupIds.includes(g.id)).length === 0 && (
                                                        <ContextMenuItem disabled>No available groups</ContextMenuItem>
                                                    )}
                                                </ContextMenuSubContent>
                                            </ContextMenuSub>
                                            <ContextMenuSub>
                                                <ContextMenuSubTrigger>Send Questionnaire</ContextMenuSubTrigger>
                                                <ContextMenuSubContent>
                                                    {availableQuestionnaires.map(questionnaire => (
                                                        <ContextMenuItem key={questionnaire.id} onSelect={() => handleSendQuestionnaire(member.id, questionnaire.title)}>
                                                            {questionnaire.title}
                                                        </ContextMenuItem>
                                                    ))}
                                                </ContextMenuSubContent>
                                            </ContextMenuSub>
                                        </ContextMenuContent>
                                    )}
                                </ContextMenu>
                            ))}
                        </TableBody>
                    </Table>
                </div>

                {/* Group Actions Section */}
                <div className="mt-6 p-4 border-t border-gray-200">
                    <h3 className="text-md font-semibold text-gray-700 mb-3">Group Actions</h3>
                    <div className="flex items-center justify-between mb-4">
                        <p className="text-sm text-gray-600">Send a questionnaire to all members of this group.</p>
                        {/* Send Questionnaire to Group Button */}
                        <Dialog open={isSendGroupQModalOpen && targetGroupIdForSend === group.id} onOpenChange={(isOpen) => { if (!isOpen) { setIsSendGroupQModalOpen(false); setTargetGroupIdForSend(''); } else { openSendGroupQModal(group.id); } }}>
                            <DialogTrigger asChild>
                                <Button variant="outline" size="sm" onClick={() => openSendGroupQModal(group.id)}>
                                    Send Questionnaire to All
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Send Questionnaire to Group: {group.name}</DialogTitle>
                                    <DialogDescription>Select a questionnaire to send to all non-placeholder members.</DialogDescription>
                                </DialogHeader>
                                <form onSubmit={handleSendQuestionnaireToGroup}>
                                    <div className="grid gap-4 py-4">
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <Label htmlFor="questionnaire-select-group" className="text-right">Questionnaire</Label>
                                            <Select value={selectedQuestionnaireIdForGroup} onValueChange={setSelectedQuestionnaireIdForGroup} required>
                                                <SelectTrigger id="questionnaire-select-group" className="col-span-3">
                                                    <SelectValue placeholder="Select a questionnaire" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {availableQuestionnaires.map(q => (
                                                        <SelectItem key={q.id} value={q.id}>{q.title}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button type="submit">Send to Group</Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>

                    {/* Display Sent Questionnaires */}
                    {group.sentQuestionnaires && group.sentQuestionnaires.length > 0 && (
                        <div>
                            <h4 className="text-sm font-medium text-gray-600 mb-2">Sent Questionnaires:</h4>
                            <ul className="list-disc list-inside space-y-1 text-sm text-gray-500">
                                {group.sentQuestionnaires.map((sentQ, index) => (
                                    <li key={index} className="cursor-pointer hover:text-blue-600" onClick={() => openStatsModal(sentQ)}>
                                        {sentQ.questionnaireTitle} (Sent: {new Date(sentQ.sentAt).toLocaleString()})
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </TabsContent>
        ))}

      </Tabs>

      {/* Render the Stats Modal */}
      <QuestionnaireStatsModal
        isOpen={isStatsModalOpen}
        onClose={() => setIsStatsModalOpen(false)}
        data={selectedSentQuestionnaireData}
      />

      {/* Other Dialog components are integrated above */}

    </div>
  );
};

export default PatientListView;