import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import UserCard from '../components/UserCard';

const Search = () => {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const [users, setUsers] = useState([]);
  const [me, setMe] = useState(null);
  const [loadingIds, setLoadingIds] = useState([]);
  const [actionErrors, setActionErrors] = useState({});

  useEffect(() => {
    const fetchUsers = async () => {
      if (!q) return setUsers([]);
      try {
        const res = await api.get(`/posts/username?q=${encodeURIComponent(q)}`);
        const list = res.data || [];
        // annotate with relationship once we have current user
        if (!me) {
          try {
            const rme = await api.get('/users/me');
            setMe(rme.data);
            try { localStorage.setItem('user', JSON.stringify(rme.data)); } catch (e) {}
          } catch (e) {
            // ignore
          }
        }
        setUsers(list);
      } catch (err) {
        console.error('Search failed', err);
      }
    };
    fetchUsers();
  }, [q]);

  const toggleFriend = async (id) => {
    // optimistic: update local me.friends
    if (!me) return;
    const prevMe = { ...me };
    const isFriend = (me.friends || []).some(fid => fid.toString() === id.toString());
    const newFriends = isFriend ? (me.friends || []).filter(fid => fid.toString() !== id.toString()) : [...(me.friends || []), id];
    setMe({ ...me, friends: newFriends });
    try {
      setLoadingIds(ids => [...ids, id]);
      await api.post(`/users/${id}/friend`);
      // refresh server state for safety
      const rme = await api.get('/users/me');
  setMe(rme.data);
  try { localStorage.setItem('user', JSON.stringify(rme.data)); } catch (e) {}
      const r2 = await api.get(`/posts/username?q=${encodeURIComponent(q)}`);
      setUsers(r2.data || []);
      setActionErrors(prev => { const c = { ...prev }; delete c[id]; return c; });
    } catch (err) {
      console.error('Toggle friend failed', err);
      setMe(prevMe);
      setActionErrors(prev => ({ ...prev, [id]: err.message || 'Action failed' }));
    } finally {
      setLoadingIds(ids => ids.filter(x => x !== id));
    }
  };

  const sendOrCancelRequest = async (id, action) => {
    if (!me) return;
    const prevMe = { ...me };
    try {
      setLoadingIds(ids => [...ids, id]);
      // optimistic updates to me
      if (action === 'send') {
        setMe({ ...me, sentRequests: [...(me.sentRequests || []), id] });
        await api.post(`/users/${id}/request`);
      } else if (action === 'cancel') {
        setMe({ ...me, sentRequests: (me.sentRequests || []).filter(x => x.toString() !== id.toString()) });
        await api.post(`/users/${id}/request/cancel`);
      } else if (action === 'accept') {
        setMe({ ...me, friends: [...(me.friends || []), id], incomingRequests: (me.incomingRequests || []).filter(x => x.toString() !== id.toString()) });
        await api.post(`/users/me/request/${id}/accept`);
      } else if (action === 'decline') {
        setMe({ ...me, incomingRequests: (me.incomingRequests || []).filter(x => x.toString() !== id.toString()) });
        await api.post(`/users/me/request/${id}/decline`);
      }
      // refresh server state
  const rme = await api.get('/users/me');
  setMe(rme.data);
  try { localStorage.setItem('user', JSON.stringify(rme.data)); } catch (e) {}
      const r2 = await api.get(`/posts/username?q=${encodeURIComponent(q)}`);
      setUsers(r2.data || []);
      setActionErrors(prev => { const c = { ...prev }; delete c[id]; return c; });
    } catch (err) {
      console.error('Request action failed', err);
      setMe(prevMe);
      setActionErrors(prev => ({ ...prev, [id]: err.message || 'Action failed' }));
    } finally {
      setLoadingIds(ids => ids.filter(x => x !== id));
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-20 p-4">
      <h2 className="text-xl font-semibold mb-4">Search results for "{q}"</h2>
      {users.length === 0 && <p>No users found.</p>}
      {users.map(u => {
        // derive relationship if possible
        let rel = 'none';
        try {
          const current = me || (localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null);
          if (current) {
            const friends = current.friends || [];
            const sent = current.sentRequests || [];
            const incoming = current.incomingRequests || [];
            if (friends.some(id => id.toString() === u._id.toString())) rel = 'friends';
            else if (sent.some(id => id.toString() === u._id.toString())) rel = 'sent';
            else if (incoming.some(id => id.toString() === u._id.toString())) rel = 'received';
          }
        } catch (e) {}
        const loading = loadingIds.includes(u._id);
        return <UserCard key={u._id} user={u} onToggleFriend={toggleFriend} onSendRequest={sendOrCancelRequest} relationship={u._relationship || rel} loading={loading} />
      })}
    </div>
  );
};

export default Search;
