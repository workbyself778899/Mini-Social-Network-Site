import { useEffect, useState } from 'react';
import api from '../utils/api';
import { useParams } from 'react-router-dom';
import PostCard from '../components/PostCard';
import Navbar from '../components/Navbar';

const UserPage = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const raw = localStorage.getItem('user');
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  useEffect(()=>{
    const fetchUser = async ()=>{
      try{
        const res = await api.get(`/users/${id}`);
        setUser(res.data);
      }catch(err){console.error(err)}
    }
    const fetchPosts = async ()=>{
      try{
        const res = await api.get(`/posts/user/${id}`);
        setPosts(res.data || []);
      }catch(err){console.error(err)}
    }
    fetchUser();fetchPosts();
  },[id])

  const toggleFriend = async () => {
    try{
      setLoading(true);
      const res = await api.post(`/users/${id}/friend`);
      const data = res.data;
      // update currentUser state and localStorage
      try{
        const local = currentUser || (localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null);
        if(local){
          local.friends = data.friends || local.friends || [];
          localStorage.setItem('user', JSON.stringify(local));
          setCurrentUser(local);
        } else {
          // try to refresh from server
          const me = await api.get('/users/me');
          setCurrentUser(me.data);
          try{ localStorage.setItem('user', JSON.stringify(me.data)); } catch(e){}
        }
      }catch(e){console.error('Update local user failed', e)}
    }catch(err){console.error(err)}
    finally{setLoading(false)}
  }

  if(!user) return <p className='mt-20 text-center'>Loading...</p>

  return (
  <div>
<Navbar></Navbar>
      <div className='max-w-2xl mx-auto mt-20 p-4'>
     
      <div className='bg-white p-4 rounded shadow mb-4 flex items-center gap-4'>
        <img src={user.profilePicture||'https://via.placeholder.com/150'} className='w-24 h-24 rounded-full object-cover' />
        <div>
          <h2 className='text-xl font-semibold'>{user.username}</h2>
          <p>{user.bio}</p>
        
        </div>
      </div>

      <div>
        <h3 className='text-lg font-semibold mb-3 text-center'>Posts</h3>
        {posts.map(p=> <PostCard key={p._id} post={p} currentUser={JSON.parse(localStorage.getItem('user')||'null')} />)}
+      </div>
    </div>
  </div>
  )
}

export default UserPage;
