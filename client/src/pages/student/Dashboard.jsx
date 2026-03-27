import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import CreateGroupModal from "../../component/student/CreateGroupModal";
import { connectSocket, disconnectSocket } from "@/socket";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Sun, Moon } from "lucide-react";

function Dashboard() {
  const [darkMode, setDarkMode] = useState(false);
  const [open, setOpen] = useState(false);
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [joining, setJoining] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [messagesByGroup, setMessagesByGroup] = useState({});
  const [message, setMessage] = useState("");

  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);
  const BASE_URL = "http://localhost:4000/api";

  /** ---------------- FETCH USER ---------------- **/
  const fetchCurrentUser = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/users/me`, {
        withCredentials: true,
      });
      setCurrentUser(res.data);
      return res.data;
    } catch (err) {
      toast.error("Please log in again");
      return null;
    }
  };

  /** ---------------- FETCH GROUPS ---------------- **/
  const fetchGroups = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/groups`, {
        withCredentials: true,
      });
      setGroups(res.data);

      if (res.data.length > 0 && !selectedGroup) {
        setSelectedGroup(res.data[0]);
      }
    } catch (err) {
      toast.error("Failed to load groups");
    }
  };

  /** ---------------- FETCH MESSAGES ---------------- **/
  const fetchMessages = async (groupId) => {
    try {
      const res = await axios.get(`${BASE_URL}/messages/${groupId}/messages`, {
        withCredentials: true,
      });

      setMessagesByGroup((prev) => ({
        ...prev,
        [groupId]: res.data || [],
      }));

      scrollToBottom();
    } catch (err) {
      console.error(err);
    }
  };

  /** ---------------- SOCKET INIT (ONLY ONCE) ---------------- **/
  useEffect(() => {
    socketRef.current = connectSocket();
    const socket = socketRef.current;

    if (!socket) return;

    socket.on("receiveMessage", (msg) => {
      setMessagesByGroup((prev) => {
        const groupMessages = prev[msg.groupId] || [];
        return {
          ...prev,
          [msg.groupId]: [...groupMessages, msg],
        };
      });

      if (msg.groupId === selectedGroup?.id) {
        scrollToBottom();
      }
    });

    return () => {
      socket.off("receiveMessage");
      disconnectSocket();
    };
  }, []);

  /** ---------------- JOIN / LEAVE ROOM ---------------- **/
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || !selectedGroup?.id) return;

    socket.emit("joinGroup", selectedGroup.id);

    if (!messagesByGroup[selectedGroup.id]) {
      fetchMessages(selectedGroup.id);
    }

    return () => {
      socket.emit("leaveGroup", selectedGroup.id);
    };
  }, [selectedGroup]);

  /** ---------------- INITIAL LOAD ---------------- **/
  useEffect(() => {
    fetchCurrentUser();
    fetchGroups();
  }, []);

  /** ---------------- SCROLL ---------------- **/
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  /** ---------------- JOIN GROUP ---------------- **/
  const handleJoin = async (groupId) => {
    setJoining(true);
    try {
      await axios.post(
        `${BASE_URL}/groups/join`,
        { groupId },
        { withCredentials: true },
      );
      toast.success("Joined group");
      fetchGroups();
    } catch (err) {
      toast.error("Failed to join group");
    } finally {
      setJoining(false);
    }
  };

  /** ---------------- SEND MESSAGE ---------------- **/
  const handleSendMessage = async () => {
    if (!message.trim() || !selectedGroup) return;

    try {
      await axios.post(
        `${BASE_URL}/messages/send`,
        {
          content: message,
          groupId: selectedGroup.id,
          senderId: currentUser.id,
        },
        { withCredentials: true },
      );

      setMessage("");
    } catch (err) {
      toast.error("Failed to send message");
    }
  };

  /** ---------------- CURRENT MESSAGES ---------------- **/
  const messages = selectedGroup ? messagesByGroup[selectedGroup.id] || [] : [];

  /** ---------------- UI ---------------- **/
  return (
    <div className={`${darkMode ? "dark" : ""}`}>
      <div className="min-h-screen p-6 flex flex-col md:flex-row gap-6 bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
        {/* SIDEBAR */}
        <div className="w-full md:w-1/4 flex flex-col gap-4">
          <div className="flex justify-between items-center mb-4">
            {/* Title */}
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">
              Groups
            </h2>

            {/* Buttons group */}
            <div className="flex items-center gap-2">
              {/* Create button */}
              <Button
                className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg px-3 py-1"
                onClick={() => setOpen(true)}
              >
                + Create
              </Button>

              {/* Dark mode toggle */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:scale-110 transition-transform"
              >
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2 max-h-[70vh] overflow-y-auto">
            {groups.map((group) => (
              <div
                key={group.id}
                onClick={() => setSelectedGroup(group)}
                className={`p-3 rounded-lg cursor-pointer transition-colors duration-200 flex flex-col ${
                  selectedGroup?.id === group.id
                    ? "bg-purple-100 dark:bg-purple-700 text-purple-900 dark:text-white shadow-sm"
                    : "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-900 dark:text-gray-200"
                }`}
              >
                <p className="font-medium">{group.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {group._count?.members || 0} members
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* CHAT */}
        <div className="flex-1 flex flex-col bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors duration-300">
          {selectedGroup ? (
            <>
              {/* HEADER */}
              <div className="p-4 border-b flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200">
                    {selectedGroup.name}
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {selectedGroup._count?.members || 0} members
                  </p>
                </div>
                <Button
                  className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg px-3 py-1"
                  onClick={() => handleJoin(selectedGroup.id)}
                  disabled={joining}
                >
                  {joining ? "Joining..." : "Join"}
                </Button>
              </div>

              {/* MESSAGES */}
              <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3">
                {messages.length === 0 ? (
                  <p className="text-gray-400 dark:text-gray-500 text-center mt-10">
                    No messages yet
                  </p>
                ) : (
                  messages.map((msg) => {
                    const isMe = msg.senderId === currentUser?.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`px-4 py-2 rounded-xl max-w-[70%] text-sm shadow-sm ${
                            isMe
                              ? "bg-purple-200 dark:bg-purple-600 text-gray-900 dark:text-white"
                              : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                          }`}
                        >
                          <p className="text-xs font-semibold mb-1 text-gray-600 dark:text-gray-400">
                            {msg.sender}
                          </p>
                          <p>{msg.content}</p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* INPUT */}
              <div className="p-4 border-t flex gap-2">
                <input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-purple-400 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600"
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                />
                <Button
                  className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg px-5"
                  onClick={handleSendMessage}
                >
                  Send
                </Button>
              </div>
            </>
          ) : (
            <p className="m-auto text-gray-400 dark:text-gray-500 text-lg">
              Select a group
            </p>
          )}
        </div>

        <CreateGroupModal
          open={open}
          setOpen={setOpen}
          onSuccess={fetchGroups}
        />
      </div>
    </div>
  );
}

export default Dashboard;
