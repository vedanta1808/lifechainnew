# Reminders, Status Tracking & Role-Based Access Guide

## ✅ Implementation Complete

Full implementation of automatic reminders, document status tracking, expiry alerts, and role-based access control.

## 🎯 Features Implemented

### 1. Automatic Reminders ✅
- **Pending Uploads**: Reminds users to upload documents
- **Expired Documents**: Alerts when documents expire
- **Unverified Documents**: Reminds about pending verification
- **Expiring Soon**: Alerts 7 days before expiry
- **Smart Scheduling**: Frequency increases based on urgency

### 2. Document Status Tracking ✅
- **uploaded**: Document uploaded but not verified
- **not_uploaded**: Document not yet uploaded
- **verified**: Document verified successfully
- **pending**: Document uploaded, verification pending
- **expired**: Document has expired
- **tampered**: Document hash mismatch detected

### 3. Dashboard Status Display ✅
- Status cards showing counts for each status
- Color-coded status badges on documents
- Real-time status updates
- Visual indicators for all statuses

### 4. Expiry Alerts ✅
- Automatic detection of expiring documents
- Alerts 7 days before expiry
- Daily reminders for expired documents
- Priority-based alert system

### 5. Smart Reminder Scheduling ✅
- **Expired**: Daily reminders
- **Expiring Soon (≤7 days)**: Daily reminders
- **Pending (3+ days)**: Every 3 days
- **Unverified (1+ days)**: Weekly reminders
- Frequency increases with reminder count

### 6. Tamper Detection ✅
- Automatic hash comparison
- Detects document modifications
- Shows "Tampered" status
- Alerts user immediately

### 7. Role-Based Access Control ✅
- **User**: Can upload, cannot verify
- **Issuer**: Can upload and verify
- **Admin**: Full access (upload, verify, delete, manage users, view reports)

## 📁 Files Created

### Frontend
- `src/utils/documentStatus.ts` - Status management
- `src/utils/reminders.ts` - Reminder system
- `src/utils/roles.ts` - Role-based access control
- `src/components/ReminderNotifications.tsx` - Reminder display
- `src/components/DocumentStatusBadge.tsx` - Status badges
- `src/components/DashboardStatus.tsx` - Status statistics
- `src/components/RoleSelector.tsx` - Role switcher

### Backend
- `backend/api/reminders.js` - Reminder API
- `backend/api/roles.js` - Role management API
- Updated `backend/server.js` - Integrated routes

## 🚀 How to Use

### Access Dashboard
Navigate to: `http://localhost:5173/dashboard`

### View Reminders
- Reminders appear at the top of Dashboard
- Shows pending, expired, and unverified documents
- Click X to dismiss reminders
- Reminders auto-refresh every minute

### View Status
- Status cards show counts for each status
- Each document shows status badge
- Status updates automatically

### Change Role
1. Click role selector (top right)
2. Select: User, Issuer, or Admin
3. Permissions update automatically

### Role Permissions

**User:**
- ✅ Upload documents
- ❌ Verify documents
- ❌ Delete documents
- ❌ View all documents
- ❌ Manage users

**Issuer:**
- ✅ Upload documents
- ✅ Verify documents
- ❌ Delete documents
- ❌ View all documents
- ❌ Manage users

**Admin:**
- ✅ Upload documents
- ✅ Verify documents
- ✅ Delete documents
- ✅ View all documents
- ✅ Manage users
- ✅ View reports

## 🔔 Reminder Types

### Pending Upload
- **Trigger**: Document not uploaded
- **Priority**: Medium
- **Frequency**: Weekly

### Expired
- **Trigger**: Document expiry date passed
- **Priority**: Urgent
- **Frequency**: Daily

### Expiring Soon
- **Trigger**: Document expires in ≤7 days
- **Priority**: High/Urgent
- **Frequency**: Daily

### Unverified
- **Trigger**: Document uploaded but not verified for 3+ days
- **Priority**: High/Medium
- **Frequency**: Every 3 days

## 📊 Status Calculation

Status is calculated based on:
1. **Tampered**: Hash mismatch detected
2. **Expired**: Expiry date passed
3. **Verified**: Has verification timestamp
4. **Pending**: Uploaded but not verified
5. **Uploaded**: Has upload timestamp
6. **Not Uploaded**: Default status

## 🔐 Role-Based Features

### User Role
- Can upload documents
- Can view own documents
- Cannot verify documents
- Cannot delete documents

### Issuer Role
- Can upload documents
- Can verify documents
- Can view own documents
- Cannot delete documents

### Admin Role
- Full access to all features
- Can manage users
- Can view all documents
- Can delete documents
- Can view reports

## 🛠️ Backend API

### Reminders

**POST** `/api/reminders/schedule`
Schedule reminders for documents

**GET** `/api/reminders`
Get pending reminders

**POST** `/api/reminders/:id/dismiss`
Dismiss a reminder

**GET** `/api/reminders/stats`
Get reminder statistics

### Roles

**GET** `/api/roles/permissions`
Get permissions for current role

**POST** `/api/roles/set`
Set user role (Admin only)

**GET** `/api/roles/users`
Get all users (Admin only)

## 🎨 UI Features

- **Reminder Notifications**: Top of dashboard
- **Status Cards**: Visual statistics
- **Status Badges**: On each document
- **Role Selector**: Easy role switching
- **Color Coding**: 
  - Green: Verified
  - Yellow: Pending
  - Red: Expired/Tampered
  - Blue: Uploaded
  - Gray: Not Uploaded

## ⚙️ Configuration

### Set Document Expiry
When uploading, you can set expiry date:
```typescript
document.expiresAt = "2025-12-31T23:59:59Z";
```

### Customize Reminder Frequency
Edit `src/utils/reminders.ts`:
```typescript
// Adjust reminder intervals
const days = Math.max(1, 3 - reminderCount);
```

## 🧪 Testing

### Test Reminders
1. Upload a document (status: pending)
2. Wait 3+ days (or modify date in localStorage)
3. Reminder should appear

### Test Expiry
1. Upload document with expiry date
2. Set expiry to past date
3. Status should show "Expired"
4. Reminder should appear

### Test Roles
1. Switch to "User" - verify button should be disabled
2. Switch to "Issuer" - verify button enabled
3. Switch to "Admin" - all features enabled

### Test Tamper Detection
1. Upload document as User
2. Upload different document as Issuer
3. Status should show "Tampered"

## 📝 Notes

- Reminders check every minute
- Status updates automatically
- Role changes require page refresh
- All data stored in localStorage (replace with backend in production)

## 🎉 Ready to Use!

All features are implemented and ready to test. Go to Dashboard to see reminders, status tracking, and role-based access in action!


