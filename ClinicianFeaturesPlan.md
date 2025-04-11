# Plan: Enhanced Clinician Features

This plan outlines the steps to implement enhanced features for clinicians, focusing on personalization, following/management relationships, notifications, and activity tracking.

**I. Foundational Data Model & State Setup**

*   **Goal:** Define the necessary data structures and establish initial mock data to support the new features.
*   **Steps:**
    1.  **Clinician Data:** Define a structure/interface for clinicians (e.g., `{ id: string, name: string, initials: string }`) and create mock data, including `currentClinician = { id: 'afinstad', name: 'Audun Finstad', initials: 'AF' }`.
    2.  **Patient Data:** Add a `followers: string[]` array to the patient data structure (initially empty or with mock follower IDs).
    3.  **Group Data:** Add a `leadClinicianId: string | null` field to the group data structure (initially null or assigned to 'afinstad' for some groups).
    4.  **Notification Data:** Define a structure for notifications (e.g., `{ id: string, clinicianId: string, patientId: string, type: 'file' | 'task' | 'message', message: string, timestamp: Date, readStatus: boolean }`) and create an empty mock array.
    5.  **Activity Log Data:** Define a structure for activity logs (e.g., `{ id: string, clinicianId: string, actionType: string, details: string, timestamp: Date }`) and create an empty mock array.
    6.  **State Management:** For now, manage this mock data using `useState` within the relevant top-level component (likely `App.jsx` or where `PatientListView` and the future `ClinicianProfileView` are rendered) or potentially a simple context provider.

**II. UI Enhancements in `PatientListView.jsx`**

*   **Goal:** Integrate following/lead clinician information and actions into the existing patient list.
*   **Steps:**
    1.  **Followers Column:** Add a new table column displaying clinician initials (e.g., circular badges with "AF") based on the `patient.followers` array. Fetch clinician initials from the mock clinician data.
    2.  **Follow/Unfollow Action:**
        *   Add "Follow Patient" / "Unfollow Patient" options to the patient row's right-click context menu.
        *   Implement the handler functions (`handleFollowPatient`, `handleUnfollowPatient`) to update the `patient.followers` array in the mock state.
        *   Ensure the handler checks if the `currentClinician` is the `leadClinician` for any group the patient belongs to; if so, disable/prevent unfollowing.
    3.  **Lead Clinician Display:** On group-specific tabs, display the name of the `leadClinician` (fetched from mock clinician data using `group.leadClinicianId`) prominently (e.g., below the group name or tab title).
    4.  **(Optional Initial Step) Lead Clinician Assignment:** Add a simple mechanism (e.g., a button next to the lead clinician display or a context menu item on the group tab) to *simulate* assigning the `currentClinician` as the lead for the viewed group (updating `group.leadClinicianId` in mock state).

**III. Sidebar Modification & New Profile View Route**

*   **Goal:** Create the entry point for the clinician's personal view.
*   **Steps:**
    1.  **Modify `Sidebar.jsx`:** Locate the cogwheel icon/button (likely near the bottom). Change its icon (e.g., to a user icon or the clinician's initials) and update its link/navigation action to point to a new route (e.g., `/profile`).
    2.  **Routing:** Add the `/profile` route in the application's router setup, associating it with the new `ClinicianProfileView` component.

**IV. Create `ClinicianProfileView.jsx` Component**

*   **Goal:** Build the new view displaying personalized clinician information.
*   **Steps:**
    1.  **Component Structure:** Create the basic `ClinicianProfileView.jsx` file and component structure.
    2.  **Data Fetching (Mock):** Access the mock state (patients, groups, notifications, activity logs, `currentClinician`).
    3.  **Display Followed Patients:** Filter the `patients` data to show only those where `patient.followers.includes(currentClinician.id)`. Display this list.
    4.  **Display Managed Groups:** Filter the `groups` data to show only those where `group.leadClinicianId === currentClinician.id`. Display this list.
    5.  **Display Notification Feed:**
        *   Filter the `notifications` data for `notification.clinicianId === currentClinician.id`.
        *   Display the notifications, including message, patient context, timestamp, and read status.
        *   Add a button/action to mark notifications as read (updating `notification.readStatus` in mock state).
    6.  **Display Activity Log:** Filter the `activityLog` data for `log.clinicianId === currentClinician.id`. Display a simple list of actions and timestamps.

**V. Implement Mock Notification & Logging Logic**

*   **Goal:** Simulate the creation of notifications and activity logs based on actions.
*   **Steps:**
    1.  **Mock Functions:** Create simple utility functions (e.g., `generateNotification`, `logClinicianActivity`) that take relevant parameters and add new entries to the mock `notifications` and `activityLog` arrays in the state.
    2.  **Integration Points:** Identify where actions occur that should trigger these (e.g., inside mock handlers for file uploads, task completions, message sending, task creation) and call the appropriate mock function. *This step might require identifying or creating placeholder handlers if they don't exist.*

**Mermaid Diagram:**

```mermaid
graph TD
    subgraph Data & State (Mock)
        Clinicians[Clinicians Data (incl. currentClinician)]
        Patients[Patients Data (with followers)]
        Groups[Groups Data (with leadClinicianId)]
        Notifications[Notifications Data]
        ActivityLog[Activity Log Data]
        AppState[App State (useState/Context)] -- Manages --> Clinicians & Patients & Groups & Notifications & ActivityLog
    end

    subgraph UI Components
        Sidebar[Sidebar.jsx] -- Navigates to --> ProfileRoute{Route: /profile}
        ProfileRoute -- Renders --> CPV[ClinicianProfileView.jsx]
        PLV[PatientListView.jsx]
        App[App.jsx / Main Layout] -- Contains --> Sidebar & PLV & ProfileRoute
    end

    subgraph Core Logic
        FollowLogic[Follow/Unfollow Handler]
        LeadLogic[Assign Lead Handler (Mock)]
        NotifyLogic[Mock Notification Generation]
        LogLogic[Mock Activity Logging]
        DisplayLogic[Filtering & Display in CPV/PLV]
    end

    AppState -- Provides Data --> PLV & CPV
    PLV -- Uses --> DisplayLogic
    PLV -- Triggers --> FollowLogic
    PLV -- Triggers --> LeadLogic
    CPV -- Uses --> DisplayLogic

    FollowLogic -- Updates --> Patients
    LeadLogic -- Updates --> Groups
    NotifyLogic -- Updates --> Notifications
    LogLogic -- Updates --> ActivityLog

    ActionEvents{Simulated Actions<br/>(Upload, Task Complete, Message Sent, Task Created)} -- Triggers --> NotifyLogic & LogLogic

    Sidebar -- Action --> ProfileRoute

    style Clinicians fill:#f9f,stroke:#333,stroke-width:2px
    style Patients fill:#f9f,stroke:#333,stroke-width:2px
    style Groups fill:#f9f,stroke:#333,stroke-width:2px
    style Notifications fill:#f9f,stroke:#333,stroke-width:2px
    style ActivityLog fill:#f9f,stroke:#333,stroke-width:2px
    style AppState fill:#ffc,stroke:#333,stroke-width:2px
    style Sidebar fill:#ccf,stroke:#333,stroke-width:2px
    style PLV fill:#ccf,stroke:#333,stroke-width:2px
    style CPV fill:#ccf,stroke:#333,stroke-width:2px
    style App fill:#ccf,stroke:#333,stroke-width:2px
    style ProfileRoute fill:#eef,stroke:#333,stroke-width:1px