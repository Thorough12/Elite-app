# Group Chat Implementation Guide

## Overview

This guide explains how to use the newly implemented group chat functionality in your React application.

## What's Been Implemented

### 1. Enhanced ChatBox Component

- **File**: `src/components/common/ChatBox.tsx`
- **New Props**:
  - `chatType`: 'individual' | 'group'
  - `selectedGroup`: Group information object
- **Features**:
  - Displays group name and member count in header
  - Shows sender names for group messages
  - Handles both individual and group message sending
  - Different styling for group vs individual chats

### 2. Firebase Service Functions

- **File**: `src/services/firebaseChatService.ts`
- **New Functions**:
  - `sendGroupMessage()`: Sends messages to all group members
  - `createGroupChat()`: Creates a new group chat room
  - `addMembersToGroup()`: Adds new members to existing groups

### 3. Group Creation Modal

- **File**: `src/components/common/CreateGroupChatModal.tsx`
- **Features**:
  - Group name and description input
  - Multi-select user list with checkboxes
  - User profile pictures and names
  - Validation for required fields

### 4. Enhanced Messages Page

- **File**: `src/pages/officeStaff/Message.tsx`
- **New Features**:
  - Toggle between Individual and Group chat modes
  - "Create Group" button for group chat mode
  - Group creation modal integration
  - Toast notifications for success/error messages

## How to Use

### 1. Switching Between Individual and Group Chat

```tsx
// The UI now includes toggle buttons at the top
<button onClick={() => setChatType('individual')}>Individual Chat</button>
<button onClick={() => setChatType('group')}>Group Chat</button>
```

### 2. Creating a Group Chat

1. Click on "Group Chat" toggle
2. Click "Create Group" button
3. Fill in group name (required)
4. Add description (optional)
5. Select members from the user list
6. Click "Create Group"

### 3. Using the Enhanced ChatBox

```tsx
<ChatBox
  chatRoomId={selectedChatRoom}
  chatType={chatType} // 'individual' or 'group'
  selectedUser={selectedUser} // For individual chats
  selectedGroup={selectedGroup} // For group chats
  onMessageSent={refreshChatList}
/>
```

## Data Structure

### Group Chat Room Structure

```typescript
{
  id: string,
  type: 'group',
  name: string,
  description?: string,
  groupPicture?: string,
  members: string[],                     // Array of user IDs
  admins: string[],                      // Array of admin user IDs
  createdBy: string,                     // Creator user ID
  createdAt: Timestamp,
  userDetails: {                         // User info for all members
    [userId]: {
      name: string,
      profilePicture?: string
    }
  }
}
```

### Group Message Structure

```typescript
{
  messageId: string,
  senderId: string,
  text: string,
  timestamp: Timestamp,
  type: 'text' | 'image' | 'file',
  fileUrl?: string,
  isSeen: boolean,
  isGroupMessage: true,                  // Identifies group messages
  groupMembers: string[]                 // Array of member IDs
}
```

## Next Steps - What You Need to Add

### 1. User Data Source

Replace the empty `availableUsers` array in `Message.tsx` with actual user data:

```tsx
// Example: Fetch users from your API
const availableUsers = await fetchUsers(); // Your API call
```

### 2. Group Chat List

Currently, the chat list (CaregiversTab) only shows individual chats. You need to:

- Modify `CaregiversTab.tsx` to fetch and display group chats
- Add filtering to show individual vs group chats based on the toggle
- Handle group chat selection

### 3. Group Management Features (Optional)

- Add/remove members from existing groups
- Change group name/description
- Group admin permissions
- Leave group functionality

### 4. Enhanced UI Features

- Group member list view
- Typing indicators for group chats
- Read receipts showing who has seen messages
- Group notifications settings

## Testing the Implementation

1. **Individual Chat**: Should work as before
2. **Group Creation**:
   - Try creating a group with valid data
   - Test validation (empty name, no members)
3. **Group Messaging**:
   - Send text messages in group
   - Send files/images in group
   - Verify sender names appear for group messages

## Code Examples

### Creating a Group Programmatically

```typescript
import { createGroupChat } from '../services/firebaseChatService';

const userDetails = {
  user1: { name: 'John Doe', profilePicture: 'url1' },
  user2: { name: 'Jane Smith', profilePicture: 'url2' },
};

const result = await createGroupChat(
  'currentUserId',
  'My Group',
  ['user1', 'user2'],
  userDetails,
  'Group description'
);
```

### Sending a Group Message

```typescript
import { sendGroupMessage } from '../services/firebaseChatService';

await sendGroupMessage(
  'chatRoomId',
  'senderId',
  ['member1', 'member2', 'member3'],
  'Hello group!',
  'text'
);
```

## Troubleshooting

### Common Issues

1. **No users in create group modal**: Populate the `availableUsers` array
2. **Messages not sending**: Check Firebase permissions and user authentication
3. **Group not appearing in chat list**: Implement group chat fetching in CaregiversTab

### Debug Tips

- Check browser console for Firebase errors
- Verify user authentication
- Ensure all required fields are provided
- Check Firebase database structure matches expected format

## Performance Considerations

- Group messages are sent to all members' chat references
- Large groups may impact performance
- Consider pagination for large user lists in group creation
- Implement message batching for very active groups

This implementation provides a solid foundation for group chat functionality while maintaining compatibility with existing individual chat features.
