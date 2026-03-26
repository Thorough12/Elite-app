import { useState, useEffect } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "../config/firebase";
import {
  getOrCreateChatId,
  sendMessage,
  markUnseenMessagesAsSeen,
  useChatList,
  listenForMessages,
  setupPresence,
  Message,
} from "../services/firebaseChatService";

const ChatDemo = () => {
  const [user] = useAuthState(auth);
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageText, setMessageText] = useState("");
  const [receiverId, setReceiverId] = useState("");
  const [receiverInfo, setReceiverInfo] = useState({
    name: "",
    avatarUrl: "",
  });
  const [isCreatingChat, setIsCreatingChat] = useState(false);

  // Get all chats for current user
  const chats = useChatList(user?.uid || "");

  // Setup user presence when component mounts
  useEffect(() => {
    if (!user?.uid) return;

    const cleanup = setupPresence(user.uid);
    return () => {
      if (cleanup) cleanup();
    };
  }, [user?.uid]);

  // Listen for messages in selected chat
  useEffect(() => {
    if (!selectedChat) return;

    const unsubscribe = listenForMessages(selectedChat, (newMessages) => {
      setMessages(newMessages);

      // Mark messages as seen when user opens chat
      if (user?.uid) {
        markUnseenMessagesAsSeen(selectedChat, user.uid);
      }
    });

    return () => unsubscribe();
  }, [selectedChat, user?.uid]);

  // Create or get a chat between users
  const startChat = async () => {
    if (!user?.uid || !receiverId) return;

    // Set the creating chat flag to show message input
    setIsCreatingChat(true);

    // User information for both users
    const userInfo: Record<string, { name: string; avatarUrl: string }> = {
      [user.uid]: {
        name: user.displayName || "Current User",
        avatarUrl: user.photoURL || "",
      },
      [receiverId]: {
        name: receiverInfo.name || "Receiver",
        avatarUrl: receiverInfo.avatarUrl || "",
      },
    };

    try {
      const chatId = await getOrCreateChatId(user.uid, receiverId, userInfo);
      setSelectedChat(chatId);

      // Also set the receiver ID to ensure the chat input appears
      // We're already setting the selected chat, but we need to ensure receiver info is set
      handleSelectChat(chatId, receiverId, {
        name: receiverInfo.name,
        avatarUrl: receiverInfo.avatarUrl,
      });
    } catch (error) {
      console.error("Error starting chat:", error);
      setIsCreatingChat(false);
    }
  };

  // Send a message
  const handleSendMessage = async () => {
    if (!messageText.trim() || !selectedChat || !user?.uid || !receiverId)
      return;

    try {
      await sendMessage(selectedChat, user.uid, receiverId, messageText);
      setMessageText("");
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  // Select a chat from the chat list
  const handleSelectChat = (
    chatId: string,
    receiverId: string,
    receiverDetails: { name?: string; avatarUrl?: string }
  ) => {
    setSelectedChat(chatId);
    setReceiverId(receiverId);
    setReceiverInfo({
      name: receiverDetails?.name || "Unknown User",
      avatarUrl: receiverDetails?.avatarUrl || "",
    });
    setIsCreatingChat(false); // Clear the creating chat flag when selecting an existing chat

    // Mark messages as seen when opening the chat
    if (user?.uid) {
      markUnseenMessagesAsSeen(chatId, user.uid);
    }
  };

  // Helper for timestamp
  function getTimestampDate(ts: unknown): Date | null {
    if (
      ts &&
      typeof ts === "object" &&
      "toDate" in ts &&
      typeof (ts as { toDate: () => Date }).toDate === "function"
    ) {
      return (ts as { toDate: () => Date }).toDate();
    }
    return null;
  }

  return (
    <div className="chat-demo">
      <h2>Firebase Chat Demo</h2>

      {!user ? (
        <div className="login-message">
          <p>Please log in to use the chat.</p>
        </div>
      ) : (
        <div className="chat-container">
          {/* Chat List */}
          <div className="chat-list">
            <h3>Your Chats</h3>
            {chats.length === 0 ? (
              <p>No chats yet. Start a new conversation.</p>
            ) : (
              <ul>
                {chats.map((chat) => {
                  const receiver = chat.receiverData || {};
                  const lastMessage = chat.lastMessageData || {};

                  console.log(
                    "Chat item:",
                    chat.chat.id,
                    "Last message:",
                    lastMessage
                  );

                  return (
                    <li
                      key={chat.chat.id}
                      className={selectedChat === chat.chat.id ? "active" : ""}
                      onClick={() =>
                        handleSelectChat(
                          chat.chat.id,
                          chat.receiver.id,
                          receiver
                        )
                      }
                    >
                      <div className="chat-item">
                        <div className="avatar">
                          {receiver.avatarUrl ? (
                            <img src={receiver.avatarUrl} alt={receiver.name} />
                          ) : (
                            <div className="avatar-placeholder">
                              {(receiver.name || "User").charAt(0)}
                            </div>
                          )}
                          {receiver.isOnline && (
                            <span className="online-indicator" />
                          )}
                        </div>
                        <div className="chat-info">
                          <div className="chat-header">
                            <h4>{receiver.name || "Unknown User"}</h4>
                            {(chat.unreadCount ?? 0) > 0 && (
                              <span className="unread-badge">
                                {chat.unreadCount}
                              </span>
                            )}
                          </div>
                          <p className="last-message">
                            {lastMessage && lastMessage.text
                              ? lastMessage.text
                              : "No messages yet"}
                          </p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            {/* Start New Chat Form */}
            <div className="new-chat-form">
              <h4>Start a New Chat</h4>
              <input
                type="text"
                placeholder="Receiver ID"
                value={receiverId}
                onChange={(e) => setReceiverId(e.target.value)}
              />
              <input
                type="text"
                placeholder="Receiver Name"
                value={receiverInfo.name}
                onChange={(e) =>
                  setReceiverInfo({ ...receiverInfo, name: e.target.value })
                }
              />
              <input
                type="text"
                placeholder="Receiver Avatar URL (optional)"
                value={receiverInfo.avatarUrl}
                onChange={(e) =>
                  setReceiverInfo({
                    ...receiverInfo,
                    avatarUrl: e.target.value,
                  })
                }
              />
              <button onClick={startChat}>Start Chat</button>
            </div>
          </div>

          {/* Chat Messages */}
          <div className="chat-messages">
            {selectedChat || isCreatingChat ? (
              <>
                <div className="message-list">
                  {messages.length === 0 ? (
                    <p className="no-messages">
                      No messages yet. Start the conversation!
                    </p>
                  ) : (
                    messages.map((message) => (
                      <div
                        key={message.messageId}
                        className={`message ${message.senderId === user.uid ? "sent" : "received"
                          }`}
                      >
                        {message.fileUrl && message.type === "image" && (
                          <img
                            src={message.fileUrl}
                            alt="Shared image"
                            className="message-image"
                          />
                        )}
                        <p className="message-text">{message.text}
                          <span className="message-time">
                            {getTimestampDate(message.timestamp)
                              ? getTimestampDate(
                                message.timestamp
                              )!.toLocaleTimeString()
                              : ""}
                          </span>
                        </p>

                        {message.senderId !== user.uid && (
                          <span className="message-status">
                            {message.isSeen ? "Seen" : "Delivered"}
                          </span>
                        )}
                      </div>
                    ))
                  )}
                </div>

                <div className="message-input">
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                  />
                  <button onClick={handleSendMessage}>Send</button>
                </div>
              </>
            ) : (
              <div className="no-chat-selected">
                <p>Select a chat or start a new conversation</p>
                <p className="helper-text">
                  To start a new chat, use the form on the left side.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        .chat-demo {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
        }

        .chat-container {
          display: flex;
          height: 600px;
          border: 1px solid #e1e1e1;
          border-radius: 8px;
          overflow: hidden;
        }

        .chat-list {
          width: 300px;
          border-right: 1px solid #e1e1e1;
          overflow-y: auto;
          padding: 15px;
        }

        .chat-list ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .chat-item {
          display: flex;
          padding: 10px;
          border-bottom: 1px solid #f0f0f0;
          cursor: pointer;
        }

        .chat-item:hover,
        li.active .chat-item {
          background-color: #f5f5f5;
        }

        .avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          margin-right: 10px;
          position: relative;
        }

        .avatar img {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
        }

        .avatar-placeholder {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background-color: #007bff;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
        }

        .online-indicator {
          position: absolute;
          width: 10px;
          height: 10px;
          background-color: #4caf50;
          border-radius: 50%;
          bottom: 0;
          right: 0;
          border: 2px solid white;
        }

        .chat-info {
          flex: 1;
        }

        .chat-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .chat-header h4 {
          margin: 0;
          font-size: 16px;
        }

        .unread-badge {
          background-color: #ff4757;
          color: white;
          padding: 2px 6px;
          border-radius: 50%;
          font-size: 12px;
        }

        .last-message {
          margin: 5px 0 0;
          font-size: 14px;
          color: #666;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .new-chat-form {
          margin-top: 20px;
          padding-top: 20px;
          border-top: 1px solid #e1e1e1;
        }

        .new-chat-form input {
          display: block;
          width: 100%;
          padding: 8px;
          margin-bottom: 10px;
          border: 1px solid #ccc;
          border-radius: 4px;
        }

        .new-chat-form button {
          width: 100%;
          padding: 8px;
          background-color: #007bff;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
        }

        .chat-messages {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .message-list {
          flex: 1;
          padding: 15px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
        }

        .message {
          max-width: 70%;
          padding: 10px;
          margin-bottom: 10px;
          border-radius: 8px;
          position: relative;
        }

        .message.sent {
          align-self: flex-end;
          background-color: #dcf8c6;
        }

        .message.received {
          align-self: flex-start;
          background-color: #f1f0f0;
        }

        .message-text {
          margin: 0;
          word-break: break-word;
        }

        .message-image {
          max-width: 100%;
          border-radius: 8px;
          margin-bottom: 5px;
        }

        .message-time {
          font-size: 11px;
          color: #999;
          margin-top: 5px;
          display: inline-block;
        }

        .message-status {
          font-size: 11px;
          color: #999;
          margin-left: 10px;
        }

        .message-input {
          display: flex;
          padding: 15px;
          border-top: 1px solid #e1e1e1;
        }

        .message-input input {
          flex: 1;
          padding: 10px;
          border: 1px solid #ccc;
          border-radius: 20px;
          margin-right: 10px;
        }

        .message-input button {
          padding: 10px 20px;
          background-color: #007bff;
          color: white;
          border: none;
          border-radius: 20px;
          cursor: pointer;
        }

        .no-chat-selected,
        .no-messages {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: #999;
        }
        
        .helper-text {
          font-size: 14px;
          color: #666;
          margin-top: 10px;
        }
      `}</style>
    </div>
  );
};

export default ChatDemo;
