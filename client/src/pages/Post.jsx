import axios from "axios";
import { useEffect, useState } from "react";
import PostCard from "../components/PostCard";
import Navbar from "../components/Navbar";


const Post = () => {
  const [posts, setPosts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  const fetchPosts = async () => {
    const res = await axios.get("https://mini-social-network-site-backend.vercel.app/api/posts");
    setPosts(res.data);
    

   };





  useEffect(() => {

    fetchPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
   <div>
    <Navbar className="mb-4"></Navbar>
     <div className="max-w-2xl mx-auto py-5 my-10">
      {posts ?  posts.map((p) => (
        <PostCard key={p._id} post={p} currentUser={currentUser} fetchPosts={fetchPosts}  />
      ))
      :
      <div>No post</div>
      }
    
    </div>
    

   </div>
  );
};

export default Post;
