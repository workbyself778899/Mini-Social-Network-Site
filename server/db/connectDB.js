const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // connect to MongoDB using the MONGO_URL from .env
    const conn = await mongoose.connect(process.env.MONGO_URL,{dbName:"socialDB"},
     {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`MongoDB Connected: ${conn.connection.name}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1); // Exit process if connection fails
  }
};
connectDB();
module.exports = connectDB;
