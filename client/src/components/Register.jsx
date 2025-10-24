import { useForm } from "react-hook-form";
import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import Navbar from "./Navbar";


const Register = () => {
  const { register, handleSubmit, reset } = useForm();
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();
const [showPassword, setShowPassword] = useState(false);
  const onSubmit = async (data) => {
    try {
      const res = await axios.post("https://mini-social-network-site-backend.vercel.app/api/users/register", data);
      setMsg("Registered successfully!");
      reset();
      setTimeout(() => navigate("/login"), 1000);
    } catch (err) {
      setMsg(err.response?.data?.message || "Error occurred");
    }
  };

  return (
   <div>
    <Navbar></Navbar>
     <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white shadow-lg p-8 rounded-xl w-96">
        <h2 className="text-2xl font-bold text-center text-blue-600 mb-6">Register</h2>

        <input {...register("username")} placeholder="Username" className="w-full border p-2 rounded mb-4" required />
       <div className="relative flex ">
         <input {...register("password")} type={showPassword?"text":"password"} placeholder="Password" className="w-full border p-2 rounded mb-4" required />
         <span className="absolute top-3 right-2   " onClick={()=>setShowPassword(!showPassword)}>
     {showPassword? <FaEyeSlash/>:<FaEye/>}
         </span>
   
       </div>

        <button className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">Sign Up</button>

        {msg && <p className="text-center text-sm mt-3">{msg}</p>}
      </form>
    </div>
   </div>
  );
};

export default Register;
