import React, { useState } from "react";
import axios from "axios";
import { toast } from "sonner";

function CreateGroupModal({ open, setOpen, onSuccess }) {
  const [form, setForm] = useState({
    name: "",
    description: "",
  });
  const [loading, setLoading] = useState(false);

  const BASE_URL = "http://localhost:4000/api";

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCreate = async () => {
    if (!form.name) return toast.error("Group name is required");

    setLoading(true);
    try {
      await axios.post(`${BASE_URL}/groups`, form, {
        withCredentials: true,
      });
      toast.success("Group created");
      setOpen(false);
      setForm({ name: "", description: "" });
      onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.error || "Error creating group");
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/30 z-50">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl p-6">
        {/* Title */}
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-5 tracking-tight">
          Create Group
        </h2>

        {/* Input */}
        <input
          type="text"
          name="name"
          placeholder="Group name"
          onChange={handleChange}
          className="w-full mb-3 px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 outline-none text-sm"
        />

        {/* Textarea */}
        <textarea
          name="description"
          placeholder="Description (optional)"
          onChange={handleChange}
          className="w-full mb-5 px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 outline-none text-sm resize-none h-20"
        />

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <button
            onClick={() => setOpen(false)}
            className="px-4 py-2 text-sm text-gray-600 dark:text-gray-300"
          >
            Cancel
          </button>

          <button
            onClick={handleCreate}
            disabled={loading}
            className="px-4 py-2 text-sm rounded-lg bg-gray-900 text-white dark:bg-white dark:text-gray-900"
          >
            {loading ? "Creating..." : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CreateGroupModal;
