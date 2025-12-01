import React, { useEffect, useState } from 'react';

export default function Profile() {
  const [user, setUser] = useState(null);
  const email = localStorage.getItem('userEmail'); // from login save email

  useEffect(() => {
    fetch(`http://localhost:5000/api/user/${email}`)
      .then(res => res.json())
      .then(data => setUser(data))
      .catch(err => console.error('Error fetching user:', err));
  }, [email]);

  if (!user) return <div>Loading profile...</div>;

  return (
    <div className="max-w-xl mx-auto bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-semibold mb-4 text-center text-blue-700">Profile Information</h2>
      <div className="space-y-3">
        <p><strong>Full Name:</strong> {user.fullName}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Mobile No:</strong> {user.mobileNo}</p>
        <p><strong>Created Date:</strong> {new Date(user.createdDate).toLocaleString()}</p>
      </div>
    </div>
  );
}
