# Chat Filtering System

This document explains how to use the new chat filtering functionality that groups chats by type: All, Personal (individual), and Group chats.

## Overview

The chat filtering system provides three main filter types:

- **All**: Shows both individual and group chats
- **Personal**: Shows only individual/one-on-one chats
- **Group**: Shows only group chats

## Functions Available

### 1. `getFilteredChats(chatRooms, filterType)`

Filters an array of chat rooms based on the specified type.

```typescript
import { getFilteredChats, ChatFilterType } from '../services/firebaseChatService';

const allChats = [...]; // your chat array
const personalChats = getFilteredChats(allChats, 'personal');
const groupChats = getFilteredChats(allChats, 'group');
const allChatsFiltered = getFilteredChats(allChats, 'all');
```

### 2. `getUserChatsByType(userId, filterType)`

Fetches user chats from Firestore and returns only chats of the specified type.

```typescript
import { getUserChatsByType } from '../services/firebaseChatService';

// Get only personal chats
const personalChats = await getUserChatsByType('user123', 'personal');

// Get only group chats
const groupChats = await getUserChatsByType('user123', 'group');

// Get all chats
const allChats = await getUserChatsByType('user123', 'all');
```

### 3. `groupChatsByType(chatRooms)`

Groups an array of chats into categories.

```typescript
import { groupChatsByType } from '../services/firebaseChatService';

const allChats = [...]; // your chat array
const grouped = groupChatsByType(allChats);

console.log(grouped.personal); // Array of personal chats
console.log(grouped.group);    // Array of group chats
console.log(grouped.all);      // All chats (same as input)
```

### 4. `useFilteredChatList(currentUserId, filterType)` Hook

React hook that provides real-time filtered chat list with automatic updates.

```typescript
import { useFilteredChatList } from '../services/firebaseChatService';

function ChatComponent({ userId }) {
  const [filterType, setFilterType] = useState('all');
  const { chatList, loading } = useFilteredChatList(userId, filterType);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      {/* Filter buttons */}
      <button onClick={() => setFilterType('all')}>All</button>
      <button onClick={() => setFilterType('personal')}>Personal</button>
      <button onClick={() => setFilterType('group')}>Groups</button>

      {/* Chat list */}
      {chatList.map(chat => (
        <div key={chat.id}>
          <span>
            {chat.type === 'group' ? chat.name : chat.receiverData?.name}
          </span>
          <span>[{chat.type}]</span>
        </div>
      ))}
    </div>
  );
}
```

## Chat Object Structure

Each chat object returned by the functions has the following structure:

```typescript
interface ChatItem {
  id: string;
  type: 'group' | 'individual';
  name?: string; // Group name (for group chats)
  groupPicture?: string; // Group picture URL
  description?: string; // Group description
  participants: string[]; // Array of user IDs
  lastMessage?: {
    text: string;
    senderId: string;
    createdAt: Timestamp | FieldValue | null;
  };
  updatedAt: Timestamp | FieldValue | null;
  userDetails: Record<string, UserData>;
  unreadCount: number;
  pinned: boolean;
  receiverData?: UserData; // For individual chats
  lastMessageData?: MessageData;
}
```

## Filter Logic

The system determines chat types using the following logic:

### Group Chats

A chat is considered a group chat if:

- `chat.type === 'group'` OR
- `chat.name` exists and `chat.participants.length > 2`

### Individual Chats

A chat is considered an individual chat if:

- `chat.type === 'individual'` OR
- `chat.participants.length === 2`

## Usage Examples

### Basic Filtering in a Component

```typescript
import React, { useState } from 'react';
import {
  useFilteredChatList,
  ChatFilterType,
} from '../services/firebaseChatService';

const ChatList = ({ userId }) => {
  const [activeFilter, setActiveFilter] = useState<ChatFilterType>('all');
  const { chatList, loading } = useFilteredChatList(userId, activeFilter);

  const filters = [
    { key: 'all', label: 'All Chats' },
    { key: 'personal', label: 'Personal' },
    { key: 'group', label: 'Groups' },
  ];

  return (
    <div>
      {/* Filter Tabs */}
      <div className="filter-tabs">
        {filters.map(filter => (
          <button
            key={filter.key}
            className={activeFilter === filter.key ? 'active' : ''}
            onClick={() => setActiveFilter(filter.key as ChatFilterType)}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {/* Chat List */}
      {loading ? (
        <div>Loading chats...</div>
      ) : (
        <div>
          {chatList.map(chat => (
            <div key={chat.id} className="chat-item">
              <div className="chat-info">
                <h4>
                  {chat.type === 'group' ? chat.name : chat.receiverData?.name}
                </h4>
                <span className={`chat-type ${chat.type}`}>{chat.type}</span>
                {chat.unreadCount > 0 && (
                  <span className="unread-badge">{chat.unreadCount}</span>
                )}
              </div>
              <p className="last-message">
                {chat.lastMessage?.text || 'No messages yet'}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
```

### Using Static Functions

```typescript
// Get and group chats manually
async function loadChats(userId: string) {
  try {
    // Option 1: Get all chats then filter
    const allChats = await getUserChatsByType(userId, 'all');
    const personalChats = getFilteredChats(allChats, 'personal');
    const groupChats = getFilteredChats(allChats, 'group');

    // Option 2: Get specific type directly
    const personalChatsOnly = await getUserChatsByType(userId, 'personal');

    // Option 3: Group all chats by type
    const grouped = groupChatsByType(allChats);

    console.log({
      total: allChats.length,
      personal: personalChats.length,
      groups: groupChats.length,
      grouped: {
        personal: grouped.personal.length,
        group: grouped.group.length,
        all: grouped.all.length,
      },
    });
  } catch (error) {
    console.error('Error loading chats:', error);
  }
}
```

## Benefits

1. **Real-time Updates**: The hook automatically updates when chat data changes
2. **Type Safety**: Full TypeScript support with proper interfaces
3. **Flexible Filtering**: Multiple ways to filter and group chats
4. **Performance**: Efficient filtering logic with fallbacks for legacy data
5. **Easy Integration**: Simple API that works with existing chat components

## Migration Notes

If you have existing chat components, you can gradually migrate by:

1. Replace your existing chat fetching logic with `useFilteredChatList`
2. Add filter UI components to switch between chat types
3. Update your chat rendering logic to handle the new chat object structure
4. Test with both individual and group chats to ensure proper filtering

The system is backward compatible and includes fallback logic for chats that don't have the `type` field set.
