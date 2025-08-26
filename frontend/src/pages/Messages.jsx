import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { RefreshCw } from 'lucide-react';
import { toast } from '../components/ui/sonner';
import InfiniteScroll from 'react-infinite-scroll-component';
import { useAuth } from '../hooks/useAuth';
import { sendMessage, getConversation, markAsRead, getConversations } from '../api/messages';
import { useLocation, useNavigate } from 'react-router-dom';

function Messages() {
  const { user, token, loading: authLoading } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Scroll to bottom of chat section
  const scrollToBottom = () => {
    setTimeout(() => {
      if (messagesContainerRef.current) {
        messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
      }
    }, 100);
  };

  // Fetch conversations
  const fetchConversations = async () => {
    try {
      setLoading(true);
      const response = await getConversations(token);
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
  const fetchMessages = async (pageNum = 1, reset = false) => {
    if (!selectedUserId || !token) return;
    try {
      setLoading(true);
      const data = await getConversation(selectedUserId, token, pageNum);
      setTotalPages(data.totalPages || 1);
      setHasMore(pageNum < data.totalPages);
      setMessages((prev) => {
        const newMessages = reset ? data.messages : [...data.messages, ...prev];
        return newMessages.map(msg => ({
          ...msg,
          senderId: typeof msg.senderId === 'string' ? { _id: msg.senderId } : msg.senderId,
        }));
      });
      // Mark unread messages as read
      data.messages.forEach(async (msg) => {
        if (!msg.read && msg.receiverId._id === user._id) {
          await markAsRead(msg._id, token);
        }
      });
      // Refresh conversations to update unread counts
      await fetchConversations();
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

  // Initial fetch for conversations
  useEffect(() => {
    if (user && token) {
      fetchConversations();
    }
  }, [user, token]);

  // Fetch messages when selectedUserId changes
  useEffect(() => {
    if (selectedUserId && token) {
      setPage(1);
      setHasMore(true);
      fetchMessages(1, true);
    }
  }, [selectedUserId, token]);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom();
    }
  }, [messages]);

  // Handle sending a new message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUserId || sending) return;
    setSending(true);
    try {
      const data = await sendMessage({ receiverId: selectedUserId, content: newMessage }, token);
      const newMsg = {
        ...data.data,
        senderId: { _id: user._id }, // Normalize senderId
        receiverId: { _id: selectedUserId }, // Ensure receiverId is an object
        read: false, // Assume new message is unread for the receiver
        createdAt: new Date().toISOString(), // Fallback timestamp
      };
      setMessages((prev) => [...prev, newMsg]);
      setNewMessage('');
      toast.success('Message Sent', {
        description: 'Your message has been sent successfully.',
        action: { label: 'Close', onClick: () => {} },
      });
      await fetchConversations(); // Refresh conversations to update unread counts
      scrollToBottom();
    } catch (error) {
      toast.error(error.message || 'Failed to send message.', {
        action: { label: 'Close', onClick: () => {} },
      });
    } finally {
      setSending(false);
    }
  };

  // Handle refresh button
  const handleRefresh = async () => {
    try {
      setLoading(true);
      await fetchConversations();
      if (selectedUserId) {
        setPage(1);
        setHasMore(true);
        await fetchMessages(1, true);
      }
    } catch (error) {
      toast.error(error.message || 'Failed to refresh.', {
        action: { label: 'Close', onClick: () => {} },
      });
    } finally {
      setLoading(false);
    }
  };

  // Load more messages on scroll up
  const loadMoreMessages = () => {
    if (page < totalPages) {
      setPage((prev) => prev + 1);
      fetchMessages(page + 1);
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
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl font-bold text-primary">Conversations</CardTitle>
            <Button variant="ghost" size="icon" onClick={handleRefresh} disabled={loading}>
              <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
            </Button>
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
                <div
                  id="messages-container"
                  ref={messagesContainerRef}
                  className="flex-1 overflow-y-auto p-4 space-y-4"
                >
                  <InfiniteScroll
                    dataLength={messages.length}
                    next={loadMoreMessages}
                    inverse={true}
                    hasMore={hasMore}
                    loader={<div className="text-center text-gray-600">Loading...</div>}
                    scrollableTarget="messages-container"
                  >
                    {messages.length > 0 ? (
                      messages.map((msg) => (
                        <motion.div
                          key={msg._id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2 }}
                          className={`flex ${
                            msg.senderId._id === user._id ? 'justify-end' : 'justify-start'
                          } mb-2`}
                        >
                          <div
                            className={`max-w-xs p-3 rounded-lg shadow-sm ${
                              msg.senderId._id === user._id
                                ? 'bg-primary text-white'
                                : 'bg-gray-100 text-gray-800'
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
                    <div ref={messagesEndRef} />
                  </InfiniteScroll>
                </div>
                <form onSubmit={handleSendMessage} className="p-4 flex gap-2">
                  <Input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1"
                  />
                  <Button type="submit" disabled={!newMessage.trim() || sending}>
                    {sending ? 'Sending...' : 'Send'}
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