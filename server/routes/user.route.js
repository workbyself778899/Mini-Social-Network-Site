const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User')
require('dotenv').config();
const auth = require('../middleware/auth')

const router = express.Router();

//  Register a new user
router.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user
    const newUser = new User({
      username,
      password: hashedPassword,
    });

    await newUser.save();
    res.status(201).json({ message: 'User registered successfully' });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

//  Login user
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Find user
    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Compare password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword)
      return res.status(400).json({ message: 'Invalid credentials' });

    // Create JWT token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        username: user.username,
        bio: user.bio,
        profilePicture: user.profilePicture,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/users/me - get current authenticated user (no password)
router.get('/me', auth, async (req, res) => {
  try {
    const me = await User.findById(req.user.id).select('-password').populate('friends', 'username profilePicture bio').populate('incomingRequests', 'username profilePicture').populate('sentRequests', 'username profilePicture');
    if (!me) return res.status(404).json({ message: 'User not found' });
    res.json(me);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user profile by passing the id // It can also use to search other user with details
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user profile if its real Auther
router.put("/update", auth, async (req, res) => {
  try {
    const { username, bio, profilePicture } = req.body;
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { username, bio, profilePicture },
      { new: true }
    ).select("-password");
    res.json({message:"User details updated",user: updatedUser});
  } catch (err) {
    res.status(500).json({ message: "Server error in Updater user profile if its real Author" });
  }
});


// POST /api/users/:id/friend - toggle friend (add/remove)
router.post('/:id/friend', auth, async (req, res) => {
  try {
    const me = await User.findById(req.user.id);
    const other = await User.findById(req.params.id);
    if (!other) return res.status(404).json({ message: 'User not found' });

    const alreadyFriend = me.friends.includes(other._id);
    if (alreadyFriend) {
      me.friends = me.friends.filter(id => id.toString() !== other._id.toString());
      await me.save();
      return res.json({ message: 'Friend removed', friends: me.friends });
    } else {
      me.friends.push(other._id);
      await me.save();
      return res.json({ message: 'Friend added', friends: me.friends });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/users/:id/request - send a friend request to user :id
router.post('/:id/request', auth, async (req, res) => {
  try {
    const sender = await User.findById(req.user.id);
    const receiver = await User.findById(req.params.id);
    if (!receiver) return res.status(404).json({ message: 'User not found' });

    // already friends
    if (sender.friends.includes(receiver._id)) {
      return res.status(400).json({ message: 'Already friends' });
    }

    // already sent
    if (sender.sentRequests.includes(receiver._id)) {
      return res.status(400).json({ message: 'Request already sent' });
    }

    // add to sender.sentRequests and receiver.incomingRequests
    sender.sentRequests.push(receiver._id);
    receiver.incomingRequests.push(sender._id);
    await sender.save();
    await receiver.save();

    res.json({ message: 'Friend request sent' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/users/:id/request/cancel - cancel a previously sent friend request to :id
router.post('/:id/request/cancel', auth, async (req, res) => {
  try {
    const sender = await User.findById(req.user.id);
    const receiver = await User.findById(req.params.id);
    if (!receiver) return res.status(404).json({ message: 'User not found' });

    // remove receiver from sender.sentRequests
    sender.sentRequests = sender.sentRequests.filter(id => id.toString() !== receiver._id.toString());
    // remove sender from receiver.incomingRequests
    receiver.incomingRequests = receiver.incomingRequests.filter(id => id.toString() !== sender._id.toString());

    await sender.save();
    await receiver.save();

    res.json({ message: 'Friend request cancelled' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/users/me/requests - list incoming friend requests
router.get('/me/requests', auth, async (req, res) => {
  try {
    const me = await User.findById(req.user.id).populate('incomingRequests', 'username profilePicture bio');
    res.json(me.incomingRequests || []);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/users/:id/request/:senderId/accept - accept a friend request from senderId
router.post('/:id/request/:senderId/accept', auth, async (req, res) => {
  try {
    // :id is the current user (must match req.user.id) but keep generalizable
    const me = await User.findById(req.user.id);
    const sender = await User.findById(req.params.senderId);
    if (!sender) return res.status(404).json({ message: 'Sender not found' });

    // ensure request exists
    if (!me.incomingRequests.includes(sender._id)) {
      return res.status(400).json({ message: 'No such friend request' });
    }

    // add each other as friends (avoid duplicates)
    if (!me.friends.some(id => id.toString() === sender._id.toString())) {
      me.friends.push(sender._id);
    }
    if (!sender.friends.some(id => id.toString() === me._id.toString())) {
      sender.friends.push(me._id);
    }

    // remove request entries
    me.incomingRequests = me.incomingRequests.filter(id => id.toString() !== sender._id.toString());
    sender.sentRequests = sender.sentRequests.filter(id => id.toString() !== me._id.toString());

    await me.save();
    await sender.save();

    res.json({ message: 'Friend request accepted', friends: me.friends });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/users/:id/request/:senderId/decline - decline a friend request from senderId
router.post('/:id/request/:senderId/decline', auth, async (req, res) => {
  try {
    const me = await User.findById(req.user.id);
    const sender = await User.findById(req.params.senderId);
    if (!sender) return res.status(404).json({ message: 'Sender not found' });

    if (!me.incomingRequests.includes(sender._id)) {
      return res.status(400).json({ message: 'No such friend request' });
    }

    me.incomingRequests = me.incomingRequests.filter(id => id.toString() !== sender._id.toString());
    sender.sentRequests = sender.sentRequests.filter(id => id.toString() !== me._id.toString());

    await me.save();
    await sender.save();

    res.json({ message: 'Friend request declined' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});


module.exports = router;
