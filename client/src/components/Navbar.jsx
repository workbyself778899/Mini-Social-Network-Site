import { Link, useNavigate } from "react-router-dom";
import { FaUserCircle } from "react-icons/fa";
import { useEffect, useState } from "react";
import { BiSolidNetworkChart } from "react-icons/bi";   
import { FaHome } from "react-icons/fa";
import { FaUserFriends } from "react-icons/fa";
import axios from "axios";
import { MdOutlineAddCircleOutline } from "react-icons/md";
const Navbar = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const [user, setUser] = useState(null);
  const [requestsCount, setRequestsCount] = useState(0);
  const [q, setQ] = useState('');
 
 

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  useEffect(() => {
    const fetchMe = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        
        // fetch incoming requests count
        const r = await axios.get('https://mini-social-network-site-backend.vercel.app/api/users/me/requests', { headers: { Authorization: `Bearer ${token}` } });
        setRequestsCount((r.data && r.data.length) || 0);
      } catch (err) {
        console.error('Fetch me failed', err);
      }
    };
    fetchMe();
  }, []);

  return (
    <nav className="w-screen fixed top-0 px-6 py-2 flex justify-between items-center shadow-md bg-zinc-100 ">
      {
        !token? (<h1 className="text-2xl font-bold cursor-pointer flex gap-2 items-center  " onClick={() => navigate("/")}>
        ConnectME <BiSolidNetworkChart/>
      </h1>): (<div className="flex gap-2 justify-center items-center"><BiSolidNetworkChart/></div>)
      }
      <div className="flex items-center gap-4 justify-center">
        {token ? (
          <>
         <div className="flex justify-center">
            <div className="flex  justify-center  gap-10 items-center">
            <form onSubmit={(e)=>{e.preventDefault(); if(q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`)}} className="flex">
              <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search users" className="px-2 py-1 rounded border" />
            </form>
             <Link to="/create-post" className="hover:text-gray-200"> <MdOutlineAddCircleOutline size={25}/> </Link>
            <Link to="/post"><FaHome size={25}/></Link>
           
      
            <button onClick={handleLogout} className="bg-white text-blue-600 px-3 py-1 rounded hover:bg-gray-100">
              Logout
            </button>
            <Link to="/profile" className="flex items-center">
              {user?.profilePicture ? (
                <img src={user.profilePicture} alt="me" className="w-8 h-8 rounded-full object-cover" />
              ) : (
                <FaUserCircle size={28} />
              )}
            </Link>
           </div>
         </div>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
