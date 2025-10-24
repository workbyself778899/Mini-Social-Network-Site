import React, { useState, useEffect } from "react";
import EditProfile from "./EditProfile";
import api from '../utils/api';
import PostCard from "./PostCard";
import { FaUserEdit, FaCamera, FaQuoteLeft, FaUserFriends } from "react-icons/fa";
import { MdOutlinePostAdd } from "react-icons/md";

const Profile = () => {
  const [openEdit, setOpenEdit] = useState(false);
  const [posts, setPosts] = useState([]);
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('user');
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (err) {
      console.warn('Failed to parse local user, will fetch from API', err);
      // remove malformed value to avoid repeat parse errors
      try { localStorage.removeItem('user'); } catch (e) {}
      return null;
    }
  });

  // post delete option 
  
  const handleDelete = async (id) => {
    try {
      await api.delete(`/posts/${id}`);
      fetchPosts();
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  //  Fetch posts from backend
  const fetchPosts = async (u) => {
    try {
      const me = u || user;
      if (!me || (!me.id && !me._id)) return setPosts([]);
      const userId = me.id || me._id;
      const res = await api.get(`/posts/user/${userId}`);
      setPosts(res.data || []);
    } catch (err) {
      console.error("Error fetching posts:", err);
    }
  };

  // If we don't have a parsed user, try to fetch current user from API
  useEffect(() => {
    const ensureUser = async () => {
      if (user) {
        // have user, fetch posts
        fetchPosts(user);
        return;
      }
      try {
        const res = await api.get('/users/me');
        if (res && res.data) {
          setUser(res.data);
          try { localStorage.setItem('user', JSON.stringify(res.data)); } catch (e) {}
          fetchPosts(res.data);
        }
      } catch (err) {
        console.warn('Could not load current user from API', err);
      }
    };
    ensureUser();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-indigo-100 flex flex-col sm:flex-row justify-center gap-8 p-6 sm:p-10">
      
      {/* ================= LEFT SIDE — PROFILE ================= */}
      <div className="flex flex-col items-center bg-white shadow-xl rounded-2xl p-8 w-full sm:w-1/3 relative overflow-hidden border border-indigo-100">
        {/* Glowing circles */}
        <div className="absolute -top-16 -right-16 w-40 h-40 bg-indigo-200 rounded-full opacity-20 blur-3xl"></div>
        <div className="absolute -bottom-16 -left-16 w-40 h-40 bg-purple-300 rounded-full opacity-20 blur-3xl"></div>

        {/* Profile Picture */}
        <div className="relative group">
          <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-indigo-500 shadow-lg">
            <img
              src={user.profilePicture || "https://cdn-icons-png.flaticon.com/512/149/149071.png"}
              alt="Profile"
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            />
          </div>
          <div className="absolute bottom-0 right-0 bg-indigo-600 p-2 rounded-full text-white shadow-md">
            <FaCamera size={14} />
          </div>
        </div>

        {/* Username */}
        <h2 className="text-3xl font-semibold text-gray-800 mt-4 tracking-wide flex items-center gap-2">
          <FaUserFriends className="text-indigo-500" />
          {user.username}
        </h2>

        {/* Bio */}
        <p className="text-gray-600 text-center mt-3 text-sm sm:text-base max-w-sm italic">
          <FaQuoteLeft className="inline-block text-indigo-400 mr-2" />
          {user.bio || "No bio added yet."}
        </p>

        {/* Edit Button */}
        <button
          onClick={() => setOpenEdit(true)}
          className="mt-6 flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-6 py-2 rounded-lg shadow-md transition-all duration-300 hover:scale-105"
        >
          <FaUserEdit size={18} /> Edit Profile
        </button>

        {/* Divider */}
        <div className="mt-8 w-24 h-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"></div>

        {/* Edit Modal */}
        {openEdit && <EditProfile onClose={() => setOpenEdit(false)} />}
      </div>

      {/* ================= RIGHT SIDE — POSTS ================= */}
      <div className="flex-1 bg-white shadow-xl rounded-2xl p-6 border border-indigo-100">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <MdOutlinePostAdd className="text-indigo-600" /> User Posts
          </h1>
        </div>

        {/* Post List */}
        {posts.length > 0 ? (
          <div className="space-y-4">
            {posts.map((p) => (
              <PostCard key={p._id} post={p} currentUser={user} fetchPosts={fetchPosts} onDelete={handleDelete} />
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-500 mt-6 text-sm">
            No posts found 💤
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
