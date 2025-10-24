require('dotenv').config();
const express = require('express');
const cors = require('cors');
const userRoutes = require('./routes/user.route')
const postRoutes = require('./routes/post.route')
// Connect to Database
require('./db/connectDB');


const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes 
app.use('/api/users',userRoutes)
app.use('/api/posts', postRoutes);



// Sample route
app.get('/', (req, res) => {
  res.send('Server is running and connected to MongoDB!');
});

// Start server
const PORT = process.env.PORT;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
