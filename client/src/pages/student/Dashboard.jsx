import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import CreateGroupModal from "../../component/student/CreateGroupModal";
import { connectSocket, disconnectSocket } from "@/socket";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Sun, Moon } from "lucide-react";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const [darkMode, setDarkMode] = useState(false);
  const [open, setOpen] = useState(false);
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [joining, setJoining] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [messagesByGroup, setMessagesByGroup] = useState({});
  const [drafts, setDrafts] = useState({});
  const navigate = useNavigate();

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const socketRef = useRef(null);

  const BASE_URL = "http://localhost:4000/api";

  /** ---------------- FETCH USER ---------------- **/
  const fetchCurrentUser = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/users/me`, {
        withCredentials: true,
      });
      setCurrentUser(res.data);
    } catch {
      toast.error("Please log in again");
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
    } catch {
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

  /** ---------------- SOCKET ---------------- **/
  useEffect(() => {
    socketRef.current = connectSocket();
    const socket = socketRef.current;

    if (!socket) return;

    const handleReceive = (msg) => {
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
    };

    socket.on("receiveMessage", handleReceive);

    return () => {
      socket.off("receiveMessage", handleReceive);
      disconnectSocket();
    };
  }, []);

  /** ---------------- JOIN ROOM ---------------- **/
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

  /** ---------------- INIT ---------------- **/
  useEffect(() => {
    fetchCurrentUser();
    fetchGroups();
  }, []);

  /** ---------------- AUTO FOCUS ---------------- **/
  useEffect(() => {
    inputRef.current?.focus();
  }, [selectedGroup]);

  /** ---------------- SCROLL ---------------- **/
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  /** ---------------- JOIN ---------------- **/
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
      // Check if server sent an error message
      const message = err.response?.data?.error || "Failed to join group";
      toast.error(message);
    } finally {
      setJoining(false);
    }
  };

  /** ---------------- SEND MESSAGE ---------------- **/
  const handleSendMessage = async () => {
    const message = drafts[selectedGroup?.id];

    if (!message?.trim() || !selectedGroup) return;

    try {
      await axios.post(
        `${BASE_URL}/messages/send`,
        {
          content: message,
          groupId: selectedGroup.id,
        },
        { withCredentials: true },
      );
      setDrafts((prev) => ({
        ...prev,
        [selectedGroup.id]: "",
      }));
    } catch (err) {
      const msg = err.response?.data?.error || "Message failed";
      toast.error(msg);
    }
  };

  /** ---------------- CURRENT DATA ---------------- **/
  const messages = selectedGroup ? messagesByGroup[selectedGroup.id] || [] : [];

  const message = selectedGroup ? drafts[selectedGroup.id] || "" : "";

  /** ---------------- UI ---------------- **/
  return (
    <div
      className={`${darkMode ? "dark" : ""} h-screen flex transition-colors duration-300`}
    >
      {/* SIDEBAR */}
      <aside className="w-80 bg-white dark:bg-[#0f172a] border-r border-gray-200 dark:border-gray-700 flex flex-col justify-between transition-colors duration-300">
        {/* TOP: User Info */}
        <div className="p-4 flex items-center gap-3 border-b border-gray-200 dark:border-gray-700">
          {currentUser && (
            <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-semibold shadow-md">
              {currentUser.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase()}
            </div>
          )}
          <div className="flex flex-col">
            <span className="text-gray-800 dark:text-gray-100 font-semibold text-sm">
              {currentUser?.name || "Guest"}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {currentUser?.email}
            </span>
          </div>
        </div>

        {/* MIDDLE: Groups */}
        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {groups.map((group) => (
            <div
              key={group.id}
              onClick={() => setSelectedGroup(group)}
              className={`p-3 rounded-xl cursor-pointer transition-all duration-200 ${
                selectedGroup?.id === group.id
                  ? "bg-indigo-100 dark:bg-indigo-700"
                  : "hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              <p className="font-medium text-gray-800 dark:text-gray-100">
                {group.name}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {group._count?.members || 0} members
              </p>
            </div>
          ))}
        </div>

        {/* BOTTOM: Actions */}
        <div className="p-4 flex items-center justify-between border-t border-gray-200 dark:border-gray-700">
          {/* Left: Create */}
          <Button size="sm" onClick={() => setOpen(true)}>
            + Create Group
          </Button>

          {/* Right: Dark mode */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </aside>

      {/* CHAT */}
      <div className="flex-1 flex flex-col bg-gray-50 dark:bg-[#0f172a] transition-colors duration-300">
        {/* Chat Header */}
        {selectedGroup && (
          <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1e293b] shadow-sm transition-colors duration-300">
            <div>
              <h2
                className="font-semibold text-gray-800 dark:text-gray-100 text-lg cursor-pointer hover:underline"
                onClick={() => navigate(`/groups/${selectedGroup.id}`)}
              >
                {selectedGroup.name}
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {selectedGroup._count?.members || 0} members
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => handleJoin(selectedGroup.id)}
              disabled={joining}
            >
              {joining ? "Joining..." : "Join"}
            </Button>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {messages.length === 0 ? (
            <p className="text-center text-gray-400 mt-10">No messages yet</p>
          ) : (
            messages.map((msg) => {
              const isMe = msg.senderId === currentUser?.id;
              return (
                <div
                  key={msg.id}
                  className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[70%] p-3 rounded-2xl shadow-sm text-sm transition-colors duration-300 ${
                      isMe
                        ? "bg-indigo-600 text-white dark:bg-indigo-500"
                        : "bg-gray-200 text-gray-900 dark:bg-gray-800 dark:text-gray-200"
                    }`}
                  >
                    <p className="text-xs opacity-70 mb-1">{msg.sender}</p>
                    <p>{msg.content}</p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        {selectedGroup && (
          <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex gap-2 bg-white dark:bg-gray-800 shadow-inner transition-colors duration-300">
            <input
              ref={inputRef}
              value={message}
              onChange={(e) =>
                setDrafts({ ...drafts, [selectedGroup.id]: e.target.value })
              }
              placeholder="Type a message..."
              className="flex-1 px-4 py-2 rounded-full bg-gray-100 dark:bg-gray-700 outline-none dark:text-white transition-colors duration-300"
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
            />
            <Button
              onClick={handleSendMessage}
              disabled={!drafts[selectedGroup?.id]?.trim()}
            >
              Send
            </Button>
          </div>
        )}
      </div>

      {/* MODAL */}
      <CreateGroupModal open={open} setOpen={setOpen} onSuccess={fetchGroups} />
    </div>
  );
}

export default Dashboard;
