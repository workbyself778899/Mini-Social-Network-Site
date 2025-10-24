const express = require('express');
const Post = require('../models/Post');
const auth = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();


//  Create a new post (text or image or both)
router.post('/', auth, async (req, res) => {
  try {
    const { content, image } = req.body;

    if (!content && !image) {
      return res.status(400).json({ message: 'Post must contain text or image.' });
    }

    const newPost = new Post({
      content,
      image,
      author: req.user.id
    });

    await newPost.save();
    res.status(201).json({ message: 'Post created successfully', post: newPost });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


//  Get all posts
router.get('/', async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('author','username profilePicture createdAt')
      .populate('comments.author', 'username profilePicture')
      .sort({ createdAt: -1 });
   
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Search post by name
router.get('/postname', async(req,res)=>{
  try {
    const {q} = req.query;
    console.log(q)   
       const post = await Post.find({
      $or: [
        { content: { $regex: q, $options: "i" } }
      ]
    });
    res.send(post);
  } catch (error) {
    res.status(500).json({message:error.message})
  }
})

// Search user by name
router.get('/username', async(req,res)=>{
  try {
    const {q} = req.query;

    if(!q) return res.status(400).json({ message: "Please enter something to search" });

    const user = await User.find({
      $or:[
        {username :{$regex:q, $options:"i"}},
      ]
    }).select("-password");
     res.send(user);
  } catch (error) {
    res.status(500).json({message:error.message})
  }
})

// See the post of current user
router.get('/friends', auth, async (req, res) => {
  try {
   
    const me = await User.findById(req.user.id);    // current user id
    if (!me) return res.status(404).json({ message: 'User not found' });

    const posts = await Post.find({ author: { $in: me.friends } })
      .populate('author', 'username profilePicture')
      .populate('comments.author', 'username profilePicture')
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get a single post by ID
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
    .populate('author', 'username')
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

//Editing posts (post owner only).
router.put('/edit/:id', auth, async (req, res) => {
  try {
    const { content, image } = req.body;
    const { id } = req.params;

    if (!id) return res.status(400).json({ message: "Post ID missing" });
    console.log(req.user.id) // It's loged in user id
    const findU = await Post.findById(id)
    const realUser = findU.author._id;  // This is user who is the owner of post 
    if(realUser==req.user.id){
          const updatedPost = await Post.findByIdAndUpdate(
             id,
              { content, image },
              { new: true }
     );
      if (!updatedPost) return res.status(404).json({ message: "Post not found" });
      res.json({ message: "Post updated successfully", post: updatedPost });
      }
    else{
      res.send({message:"You are a Hacker, Access Denied"})
    }

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
});

// Delete post if it's real Owner. 
router.delete('/delete/:id',auth, async(req,res)=>{
 try {
   const {id} =req.params; // Post id
   
  // checking wheather the user in owner or not
  const user = await Post.findById(id); // Here user means we, are finding user in Post.
  console.log(user)
  const realUser = user.author._id;
  if(realUser == req.user.id){
    await Post.findByIdAndDelete(id);
    res.status(200).json({message:"Post is Deleted Successfully", post:user})
  }
  else{
    res.send({message:"Your are Hacker, Access Denied"})
  }
 } catch (error) {
  res.send(error.message)
 }

});



// Get posts by a specific user
router.get('/user/:id', async (req, res) => {
  try {
    const posts = await Post.find({ author: req.params.id })
      .populate('author', 'username profilePicture')
      .populate('comments.author', 'username profilePicture')
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});








//  Like or Unlike a post
router.put('/:id/like', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const userId = req.user.id;

    // compare as strings to avoid mismatches between ObjectId and string
    const alreadyLiked = post.likes.some(id => id.toString() === userId.toString());

    if (alreadyLiked) {
      // Unlike
      post.likes = post.likes.filter(id => id.toString() !== userId.toString());
      await post.save();
      return res.json({ message: 'Post unliked', likesCount: post.likes.length, liked: false });
    } else {
      // Like
      post.likes.push(userId);
      await post.save();
      return res.json({ message: 'Post liked', likesCount: post.likes.length, liked: true });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// Add a comment
router.post('/:id/comment', auth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'Comment text is required' });

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const comment = {
      text,
      author: req.user.id
    };

    post.comments.push(comment);
    await post.save();

    // return the newly added comment populated
    const updatedPost = await Post.findById(req.params.id)
      .populate('comments.author', 'username profilePicture')
      .populate('author', 'username profilePicture');

    const newComment = updatedPost.comments[updatedPost.comments.length - 1];
    res.status(201).json({ message: 'Comment added', comment: newComment, postId: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// Get comments for a post
router.get('/:id/comments', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('comments.author', 'username profilePicture');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json({ comments: post.comments });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// Edit a comment (author only)
router.put('/:postId/comment/:commentId', auth, async (req, res) => {
  try {
    const { text } = req.body;
    const { postId, commentId } = req.params;
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const comment = post.comments.id(commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    if (comment.author.toString() !== req.user.id) return res.status(403).json({ message: 'Not authorized' });

    comment.text = text || comment.text;
    await post.save();
    const updatedComment = await Post.findById(postId).populate('comments.author', 'username profilePicture');
    res.json({ message: 'Comment updated', comment: updatedComment.comments.id(commentId) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// Delete a comment (author or post owner)
router.delete('/:postId/comment/:commentId', auth, async (req, res) => {
  try {
    const { postId, commentId } = req.params;
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const comment = post.comments.id(commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    // allow deletion by comment author or post author
    if (comment.author.toString() !== req.user.id && post.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    comment.remove();
    await post.save();
    res.json({ message: 'Comment deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// Like/unlike a comment
router.post('/:postId/comment/:commentId/like', auth, async (req, res) => {
  try {
    const { postId, commentId } = req.params;
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const comment = post.comments.id(commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    const userId = req.user.id;
    const alreadyLiked = comment.likes.includes(userId);
    if (alreadyLiked) {
      comment.likes = comment.likes.filter(id => id.toString() !== userId);
      await post.save();
      return res.json({ message: 'Comment unliked', likesCount: comment.likes.length, liked: false });
    } else {
      comment.likes.push(userId);
      await post.save();
      return res.json({ message: 'Comment liked', likesCount: comment.likes.length, liked: true });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// Delete a post (only author can delete)
router.delete('/:id', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    if (post.author.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not authorized' });

    await post.deleteOne();
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
