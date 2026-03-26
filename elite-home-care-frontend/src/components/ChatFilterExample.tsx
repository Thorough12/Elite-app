import { FieldValue, Timestamp } from 'firebase/firestore';
import React, { useState } from 'react';
import {
  ChatFilterType,
  getUserChatsByType,
  groupChatsByType,
  useFilteredChatList,
} from '../services/firebaseChatService';

interface ChatFilterExampleProps {
  currentUserId: string;
}

interface UserData {
  name: string;
  avatarUrl?: string;
  profilePicture?: string;
  [key: string]: unknown;
}

interface ChatItem {
  id: string;
  type: 'group' | 'individual';
  name?: string;
  groupPicture?: string;
  description?: string;
  participants: string[];
  lastMessage?: {
    text: string;
    senderId: string;
    createdAt: Timestamp | FieldValue | null;
  };
  updatedAt: Timestamp | FieldValue | null;
  userDetails: Record<string, UserData>;
  unreadCount: number;
  pinned: boolean;
  receiverData?: UserData;
  lastMessageData?: {
    text: string;
    senderId: string;
    timestamp: Timestamp | FieldValue | null;
    type: string;
    fileUrl?: string;
    isSeen: boolean;
  };
}

const ChatFilterExample: React.FC<ChatFilterExampleProps> = ({
  currentUserId,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<ChatFilterType>('all');
  const { chatList, loading } = useFilteredChatList(
    currentUserId,
    selectedFilter
  );

  const handleFilterChange = (filterType: ChatFilterType) => {
    setSelectedFilter(filterType);
  };

  // Example of using the static grouping function
  const handleStaticGrouping = async () => {
    try {
      // Get all chats first
      const allChats = await getUserChatsByType(currentUserId, 'all');

      // Group them by type
      const groupedChats = groupChatsByType(allChats);

      console.log('Grouped Chats:', {
        all: groupedChats.all.length,
        personal: groupedChats.personal.length,
        group: groupedChats.group.length,
      });

      // You can now use groupedChats.personal, groupedChats.group, or groupedChats.all
    } catch (error) {
      console.error('Error grouping chats:', error);
    }
  };

  const renderChatItem = (chat: ChatItem) => (
    <div
      key={chat.id}
      className="chat-item p-3 border-b border-gray-200 hover:bg-gray-50"
    >
      <div className="flex items-center space-x-3">
        {/* Chat Avatar */}
        <div className="flex-shrink-0">
          {chat.type === 'group' ? (
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white font-semibold text-sm">
                {chat.name ? chat.name.charAt(0).toUpperCase() : 'G'}
              </span>
            </div>
          ) : (
            <div className="w-10 h-10 bg-gray-500 rounded-full flex items-center justify-center">
              <span className="text-white font-semibold text-sm">
                {chat.receiverData?.name?.charAt(0).toUpperCase() || 'U'}
              </span>
            </div>
          )}
        </div>

        {/* Chat Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-900 truncate">
              {chat.type === 'group'
                ? chat.name
                : chat.receiverData?.name || 'Unknown User'}
            </p>
            <div className="flex items-center space-x-2">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                  chat.type === 'group'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-green-100 text-green-800'
                }`}
              >
                {chat.type === 'group' ? 'Group' : 'Personal'}
              </span>
              {chat.unreadCount > 0 && (
                <span className="inline-flex items-center justify-center px-2 py-1 mr-2 text-xs font-bold leading-none text-white bg-red-500 rounded-full">
                  {chat.unreadCount}
                </span>
              )}
            </div>
          </div>
          <p className="text-sm text-gray-500 truncate">
            {chat.lastMessage?.text || 'No messages yet'}
          </p>
          {chat.type === 'group' && (
            <p className="text-xs text-gray-400">
              {chat.participants?.length} members
            </p>
          )}
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        <span className="ml-2 text-gray-600">Loading chats...</span>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg">
      {/* Filter Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex">
          {[
            { key: 'all', label: 'All', count: chatList.length },
            {
              key: 'personal',
              label: 'Personal',
              count: chatList.filter(c => c.type === 'individual').length,
            },
            {
              key: 'group',
              label: 'Groups',
              count: chatList.filter(c => c.type === 'group').length,
            },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => handleFilterChange(tab.key as ChatFilterType)}
              className={`flex-1 py-2 px-1 text-center border-b-2 font-medium text-sm ${
                selectedFilter === tab.key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </nav>
      </div>

      {/* Chat List */}
      <div className="max-h-96 overflow-y-auto">
        {chatList.length > 0 ? (
          chatList.map(renderChatItem)
        ) : (
          <div className="p-8 text-center text-gray-500">
            No {selectedFilter === 'all' ? '' : selectedFilter} chats found
          </div>
        )}
      </div>

      {/* Example button for static grouping */}
      <div className="p-4 border-t border-gray-200">
        <button
          onClick={handleStaticGrouping}
          className="w-full px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
        >
          Log Grouped Chats (Check Console)
        </button>
      </div>
    </div>
  );
};

export default ChatFilterExample;
