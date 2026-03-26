# Chat Filtering Implementation Instructions

## 🚀 Quick Start

Your chat filtering system is now ready! Here's how to test and implement it:

### 1. Test the Implementation

1. **Add the test page to your routing** (in your router file):

   ```typescript
   import ChatFilterPage from './pages/ChatFilterPage';

   // Add this route
   <Route path="/test-chat-filter" component={ChatFilterPage} />;
   ```

2. **Update the user ID** in `/src/pages/ChatFilterPage.tsx`:

   ```typescript
   // Replace this line:
   const currentUserId = 'test-user-id';

   // With your actual user ID from auth context:
   const { user } = useAuth(); // or however you get current user
   const currentUserId = user?.uid || user?.id;
   ```

3. **Navigate to** `/test-chat-filter` in your app

### 2. Fix Existing Data

**Important**: Run the migration first to add `type` fields to existing chats:

1. Go to the test page
2. Click "Migrate Chat Types" button
3. Check console for migration results

### 3. Implement in Your Existing Chat Component

Replace your current chat fetching logic with:

```typescript
import {
  useFilteredChatList,
  ChatFilterType,
} from '../services/firebaseChatService';

function YourChatComponent({ userId }) {
  const [activeFilter, setActiveFilter] = useState<ChatFilterType>('all');
  const { chatList, loading } = useFilteredChatList(userId, activeFilter);

  if (loading) return <div>Loading chats...</div>;

  return (
    <div>
      {/* Filter Tabs */}
      <div className="chat-filters">
        <button
          onClick={() => setActiveFilter('all')}
          className={activeFilter === 'all' ? 'active' : ''}
        >
          All ({chatList.length})
        </button>
        <button
          onClick={() => setActiveFilter('personal')}
          className={activeFilter === 'personal' ? 'active' : ''}
        >
          Personal
        </button>
        <button
          onClick={() => setActiveFilter('group')}
          className={activeFilter === 'group' ? 'active' : ''}
        >
          Groups
        </button>
      </div>

      {/* Chat List */}
      <div className="chat-list">
        {chatList.map(chat => (
          <div key={chat.id} className="chat-item">
            <div className="chat-info">
              <h4>
                {chat.type === 'group'
                  ? chat.name
                  : chat.receiverData?.name || 'Unknown User'}
              </h4>
              <span className={`chat-type ${chat.type}`}>
                {chat.type === 'group' ? 'Group' : 'Personal'}
              </span>
              {chat.unreadCount > 0 && (
                <span className="unread-badge">{chat.unreadCount}</span>
              )}
            </div>
            <p className="last-message">
              {chat.lastMessage?.text || 'No messages yet'}
            </p>
            {chat.type === 'group' && (
              <p className="member-count">
                {chat.participants?.length} members
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
```

### 4. Available Functions

You now have these functions available:

#### Real-time Hook

```typescript
const { chatList, loading } = useFilteredChatList(userId, 'personal');
```

#### Static Functions

```typescript
// Get filtered chats
const personalChats = await getUserChatsByType(userId, 'personal');
const groupChats = await getUserChatsByType(userId, 'group');
const allChats = await getUserChatsByType(userId, 'all');

// Group existing chats
const grouped = groupChatsByType(existingChats);
console.log(grouped.personal, grouped.group, grouped.all);

// Filter existing array
const filtered = getFilteredChats(existingChats, 'group');
```

### 5. Chat Object Structure

Each chat object has this structure:

```typescript
{
  id: string;
  type: 'group' | 'individual';
  name?: string;                    // Group name
  groupPicture?: string;           // Group picture URL
  participants: string[];          // User IDs
  lastMessage?: {
    text: string;
    senderId: string;
    createdAt: Timestamp;
  };
  unreadCount: number;
  receiverData?: UserData;         // For individual chats
  userDetails: Record<string, UserData>;
}
```

### 6. Styling Example

Add these CSS classes for the filter UI:

```css
.chat-filters {
  display: flex;
  border-bottom: 1px solid #eee;
  margin-bottom: 20px;
}

.chat-filters button {
  padding: 10px 20px;
  border: none;
  background: transparent;
  cursor: pointer;
  border-bottom: 2px solid transparent;
}

.chat-filters button.active {
  border-bottom-color: #007bff;
  color: #007bff;
}

.chat-type {
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: bold;
}

.chat-type.group {
  background: #e3f2fd;
  color: #1976d2;
}

.chat-type.individual {
  background: #e8f5e8;
  color: #388e3c;
}

.unread-badge {
  background: #f44336;
  color: white;
  border-radius: 50%;
  padding: 2px 6px;
  font-size: 12px;
  margin-left: 8px;
}
```

### 7. Troubleshooting

If filtering isn't working:

1. **Check console logs** - The test component logs detailed debugging info
2. **Run migration** - Existing chats might not have `type` fields
3. **Verify chat structure** - Make sure your chats have the expected Firestore structure
4. **Check user ID** - Ensure you're passing the correct current user ID

### 8. Debug Mode

To see what's happening, check the browser console. The functions log:

- Chat type detection logic
- Filter results
- Migration progress
- Error details

## 🎉 You're Ready!

The chat filtering system is now implemented and ready to use. Test it with the test page first, then integrate it into your existing chat components.
