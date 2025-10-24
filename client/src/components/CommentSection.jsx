import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { FaUserCircle, FaThumbsUp } from "react-icons/fa";

const CommentSection = ({ postId, comments = [], currentUser }) => {
  const { register, handleSubmit, reset } = useForm();
  const [commentList, setCommentList] = useState([]);

  useEffect(() => {
    // fetch latest comments when component mounts
    const fetchComments = async () => {
      try {
        const res = await fetch(`https://mini-social-network-site-backend.vercel.app/api/posts/${postId}/comments`);
        const data = await res.json();
        setCommentList(data.comments || []);
      } catch (err) {
        console.error('Failed to fetch comments', err);
        // fallback to provided comments
        setCommentList(comments || []);
      }
    };
    fetchComments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  const onSubmit = async (data) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`https://mini-social-network-site-backend.vercel.app/api/posts/${postId}/comment`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ text: data.text }),
      });
      const result = await res.json();
      // backend returns { message, comment, postId }
      if (result.comment) {
        setCommentList(prev => [...prev, result.comment]);
      } else if (result.post && result.post.comments) {
        setCommentList(result.post.comments);
      }
      reset();
    } catch (err) {
      console.error("Comment failed:", err);
    }
  };

  const toggleCommentLike = async (commentId) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`https://mini-social-network-site-backend.vercel.app/api/posts/${postId}/comment/${commentId}/like`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await res.json();
      // update the comment likes locally
      setCommentList(prev => prev.map(c => c._id === commentId || c.id === commentId ? { ...c, likes: result.likesCount !== undefined ? new Array(result.likesCount).fill(null) : (c.likes || []) } : c));
    } catch (err) {
      console.error('Comment like failed', err);
    }
  };

  return (
    <div className="mt-4 border-t pt-3">
      <h3 className="font-semibold mb-2">Comments</h3>

      {commentList.map((c) => (
        
        <div key={c._id || c.id} className="flex items-start gap-2 mb-2">
          {c.author?.profilePicture ? (
            <img
              src={c.author.profilePicture}
              alt="user"
              className="w-8 h-8 rounded-full"
            />
          ) : (
            <FaUserCircle className="text-2xl text-gray-400" />
          )}
          <div className="bg-gray-100 p-2 rounded-xl w-full">
            <div className="flex items-center justify-between">
        
               <p className="text-sm font-semibold">{c.author?.username || "User"} </p>
           
                   <p className="text-zinc-500 text-[12px]">Date : { c.createdAt.slice(0,4) } </p>
             
            </div>
            <p className="text-gray-700">{c.text}</p>
             <div className="flex items-center gap-2 text-sm text-gray-600">
                  <button onClick={() => toggleCommentLike(c._id || c.id)} className="flex items-center gap-1">
                    <FaThumbsUp />
                  </button>
                  <span>{c.likes ? c.likes.length : 0}</span>
                </div>
          </div>
        </div>
      ))}

      <form onSubmit={handleSubmit(onSubmit)} className="flex gap-2 mt-3">
        <input
          {...register("text", { required: true })}
          placeholder="Add a comment..."
          className="flex-1 border p-2 rounded-lg"
        />
        <button
          type="submit"
          className="bg-indigo-500 text-white px-4 rounded-lg hover:bg-indigo-600"
        >
          Post
        </button>
      </form>
    </div>
  );
};

export default CommentSection;
