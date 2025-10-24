import React, { useEffect, useState } from "react";
import CommentSection from "./CommentSection";
import { FaHeart, FaRegHeart, FaRegComment } from "react-icons/fa";
import api from '../utils/api';


const PostCard = ({ post, currentUser, fetchPosts, onDelete }) => {
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likes ? post.likes.length : 0);
  const [showComments, setShowComments] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content || '');
  const [editImage, setEditImage] = useState(post.image || '');

  const data = new Date(post?.createdAt)
  const nDate = `${data.getFullYear()}/${data.getMonth()+1}/${data.getDate()}` 



  useEffect(() => {
    if (!currentUser) return;
    const isLiked = post.likes && post.likes.some((id) => id.toString() === (currentUser._id || currentUser.id));
    setLiked(isLiked);
    setLikesCount(post.likes ? post.likes.length : 0);
  }, [post, currentUser]);

  const handleLike = async (postId) => {
    try {
      const res = await api.put(`/posts/${postId}/like`);
      const data = res.data;
      if (data && typeof data.likesCount !== 'undefined') setLikesCount(data.likesCount);
      if (data && typeof data.liked !== 'undefined') setLiked(data.liked);
    } catch (err) {
      console.error("Like failed:", err);
    }
  };

  const startEdit = () => {
    setIsEditing(true);
    setEditContent(post.content || '');
    setEditImage(post.image || '');
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setEditContent(post.content || '');
    setEditImage(post.image || '');
  };

  const saveEdit = async () => {
    try {
      await api.put(`/posts/edit/${post._id}`, { content: editContent, image: editImage });
      setIsEditing(false);
      if (fetchPosts) fetchPosts();
    } catch (err) {
      console.error('Save edit failed', err);
    }
  };

  return (
    <div className="bg-white shadow-md rounded-2xl p-4 mt-6 max-w-xl mx-auto">
      <div className="flex items-center justify-between gap-2">
       <div className="flex gap-2 items-center">
         <img
          src={post.author?.profilePicture}
          alt="author"
          className="w-10 h-10 rounded-full"
        />
        <p className="font-semibold">{post.author?.username}</p>
       </div>
        <div>{nDate}</div>
      </div>
    <hr />
      {post.image && (
        <img
          src={post.image}
          alt="Post"
          className="rounded-xl mt-3 w-full object-cover"
        />
      )}
      <p className="mt-2">{post.content}</p>

      <div className="flex items-center gap-3 mt-3">
        {/* Like  */}
        <button onClick={()=>handleLike(post._id)} >
          {liked ? (
            <FaHeart className="text-red-500 text-xl" />
          ) : (
            <FaRegHeart className="text-xl" />
          )}
        </button>
        
        <span>{likesCount} likes</span>

          {/* comment  */}
        <button onClick={() => setShowComments(s => !s)} className="ml-2 flex items-center gap-2">
          <FaRegComment className="text-xl" />
          <span className="text-sm">{post.comments ? post.comments.length : 0}</span>
        </button>

        {/* Show edit/delete controls if current user is the author */}
        {currentUser && post.author && (post.author._id?.toString() === currentUser._id || post.author._id?.toString() === currentUser.id || post.author.toString() === currentUser._id) && (
          <div className="ml-auto flex items-center gap-2">
            {!isEditing ? (
              <>
                <button onClick={startEdit} className="text-sm text-yellow-600">Edit</button>
                <button onClick={() => onDelete && onDelete(post._id)} className="text-sm text-red-500">Delete</button>
              </>
            ) : (
              <>
                <button onClick={saveEdit} className="text-sm text-blue-600">Save</button>
                <button onClick={cancelEdit} className="text-sm text-gray-500">Cancel</button>
              </>
            )}
          </div>
        )}
      </div>
      {showComments && (
        <CommentSection postId={post._id} comments={post.comments} currentUser={currentUser} />
      )}
      {/* Inline edit area shown below when editing */}
      {isEditing && (
        <div className="mt-3">
          <textarea value={editContent} onChange={e => setEditContent(e.target.value)} className="w-full border p-2 rounded mb-2" />
          <input value={editImage} onChange={e => setEditImage(e.target.value)} placeholder="Image URL (optional)" className="w-full border p-2 rounded mb-2" />
        </div>
      )}
    </div>
  );
};

export default PostCard;
