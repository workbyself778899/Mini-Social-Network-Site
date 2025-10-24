import { useForm } from "react-hook-form";
import axios from "axios";
import { useState } from "react";

const CreatePost = () => {
  const { register, handleSubmit, reset } = useForm();
  const [msg, setMsg] = useState("");

  const onSubmit = async (data) => {
    try {
      const token = localStorage.getItem("token");
      // Map form fields to backend expected fields
      const payload = { content: data.content, image: data.imageUrl || data.image || "" };
      const res = await axios.post("https://mini-social-network-site-backend.vercel.app/api/posts", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 201) setMsg("Post created successfully!");
      reset();
    } catch (err) {
      setMsg("Error creating post");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white shadow-lg p-8 rounded-xl w-96">
        <h2 className="text-2xl font-bold text-center text-blue-600 mb-6">Create Post</h2>

  <textarea {...register("content")} placeholder="What's on your mind?" className="w-full border p-2 rounded mb-4" required></textarea>
  <input {...register("imageUrl")} placeholder="Image URL (optional)" className="w-full border p-2 rounded mb-4" />

        <button className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">Post</button>

        {msg && <p className="text-center text-sm mt-3">{msg}</p>}
      </form>
    </div>
  );
};

export default CreatePost;
