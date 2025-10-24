import { useForm } from "react-hook-form";
import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import Navbar from "./Navbar";

const Login = () => {
  const { register, handleSubmit, reset } = useForm();
  const [msg, setMsg] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    try {
      const res = await axios.post("https://mini-social-network-site-back-git-2e64a0-axes-projects-1616aee9.vercel.app/api/users/login", data);
      localStorage.setItem("token", res.data.token);
      if (res.data.user) localStorage.setItem("user", JSON.stringify(res.data.user));
      navigate("/post");
    } catch (err) {
      setMsg("Invalid credentials");
    }
  };

  return (
  <div >
    <Navbar></Navbar>
      <div className="flex justify-center items-center min-h-screen bg-gray-100">
     
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white shadow-lg p-8 rounded-xl w-96"
      >
        <h2 className="text-2xl font-bold text-center text-blue-600 mb-6">
          Login
        </h2>

        {/* Username Field */}
        <input
          {...register("username")}
          placeholder="Username"
          className="w-full border p-2 rounded mb-4 focus:ring-2 focus:ring-blue-400 outline-none"
          required
        />

        {/* Password Field with Show/Hide Toggle */}
        <div className="relative mb-4">
          <input
            {...register("password")}
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            className="w-full border p-2 rounded pr-10 focus:ring-2 focus:ring-blue-400 outline-none"
            required
          />
          <span
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-3 cursor-pointer text-gray-500 hover:text-blue-500"
          >
            {showPassword ? <FaEyeSlash /> : <FaEye />}
          </span>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition-all duration-200"
        >
          Login
        </button>

        {msg && <p className="text-center text-sm mt-3 text-red-500">{msg}</p>}
      </form>
    </div>
  </div>
  );
};

export default Login;
