import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { useToast } from '../components/ui/sonner';
import { useAuth } from '../hooks/useAuth';
import { sendMessage, getConversations, getConversation, markAsRead } from '../api/messages';

// Messages page with conversation list and chat window
function Messages() {
  const { user, loading: authLoading } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Fetch conversations and set up polling
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const data = await getConversations();
        setConversations(data.conversations);
      } catch (error) {
        toast({
          title: 'Error',
          description: error.message || 'Failed to load conversations.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
    const interval = setInterval(fetchConversations, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, [toast]);

  // Fetch messages for selected conversation and set up polling
  useEffect(() => {
    if (!selectedUserId) return;

    const fetchMessages = async () => {
      try {
        const data = await getConversation(selectedUserId);
        setMessages(data.messages);
        // Mark unread messages as read
        data.messages.forEach(async (msg) => {
          if (!msg.read && msg.receiverId._id === user.id) {
            await markAsRead(msg._id);
          }
        });
      } catch (error) {
        toast({
          title: 'Error',
          description: error.message || 'Failed to load messages.',
          variant: 'destructive',
        });
      }
    };

    fetchMessages();
    const interval = setInterval(fetchMessages, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, [selectedUserId, user, toast]);

  // Handle sending a new message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      const data = await sendMessage({ receiverId: selectedUserId, content: newMessage });
      setMessages([...messages, data.data]);
      setNewMessage('');
      toast({
        title: 'Message Sent',
        description: 'Your message has been sent successfully.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to send message.',
        variant: 'destructive',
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
            {conversations.map((conv) => (
              <motion.div
                key={conv.userId}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`p-2 cursor-pointer rounded-md ${
                  selectedUserId === conv.userId ? 'bg-primary/10' : 'hover:bg-gray-100'
                }`}
                onClick={() => setSelectedUserId(conv.userId)}
              >
                <div className="font-semibold">{conv.userName}</div>
                <div className="text-sm text-gray-600 truncate">{conv.lastMessage}</div>
              </motion.div>
            ))}
            {conversations.length === 0 && (
              <div className="text-center text-gray-600">No conversations found.</div>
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
                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                  {messages.map((msg) => (
                    <motion.div
                      key={msg._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className={`flex ${
                        msg.senderId._id === user.id ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <div
                        className={`max-w-xs p-3 rounded-lg ${
                          msg.senderId._id === user.id
                            ? 'bg-primary text-white'
                            : 'bg-gray-200 text-gray-800'
                        }`}
                      >
                        <div className="text-sm">{msg.content}</div>
                        <div className="text-xs text-gray-400 mt-1">
                          {new Date(msg.createdAt).toLocaleTimeString()}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
                <form onSubmit={handleSendMessage} className="p-4 flex gap-2">
                  <Input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1"
                  />
                  <Button type="submit">Send</Button>
                </form>
              </div>
            ) : (
              <div className="text-center text-gray-600">Select a user to start chatting.</div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default Messages;