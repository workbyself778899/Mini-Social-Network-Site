import React from 'react';
import { Link } from 'react-router-dom';

const UserCard = ({ user, onToggleFriend, onSendRequest, relationship, loading }) => {
  return (
    <Link to={`/user/${user._id}`} className="text-sm text-blue-600"> 
    <div className="bg-white p-4 rounded shadow mb-3 flex items-center gap-4">
        <div className="flex flex-col text-center text-lg">
           <img src={user.profilePicture || 'https://via.placeholder.com/80'} alt={user.username} className="w-12 h-12 rounded-full object-cover" />
       <h4 className="font-semibold">{user.username}</h4>
        </div>
     
      <div className="flex-1">
        <div className="flex justify-between items-center">
          <div>
           
            <p className="text-sm text-gray-500">{user.bio || ''}</p>
          </div>
          <div className="flex flex-col gap-2">
           
          
          </div>
        </div>
      </div>
   
    </div>
         </Link>
  );
};

export default UserCard;
