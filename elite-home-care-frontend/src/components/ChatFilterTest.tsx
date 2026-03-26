import React, { useEffect, useState } from 'react';
import {
  ChatFilterType,
  getUserChatsByType,
  migrateChatTypes,
  useFilteredChatList,
} from '../services/firebaseChatService';

interface ChatFilterTestProps {
  currentUserId: string;
}

const ChatFilterTest: React.FC<ChatFilterTestProps> = ({ currentUserId }) => {
  const [selectedFilter, setSelectedFilter] = useState<ChatFilterType>('all');
  const { chatList, loading } = useFilteredChatList(
    currentUserId,
    selectedFilter
  );
  const [staticChats, setStaticChats] = useState<unknown[]>([]);
  const [migrating, setMigrating] = useState(false);

  // Test migration function
  const handleMigration = async () => {
    setMigrating(true);
    try {
      console.log('Starting migration...');
      const result = await migrateChatTypes();
      console.log('Migration result:', result);
      alert(`Migration completed! Migrated ${result.migratedCount} chats.`);
    } catch (error) {
      console.error('Migration failed:', error);
      alert('Migration failed. Check console for details.');
    } finally {
      setMigrating(false);
    }
  };

  // Test static function
  useEffect(() => {
    const testStaticFunction = async () => {
      if (currentUserId) {
        try {
          console.log('Testing static function...');
          const allChats = await getUserChatsByType(currentUserId, 'all');
          const personalChats = await getUserChatsByType(
            currentUserId,
            'personal'
          );
          const groupChats = await getUserChatsByType(currentUserId, 'group');

          console.log('Static results:', {
            all: allChats.length,
            personal: personalChats.length,
            group: groupChats.length,
          });

          setStaticChats(allChats);
        } catch (error) {
          console.error('Error testing static function:', error);
        }
      }
    };

    testStaticFunction();
  }, [currentUserId]);

  console.log('Hook results:', {
    selectedFilter,
    chatListLength: chatList.length,
    loading,
    staticChatsLength: staticChats.length,
  });

  if (loading) {
    return <div>Loading chats...</div>;
  }

  return (
    <div style={{ padding: '20px', border: '1px solid #ccc', margin: '20px' }}>
      <h3>Chat Filter Test</h3>

      <div style={{ marginBottom: '20px' }}>
        <h4>Filter Controls</h4>
        <button
          onClick={() => setSelectedFilter('all')}
          style={{
            marginRight: '10px',
            backgroundColor: selectedFilter === 'all' ? '#007bff' : '#f8f9fa',
            color: selectedFilter === 'all' ? 'white' : 'black',
            padding: '5px 10px',
            border: '1px solid #ccc',
            cursor: 'pointer',
          }}
        >
          All ({chatList.length})
        </button>
        <button
          onClick={() => setSelectedFilter('personal')}
          style={{
            marginRight: '10px',
            backgroundColor:
              selectedFilter === 'personal' ? '#007bff' : '#f8f9fa',
            color: selectedFilter === 'personal' ? 'white' : 'black',
            padding: '5px 10px',
            border: '1px solid #ccc',
            cursor: 'pointer',
          }}
        >
          Personal
        </button>
        <button
          onClick={() => setSelectedFilter('group')}
          style={{
            backgroundColor: selectedFilter === 'group' ? '#007bff' : '#f8f9fa',
            color: selectedFilter === 'group' ? 'white' : 'black',
            padding: '5px 10px',
            border: '1px solid #ccc',
            cursor: 'pointer',
          }}
        >
          Group
        </button>
        <button
          onClick={handleMigration}
          disabled={migrating}
          style={{
            marginLeft: '20px',
            backgroundColor: '#28a745',
            color: 'white',
            padding: '5px 10px',
            border: '1px solid #ccc',
            cursor: migrating ? 'not-allowed' : 'pointer',
            opacity: migrating ? 0.6 : 1,
          }}
        >
          {migrating ? 'Migrating...' : 'Migrate Chat Types'}
        </button>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <h4>Debug Info</h4>
        <p>Selected Filter: {selectedFilter}</p>
        <p>Hook Chat Count: {chatList.length}</p>
        <p>Static Chat Count: {staticChats.length}</p>
        <p>Loading: {loading.toString()}</p>
      </div>

      <div>
        <h4>Filtered Chats ({selectedFilter})</h4>
        {chatList.length === 0 ? (
          <p>No {selectedFilter === 'all' ? '' : selectedFilter} chats found</p>
        ) : (
          <ul>
            {chatList.map((chat, index) => (
              <li
                key={chat.id || index}
                style={{
                  marginBottom: '10px',
                  padding: '10px',
                  border: '1px solid #eee',
                }}
              >
                <div>
                  <strong>ID:</strong> {chat.id} | <strong>Type:</strong>{' '}
                  {chat.type}
                </div>
                <div>
                  <strong>Name:</strong>{' '}
                  {chat.type === 'group'
                    ? chat.name
                    : chat.receiverData?.name || 'Unknown'}
                </div>
                <div>
                  <strong>Participants:</strong>{' '}
                  {chat.participants?.length || 0}
                </div>
                <div>
                  <strong>Last Message:</strong>{' '}
                  {chat.lastMessage?.text || 'No messages'}
                </div>
                <div>
                  <strong>Unread:</strong> {chat.unreadCount || 0}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default ChatFilterTest;
