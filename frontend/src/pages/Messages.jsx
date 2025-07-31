import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { toast } from '../components/ui/sonner';
import { useAuth } from '../hooks/useAuth';
import { sendMessage, getConversation, markAsRead } from '../api/messages';
import { useLocation, useNavigate } from 'react-router-dom';
import { apiRequest } from '../utils/apiHelpers';

function Messages() {
  const { user, token, loading: authLoading } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const conversationIntervalRef = useRef(null);
  const messagesIntervalRef = useRef(null);

  // Fetch conversations
  const fetchConversations = async () => {
    try {
      setLoading(true);
      const response = await apiRequest({
        method: 'GET',
        url: 'messages/conversations',
        headers: { Authorization: `Bearer ${token}` },
      });
      setConversations(response.conversations || []);
    } catch (error) {
      toast.error(error.message || 'Failed to load conversations.', {
        action: { label: 'Close', onClick: () => {} },
      });
    } finally {
      setLoading(false);
    }
  };

  // Fetch messages
  const fetchMessages = async () => {
    if (!selectedUserId || !token) return;
    try {
      setLoading(true);
      const data = await getConversation(selectedUserId, token);
      setMessages(data.messages || []);
      data.messages.forEach(async (msg) => {
        if (!msg.read && msg.receiverId._id === user._id) {
          await markAsRead(msg._id, token);
        }
      });
    } catch (error) {
      toast.error(error.message || 'Failed to load messages.', {
        action: { label: 'Close', onClick: () => {} },
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle query parameter for userId
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const userId = params.get('userId');
    if (userId) {
      setSelectedUserId(userId);
      navigate('/messages', { replace: true });
    }
  }, [location, navigate]);

  // Setup polling for conversations
  useEffect(() => {
    if (!user || !token || isInputFocused) return;
    fetchConversations();
    conversationIntervalRef.current = setInterval(fetchConversations, 5000);
    return () => clearInterval(conversationIntervalRef.current);
  }, [user, token, isInputFocused]);

  // Setup polling for messages
  useEffect(() => {
    if (!selectedUserId || !token || isInputFocused) return;
    fetchMessages();
    messagesIntervalRef.current = setInterval(fetchMessages, 5000);
    return () => clearInterval(messagesIntervalRef.current);
  }, [selectedUserId, user, token, isInputFocused]);

  // Handle sending a new message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUserId) return;
    try {
      const data = await sendMessage({ receiverId: selectedUserId, content: newMessage }, token);
      setMessages([...messages, data.data]);
      setNewMessage('');
      toast.success('Message Sent', {
        description: 'Your message has been sent successfully.',
        action: { label: 'Close', onClick: () => {} },
      });
      await fetchConversations();
    } catch (error) {
      toast.error(error.message || 'Failed to send message.', {
        action: { label: 'Close', onClick: () => {} },
      });
    }
  };

  if (authLoading || loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return <div className="min-h-screen flex items-center justify-center">Unauthorized</div>;
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {/* Conversation List */}
        <Card className="shadow-lg col-span-1">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-primary">Conversations</CardTitle>
          </CardHeader>
          <CardContent className="max-h-[calc(100vh-200px)] overflow-y-auto">
            {conversations.length > 0 ? (
              conversations.map((conv) => (
                <motion.div
                  key={conv.userId}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`p-3 cursor-pointer rounded-md flex justify-between items-center ${
                    selectedUserId === conv.userId ? 'bg-primary/10' : 'hover:bg-gray-100'
                  }`}
                  onClick={() => setSelectedUserId(conv.userId)}
                >
                  <div>
                    <div className="font-semibold">{conv.userName}</div>
                    <div className="text-sm text-gray-600 truncate">{conv.lastMessage}</div>
                  </div>
                  {conv.unreadCount > 0 && (
                    <Badge variant="destructive">{conv.unreadCount}</Badge>
                  )}
                </motion.div>
              ))
            ) : (
              <div className="text-center text-gray-600">
                {user.role === 'employer'
                  ? 'No conversations yet. Shortlist candidates to start messaging.'
                  : 'No conversations yet. Apply to jobs to start messaging employers.'}
              </div>
            )}
          </CardContent>
        </Card>
        {/* Chat Window */}
        <Card className="shadow-lg col-span-2">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-primary">
              {selectedUserId ? 'Chat' : 'Select a conversation'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selectedUserId ? (
              <div className="flex flex-col h-[calc(100vh-250px)]">
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.length > 0 ? (
                    messages.map((msg) => (
                      <motion.div
                        key={msg._id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className={`flex ${
                          msg.senderId._id === user._id ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <div
                          className={`max-w-xs p-3 rounded-lg ${
                            msg.senderId._id === user._id
                              ? 'bg-primary text-white'
                              : 'bg-gray-200 text-gray-800'
                          }`}
                        >
                          <div className="text-sm">{msg.content}</div>
                          <div className="text-xs text-gray-400 mt-1">
                            {new Date(msg.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </div>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <div className="text-center text-gray-600">
                      No messages yet. Start the conversation!
                    </div>
                  )}
                </div>
                <form onSubmit={handleSendMessage} className="p-4 flex gap-2">
                  <Input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onFocus={() => setIsInputFocused(true)}
                    onBlur={() => setIsInputFocused(false)}
                    placeholder="Type a message..."
                    className="flex-1"
                  />
                  <Button type="submit" disabled={!newMessage.trim()}>
                    Send
                  </Button>
                </form>
              </div>
            ) : (
              <div className="text-center text-gray-600">
                Select a user to start chatting.
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default Messages;