// File: src/pages/Profile.js
import React, { useEffect, useState } from "react";

export default function Profile() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Fetch user data from localStorage or backend API
    const storedUser = JSON.parse(localStorage.getItem("user"));
    setUser(storedUser);
  }, []);

  if (!user) return <p>Loading profile...</p>;

  return (
    <div className="bg-white p-6 rounded-xl shadow-md max-w-lg mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-indigo-600">My Profile</h2>
      <p><strong>Full Name:</strong> {user.full_name}</p>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Mobile No:</strong> {user.mobile_no}</p>
      <p><strong>Created Date:</strong> {user.created_date}</p>
    </div>
  );
}
