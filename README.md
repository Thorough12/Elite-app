# Elite App

This repository contains the Elite App, including its React Native mobile applications and frontend web parts.

## Project Structure

This repository contains three main sub-projects:

- **`elite-app/`**: The core React Native mobile application for the main Elite platform.
- **`elite-home-care-frontend/`**: The frontend web application parts associated with the project (React/Vite).
- **`elite_homecare-backend/`**: The backend Python Django service API.

---

## 🚀 Getting Started

Instructions for installing dependencies and running each of the three sub-projects.


### 1. Mobile Application (`elite-app`)

## Project Overview
The "Elite" application is built using the `@react-native-community/cli`. It is equipped with advanced state management, robust API handling, and real-time backend synchronization using Firebase.

## Prerequisites & Dependencies
Ensure your development environment has Node.js, Watchman, Ruby, JDK, Android Studio, and Xcode installed.

### Key Dependencies
This app heavily relies on modern React Native ecosystem tools:
- **Core Framework**: `react-native` (0.81.0), `react` (19.1.0)
- **Navigation**: `@react-navigation/native`, `native-stack`, `bottom-tabs`, `material-top-tabs`
- **State Management**: `@reduxjs/toolkit`, `react-redux`
- **API & Data Fetching**: `axios`, `@tanstack/react-query`
- **Backend & Real-time**: `@react-native-firebase/app`, `auth`, `firestore`, `database`, `messaging`
- **UI & Animations**: `react-native-reanimated`, `react-native-gesture-handler`, `react-native-paper`, `@gorhom/bottom-sheet`, `react-native-fast-image`
- **Forms & Validation**: `formik`, `yup`
- **Others**: `react-i18next` for localization, `react-native-permissions` for hardware access, geolocation, signature canvas, simple-toast.

## Getting Started

### 1. Installation
First, install the necessary node modules and iOS pods:
```bash
# Install node dependencies

yarn install

# Install iOS Pods
cd ios && pod install && cd ..
```

### 2. Start the Metro Server
Start the Metro bundler:
```bash

yarn start
```

### 3. Run the Application
Open a new terminal while Metro is running, and launch the app:

**For Android**:
```bash

yarn android
```

**For iOS**:
```bash

yarn ios
```

## User Flows

The application dynamically routes users based on their roles:

### 1. Caregiver Flow
- **Authentication**: Sign In, Sign Up, 2FA, Forgot Password.
- **Home Dashboard**: View Assigned Shifts, Open Shifts, and Upcoming Shifts.
- **Patient Management**: Detailed views of Patient Profiles (Client Needs) inside the `PatientDetailsScreen`.
- **Scheduling**: Accept, Reject, or Confirm schedules (via specialized modals).
- **Electronic Visit Verification (EVV)**: Strict check-in and clock-out mechanisms with geolocation data inside the app.
- **Trainings & Assessments**: Access continuous learning modules and undertake caregiver assessments via the `Training` and `Assesment` modules.
- **Emergency feature**: Dedicated Emergency triggering screen.
- **History & Notifications**: Track past jobs, earnings (`CareGiverHistory`), and receive real-time push notifications (`Notification`).

### 2. Client Flow
- **Authentication**: Sign In, Sign Up, 2FA, Forgot Password.
- **Home Dashboard**: High-level overview of services and bookings.
- **Service Discovery**: Browse `CategoryListing` and `CaregiverListing` based on specific care needs.
- **Appointments**: View details, book new appointments, and track past/ongoing schedules (`Past.tsx`, `Ongoing.tsx`).
- **Emergency**: Client-side triggers for immediate help (`MyEmergencyList.tsx`, `Emergency.tsx`).
- **Profile & Settings**: Manage multiple addresses (`AddAddress.tsx`), preferences, and support/help functionalities (`Support.tsx`, `Help.tsx`).
- **Communications**: Real-time chat (`Chat.tsx`) with assigned caregivers and support.

## API Architecture & Usage

The application uses a logically separated, highly-typed API structure wrapped in `@tanstack/react-query` to leverage automated caching, refetching, and state management without bloated redux actions.

### 1. Structure
API calls are organized inside the `src/Utils/` folder:
- **`ClientApi/` folder**: Contains Client-specific APIs (`Caregiver.ts`, `Emergency.ts`, `Services.ts`).
- **`apiAppointmentsMethods.ts`**: Handles CRUD for all scheduling, rejecting/accepting shifts.
- **`apiCheckInAndOut.ts`**: Powers the EVV timer/location features and clock-in/clock-outs.
- **`apiTrainingMethods.ts`**: Fetch courses and training materials for Caregivers.
- **`apiComplainsForm.ts`**: Handles support tickets and user complaints/forms.
- **`apiCommonMethods.ts`**: Generic methods reused across the app (like uploading endpoints).

### 2. Usage
Most API interactions use predefined hooks leveraging React Query and Axios interceptors. 
- **Queries (`useQuery`)**: To be used actively inside view components (e.g. `HomeScreen.tsx`, `CategoryListing.tsx`) to pull caregiver details or shift data asynchronously, ensuring rapid load times with auto-cached content.
- **Mutations (`useMutation`)**: Attach these securely to user-initiated actions, such as `onPress` buttons for accepting an appointment. Callbacks attached here (`onSuccess` / `onError`) should be utilized to show in-app toasts (`react-native-simple-toast` or similar notification systems) to display actionable success/failure alerts.

### 3. API Endpoints Summary

Below is a classified list of the primary backend endpoints integrated into the app for various workflows (sourced from the main endpoint constants):

- **Authentication & User Profile**
  - **Login/Register**: `/auth/login`, `/auth/register`, `/auth/login/social`
  - **Password Management**: `/auth/forget-password`, `/auth/verify-otp`, `/auth/resetpassword`, `/profile/change-password`
  - **Profile Management**: `/profile/view-profile`, `/profile/edit-profile`, `/profile/delete-account`, `/profile/change-language`

- **Caregiver Scheduling & EVV**
  - **Appointments**: `/agency/view-schedule/...` (handles accept, reject, ongoing, pending, finished, reschedule actions)
  - **Shifts**: `/agency/view-open-shift`, `/agency/change-schedule/`
  - **EVV (Electronic Visit Verification)**: `/agency/schedule/check-in`, `/agency/schedule/check-out/`, `/agency/caregiver-evv`
  - **Job Board**: `/agency/job-list`, `/agency/job-apply`
  - **Assessments**: `/agency/upcoming-assessment`

- **Client Discovery & Services**
  - **Care Plans & Services**: `/agency/care-plans`, `/agency/service-list`
  - **Caregiver Discovery**: `/agency/caregivers`, `/agency/view-caregiver/`
  - **Emergencies**: `/agency/add-emergency-schedule`, `/agency/view-emergency-schedule`

- **Training & Education (Caregiver)**
  - **Courses**: `/agency/courses-all`, `/agency/search-courses`, `/agency/courses-ongoing`, `/agency/course-category-dropdown`
  - **Video & Certificates**: `/agency/course-videos/course`, `/agency/videos`, `/agency/generate-certificate`, `/agency/certificates`

- **Core Features & Settings**
  - **Notifications**: `/core/notification`, `/core/fcm-token`, `/core/send-message`
  - **File Operations**: `/core/upload-file`, `/core/upload-audio-recording`
  - **Help & Legal**: `/core/support`, `/core/terms-condition`, `/core/privacy-policy`

## Troubleshooting

If you encounter issues during the setup phase or while running Metro:
- Clear React Native Packager Cache: `yarn start -- --reset-cache`
- iOS Build Issues: Clean Xcode derived data or retry pod installations (`cd ios && pod deintegrate && pod install`).
- Review native logs using Android Studio Logcat or Xcode Output.

## Firestore Chat Data Structure

Real-time chat is architected using Firebase Firestore references to optimize rendering speed.

```
users
  └── userId1
      ├── full_name: "John Doe"
      ├── profile_picture_url: "https://..."
      ├── ...
      └── chats
          └── chatId123
              ├── chat: (ref to chats/chatId123)
              ├── receiver: (ref to users/userId2)
              ├── lastMessage: (ref to chats/chatId123/messages/messageId456)
              ├── unreadCount: 2
              └── pinned: false

chats
  └── chatId123
      ├── members: ["userId1", "userId2"]
      ├── isGroup: false
      ├── createdAt: <timestamp>
      ├── lastMessage: (ref to messages/messageId456)
      ├── lastMessageTime: <timestamp>
      └── messages
          └── messageId456
              ├── messageId: "messageId456"
              ├── senderId: "userId1"
              ├── text: "Hello!"
              ├── timestamp: <timestamp>
              ├── type: "text"
              ├── isSeen: false
              └── ...etc
```

### Field Descriptions
- `users/{userId}`: User profile document.
- `users/{userId}/chats/{chatId}`: Reference to each chat the user is part of, with metadata for fast chat list queries.
- `chats/{chatId}`: Chat room document, with members and metadata.
- `chats/{chatId}/messages/{messageId}`: Each message in the chat, with sender, content, timestamp, and type.

```

### 2. Frontend Web App (`elite-home-care-frontend`)

**Prerequisites:** Node.js (v18+), npm or bun.

```bash
cd elite-home-care-frontend

# Install dependencies
npm install  # or bun install

# Start the development server
npm run dev  # or bun run dev
```

### 3. Backend Service (`elite_homecare-backend`)

**Prerequisites:** Python 3.8+, pip, virtual environment (recommended).

```bash
cd elite_homecare-backend

# (Optional) Create and activate a virtual environment
python -m venv venv
source venv/bin/activate  # On Windows use: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the Django development server
python manage.py runserver
```

---