import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./components/Login";
import Register from "./components/Register";
import EditProfile from "./components/EditProfile";
import CreatePost from "./components/CreatePost";
import Search from "./pages/Search";
import UserPage from "./pages/UserPage";
import Requests from "./pages/Requests";
import Enter from "./pages/Enter";
import Post from "./pages/Post";
import Profile from "./components/Profile"



function App() {
  return (
    <Router>    
      <Routes>
        <Route path="/" element={<Enter/>} />
        <Route path="/post" element={<Post/>}></Route>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/create-post" element={<CreatePost />} />
      
  <Route path="/search" element={<Search />} />
  <Route path="/user/:id" element={<UserPage />} />

        <Route path="/profile" element={<Profile />} />
        <Route path="/edit-profile" element={<EditProfile />} />
      </Routes>
    </Router>
  );
}

export default App;
