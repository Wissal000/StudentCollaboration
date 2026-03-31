import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function GroupDetails() {
  const { id } = useParams();
  const [group, setGroup] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const BASE_URL = "http://localhost:4000/api";

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [groupRes, membersRes] = await Promise.all([
          axios.get(`${BASE_URL}/groups/${id}`, { withCredentials: true }),
          axios.get(`${BASE_URL}/groups/${id}/members`, {
            withCredentials: true,
          }),
        ]);
        setGroup(groupRes.data);
        setMembers(membersRes.data);
      } catch (err) {
        setError("Failed to load group");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-6 flex flex-col gap-6">
        {/* Back button placeholder */}
        <div className="w-24 h-8 bg-gray-300 dark:bg-gray-700 rounded animate-pulse mb-6"></div>

        {/* Group info placeholder */}
        <div className="flex items-center gap-4 p-6 bg-white/30 dark:bg-gray-800/40 backdrop-blur-md rounded-lg animate-pulse">
          <div className="w-16 h-16 bg-indigo-500 rounded-full"></div>
          <div className="flex flex-col gap-2">
            <div className="w-40 h-6 bg-gray-300 dark:bg-gray-700 rounded"></div>
            <div className="w-24 h-4 bg-gray-200 dark:bg-gray-600 rounded"></div>
            <div className="w-64 h-4 bg-gray-200 dark:bg-gray-600 rounded"></div>
          </div>
        </div>

        {/* Members placeholder */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 animate-pulse"
            >
              <div className="w-10 h-10 bg-indigo-500 rounded-full"></div>
              <div className="flex-1 flex flex-col gap-2">
                <div className="w-24 h-4 bg-gray-300 dark:bg-gray-600 rounded"></div>
                <div className="w-32 h-3 bg-gray-200 dark:bg-gray-500 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (error) return <p className="p-6 text-center text-red-500">{error}</p>;
  if (!group) return <p className="p-6 text-center">Group not found</p>;

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white p-6">
      {/* Back Button */}
      <Button
        variant="ghost"
        className="flex items-center gap-2 mb-6"
        onClick={() => navigate("/dashboard")}
      >
        <ArrowLeft size={16} /> Back
      </Button>

      {/* Group Info */}
      <Card className="p-6 mb-8 bg-white/30 dark:bg-gray-800/40 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-indigo-500 flex items-center justify-center text-white text-2xl font-bold">
            {group.name[0].toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-semibold">{group.name}</h1>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {group._count?.members || 0} members
            </p>
            {group.description && (
              <p className="mt-2 text-gray-700 dark:text-gray-200">
                {group.description}
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* Members */}
      <h2 className="text-xl font-semibold mb-4">Members</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {members.map((m) => {
          const isCreator = group.creator?.id === m.userId;
          return (
            <div
              key={m.userId}
              className={`flex items-center gap-3 p-4 rounded-lg border transition ${
                isCreator
                  ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30"
                  : "border-gray-200 bg-white dark:bg-gray-800"
              }`}
            >
              {/* Avatar */}
              <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-semibold text-sm">
                {m.user.name[0].toUpperCase()}
              </div>

              {/* Info */}
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-medium truncate">
                  {m.user.name}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {m.user.email}
                </span>
              </div>

              {/* Creator Badge */}
              {isCreator && (
                <span className="ml-auto text-xs text-indigo-700 dark:text-indigo-300 font-medium">
                  Creator
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
