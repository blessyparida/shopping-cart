import React, { useState } from "react";
import { useAppStore } from "../store/appStore";

const Profile = () => {
  const { user } = useAppStore();

  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });

  if (!user) return <p className="p-4">You are not logged in.</p>;

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async () => {
  try {
    const res = await fetch(
      `${import.meta.env.VITE_BASE_URL}/api/user/${user._id}`, // match backend
      {
        method: "PUT", // must be PUT
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(formData),
      }
    );

    const data = await res.json();

    if (res.ok) {
      alert("Profile updated!");
      setEditing(false);
    } else {
      alert(data.message || "Update failed.");
    }
  } catch (err) {
    console.error("Error updating profile:", err);
    alert("Server error while updating.");
  }
};


  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white shadow-md rounded-xl">
      <h2 className="text-2xl font-bold mb-4">User Profile</h2>

      <div className="space-y-4 text-gray-800">
        <div>
          <label className="block font-medium">Name:</label>
          <input
            type="text"
            name="name"
            disabled={!editing}
            value={formData.name}
            onChange={handleChange}
            className="w-full p-2 border rounded"
          />
        </div>

        <div>
          <label className="block font-medium">Email:</label>
          <input
            type="email"
            name="email"
            disabled={!editing}
            value={formData.email}
            onChange={handleChange}
            className="w-full p-2 border rounded"
          />
        </div>

        <p><strong>Role:</strong> {user.role || "User"}</p>
        <p><strong>Joined:</strong> {new Date(user.createdAt).toDateString()}</p>

        {editing ? (
          <button
            onClick={handleSave}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            Save
          </button>
        ) : (
          <button
            onClick={() => setEditing(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Edit Profile
          </button>
        )}
      </div>
    </div>
  );
};

export default Profile;
