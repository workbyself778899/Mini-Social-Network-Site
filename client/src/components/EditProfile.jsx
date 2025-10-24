import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import { IoClose } from "react-icons/io5";

const EditProfile = ({ onClose }) => {
  const { register, handleSubmit, reset, formState:{errors} } = useForm();
  const [user, setUser] = useState(null);
  const [msg, setMsg] = useState("");
  const [preview, setPreview] = useState("");

  //  Fetch current user data
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const storedUser = JSON.parse(localStorage.getItem("user"));
        if (storedUser) {
          setUser(storedUser);
          reset({
            username: storedUser.username,
            bio: storedUser.bio || "",
            profilePicture: storedUser.profilePicture || "",
          });
          setPreview(storedUser.profilePicture || "");
        }
      } catch (err) {
        console.error("Error fetching user:", err);
      }
    };
    fetchUser();
  }, [reset]);

  // Handle profile picture preview
  const handlePictureChange = (e) => {
    setPreview(e.target.value);
  };

  // Submit updated profile data
  const onSubmit = async (data) => {
    console.log(data)
    try {
      const token = localStorage.getItem("token");
      const res = await axios.put("https://mini-social-network-site-backend.vercel.app/api/users/update", data, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setMsg("Profile updated successfully ");
      localStorage.setItem("user", JSON.stringify(res.data.user));
      setUser(res.data.user);

      // Close after short delay
      setTimeout(() => {
        onClose && onClose();
      }, 1500);
    } catch (err) {
      console.error(err);
      setMsg("Failed to update profile. So, Please relogin again ");
    }
  };

  return (
    <div className="fixed inset-0  bg-opacity-50 flex justify-center items-center  z-50">
      <div className="bg-white rounded-2xl p-6 w-full h-full relative shadow-xl flex flex-col justify-center ">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-600 hover:text-red-500"
        >
          <IoClose size={24} />
        </button>

        <h2 className="text-2xl font-bold text-center text-indigo-600 mb-4">
          Edit Profile
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 ">
          {/* Profile Picture Preview */}
          {preview && (
            <img
              src={preview}
              alt="Profile Preview"
              className="w-24 h-24 rounded-full mx-auto object-cover"
            />
          )}
          <p className="text-zinc-500 pl-1">Name :</p>
          <input
            {...register("username",{minLength:4})}
            placeholder="Username"
            className="border rounded-lg p-2"
          />
          {errors.username && <span className="text-red-700"> The length of word should  atleast contain 4 letter  </span> }
           <p className="text-zinc-500 pl-1">Tell about yourself :</p>
          <textarea
            {...register("bio",{minLength:20})}
            placeholder="Write something about you..."
            className="border rounded-lg p-2"
          />
          {errors.bio && <span className="text-red-700"> Bio Data should atleast consist of 20 length </span>  }
           <p className="text-zinc-500 pl-1">Image URL Link :</p>
          <input
            {...register("profilePicture")}
            placeholder="Profile Picture URL"
            onChange={handlePictureChange}
            className="border rounded-lg p-2"
          />
          {errors.profilePicture && <span className="text-red-700"> Problem in our Image URL </span>}
          <button
            type="submit"
            className="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700 transition"
          >
            Save Changes
          </button>

          {msg && <p className="text-center text-sm text-green-600">{msg}</p>}
        </form>
      </div>
    </div>
  );
};

export default EditProfile;
