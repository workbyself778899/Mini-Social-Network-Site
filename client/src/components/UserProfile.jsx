import React, { useState } from "react";
import { FaEdit, FaUserCircle } from "react-icons/fa";
import EditProfile from "./EditProfile";

const UserProfile = ({ user, onUpdate }) => {
  const [editing, setEditing] = useState(false);
  const [isFriend, setIsFriend] = useState(false);

  React.useEffect(() => {
    // determine if current user has this user as friend
    const current = JSON.parse(localStorage.getItem('user') || 'null');
    if (!current || !user) return;
    const friends = current.friends || [];
    setIsFriend(friends.some(id => id === user._id || id === user.id));
  }, [user]);

  const toggleFriend = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`https://mini-social-network-site-backend.vercel.app/api/users/${user._id}/friend`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await res.json();
      setIsFriend(prev => !prev);
      // optionally update localStorage user friends list
      const localUser = JSON.parse(localStorage.getItem('user') || 'null');
      if (localUser) {
        localUser.friends = result.friends || localUser.friends;
        localStorage.setItem('user', JSON.stringify(localUser));
      }
    } catch (err) {
      console.error('Toggle friend failed', err);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white shadow-md rounded-2xl p-6 mt-10 text-center">
      <div onClick={() => setEditing(true)} className="cursor-pointer inline-block">
        {user.profilePicture ? (
          <img
            src={user.profilePicture}
            alt="Profile"
            className="w-24 h-24 rounded-full mx-auto border-4 border-indigo-500"
          />
        ) : (
          <FaUserCircle className="mx-auto text-6xl text-gray-400" />
        )}
      </div>
      <h2 className="text-2xl font-semibold mt-3">{user.username}</h2>
      <p className="text-gray-600 mt-2">{user.bio || "No bio added yet."}</p>

      <div className="flex gap-3 justify-center mt-4">
        <button
          onClick={() => setEditing(true)}
          className="px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 flex items-center gap-2"
        >
          <FaEdit /> Edit Profile
        </button>

        <button
          onClick={toggleFriend}
          className={`px-4 py-2 rounded-lg ${isFriend ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`}
        >
          {isFriend ? 'Remove Friend' : 'Add Friend'}
        </button>
      </div>

      {editing && <EditProfile user={user} onClose={() => setEditing(false)} onUpdate={onUpdate} />}
    </div>
  );
};

export default UserProfile;
