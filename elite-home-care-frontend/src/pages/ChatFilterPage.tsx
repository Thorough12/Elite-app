import React from 'react';
import ChatFilterTest from '../components/ChatFilterTest';

const ChatFilterPage: React.FC = () => {
  // Replace this with actual user ID from your auth system
  const currentUserId = 'test-user-id'; // You need to replace this with real user ID

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1>Chat Filter Testing Page</h1>
      <p>This page is for testing the chat filtering functionality.</p>

      <div
        style={{
          backgroundColor: '#f8f9fa',
          padding: '15px',
          borderRadius: '5px',
          marginBottom: '20px',
          border: '1px solid #dee2e6',
        }}
      >
        <h3>Instructions:</h3>
        <ol>
          <li>
            Replace <code>currentUserId</code> with a real user ID from your
            authentication system
          </li>
          <li>Make sure you have some chats in your Firestore database</li>
          <li>
            Click "Migrate Chat Types" to add type fields to existing chats
          </li>
          <li>Test the filter buttons (All, Personal, Group)</li>
          <li>Check the browser console for debugging information</li>
        </ol>
      </div>

      <ChatFilterTest currentUserId={currentUserId} />

      <div
        style={{
          marginTop: '30px',
          padding: '15px',
          backgroundColor: '#e9ecef',
          borderRadius: '5px',
        }}
      >
        <h3>How to integrate into your app:</h3>
        <pre
          style={{
            backgroundColor: 'white',
            padding: '10px',
            borderRadius: '3px',
          }}
        >
          {`// In your chat component
import { useFilteredChatList, ChatFilterType } from '../services/firebaseChatService';

function YourChatComponent({ userId }) {
  const [filterType, setFilterType] = useState('all');
  const { chatList, loading } = useFilteredChatList(userId, filterType);
  
  return (
    <div>
      {/* Filter buttons */}
      <button onClick={() => setFilterType('all')}>All</button>
      <button onClick={() => setFilterType('personal')}>Personal</button>
      <button onClick={() => setFilterType('group')}>Groups</button>
      
      {/* Chat list */}
      {chatList.map(chat => (
        <div key={chat.id}>
          {chat.type === 'group' ? chat.name : chat.receiverData?.name}
        </div>
      ))}
    </div>
  );
}`}
        </pre>
      </div>
    </div>
  );
};

export default ChatFilterPage;
