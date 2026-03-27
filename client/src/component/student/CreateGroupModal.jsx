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
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
        <h2 className="text-xl font-semibold mb-4">Create Group</h2>

        <input
          type="text"
          name="name"
          placeholder="Group name"
          onChange={handleChange}
          className="w-full mb-3 p-2 border rounded"
        />

        <textarea
          name="description"
          placeholder="Description (optional)"
          onChange={handleChange}
          className="w-full mb-4 p-2 border rounded"
        />

        <div className="flex justify-end gap-3">
          <button
            onClick={() => setOpen(false)}
            className="px-4 py-2 rounded bg-gray-200"
          >
            Cancel
          </button>

          <button
            onClick={handleCreate}
            disabled={loading}
            className="px-4 py-2 rounded bg-purple-600 text-white hover:bg-purple-700"
          >
            {loading ? "Creating..." : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CreateGroupModal;