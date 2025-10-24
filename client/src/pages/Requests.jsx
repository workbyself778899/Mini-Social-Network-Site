import { useEffect, useState } from 'react';
import api from '../utils/api';

const Requests = () => {
  const [requests, setRequests] = useState([]);

  const fetchRequests = async () => {
    try {
      const res = await api.get('/users/me/requests');
      setRequests(res.data || []);
    } catch (err) {
      console.error('Fetch requests failed', err);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const accept = async (senderId) => {
    try {
      await api.post(`/users/me/request/${senderId}/accept`);
      fetchRequests();
    } catch (err) {
      console.error('Accept failed', err);
    }
  };

  const decline = async (senderId) => {
    try {
      await api.post(`/users/me/request/${senderId}/decline`);
      fetchRequests();
    } catch (err) {
      console.error('Decline failed', err);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-20 p-4">
      <h2 className="text-xl font-semibold mb-4">Friend Requests</h2>
      {requests.length === 0 && <p>No requests</p>}
      {requests.map(r => (
        <div key={r._id} className="flex items-center gap-4 bg-white p-3 rounded shadow mb-2">
          <img src={r.profilePicture || 'https://via.placeholder.com/80'} alt={r.username} className="w-12 h-12 rounded-full object-cover" />
          <div className="flex-1">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="font-semibold">{r.username}</h4>
                <p className="text-sm text-gray-500">{r.bio || ''}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => accept(r._id)} className="bg-blue-600 text-white px-3 py-1 rounded">Accept</button>
                <button onClick={() => decline(r._id)} className="bg-gray-200 px-3 py-1 rounded">Decline</button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Requests;
