const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    unique:true,
    required: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  profilePicture: {
    type: String,
    default: ''
  },
  bio: {
    type: String,
    default: ''
  }
  ,
  friends: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', unique:true }],
  // incoming friend requests (users who sent a request to this user)
  incomingRequests: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  // outgoing friend requests (users this user has sent requests to)
  sentRequests: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
