# Patient Groups Feature Plan

## 1. Overview

Implement functionality to create and manage patient groups within the `PatientListView`. Users should be able to:
*   View patients filtered by group using tabs.
*   See group membership on the main patient list.
*   Create new groups.
*   Add existing patients or placeholders (email/phone) to groups.

## 2. Data Structure

*   **Groups:** An array of group objects, managed in component state.
    ```javascript
    [
      {
        id: 'group-1', // Unique ID
        name: 'Pilot Study Group',
        members: [
          1, // Existing patient ID
          5, // Existing patient ID
          { type: 'email', value: 'new.patient@email.com' }, // Placeholder
          { type: 'phone', value: '+1234567890' } // Placeholder
        ]
      },
      // ... more groups
    ]
    ```
*   **Patients:** The existing patient array will be augmented with a `groupIds` array.
    ```javascript
    [
      {
        id: 1,
        initial: 'S',
        name: 'Sander Andersen',
        email: 'sander@entirebody.no',
        tags: ['Wearables'],
        groupIds: ['group-1'] // Array of group IDs the patient belongs to
      },
      // ... more patients
    ]
    ```

## 3. UI Changes (`PatientListView.jsx`)

*   **Tabs (`shadcn/ui Tabs`):** Add above the table.
    *   First tab: "All Patients".
    *   Subsequent tabs: Dynamically generated for each group.
*   **Group Management:** Add buttons (e.g., "Create Group", "Add Member") near the tabs, triggering modals.
*   **Modals (`shadcn/ui Dialog`):**
    *   **Create Group:** Input for group name.
    *   **Add Member:** Select group, search/select existing patient OR input placeholder email/phone.
*   **Patient Table (`shadcn/ui Table`):**
    *   **Filtering:** Display patients based on the active tab.
    *   **Group Display (All Patients Tab):** Add a column or badges next to patient names to show group membership(s).
    *   **Placeholder Display (Group Tabs):** Display placeholder entries (email/phone) within the group's member list, potentially styled differently.

## 4. Component & State Management

*   **Required `shadcn/ui` Components:** `Tabs`, `Dialog`, `Input`, `Button`, `Badge` (already added), `Table` (already added).
*   **State Variables (`PatientListView.jsx`):**
    *   `groups`: Array holding group data.
    *   `patients`: Array holding patient data (updated with `groupIds`).
    *   `activeTab`: String indicating the currently selected tab (e.g., 'all' or a group ID).
    *   `isCreateGroupModalOpen`: Boolean.
    *   `isAddMemberModalOpen`: Boolean.
    *   State for modal inputs (new group name, selected group for adding members, member identifier).

## 5. Functionality

*   **Tab Switching:** Update `activeTab` state and filter the displayed patient list accordingly.
*   **Create Group:** Handle modal submission, add a new group object to the `groups` state.
*   **Add Member:** Handle modal submission, update the relevant group's `members` array in `groups` state. If an existing patient is added, also update that patient's `groupIds` array in the `patients` state.

## 6. Visual Plan (Conceptual)

```mermaid
graph TD
    subgraph PatientListView Component
        A[Tabs Navigation] --> B{Tab: All Patients};
        A --> C{Tab: Group 1};
        A --> D{Tab: Group ...};
        A --> E[Management Buttons (Create Group, Add Member)];

        subgraph Table Display Area
            F[Patient Table]
        end

        B --> F -- Shows all patients --> G[Group Badges in Row];
        C --> F -- Shows Group 1 members --> H[Placeholder Rows];
        D --> F -- Shows Group ... members --> H;

        E --> I[Create Group Modal];
        E --> J[Add Member Modal];
    end

    subgraph State Management
        K[Groups Data (incl. members)];
        L[Patients Data (incl. groupIds)];
        M[Active Tab State];
        N[Modal States];
    end

    I --> K;
    J --> K;
    J --> L;
    M --> A;
    M --> F;
    N --> I;
    N --> J;

    K --> C;
    K --> D;
    K --> F;
    L --> F;