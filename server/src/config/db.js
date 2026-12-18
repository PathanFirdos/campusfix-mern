// Connect to MongoDB using Mongoose
const mongoose = require('mongoose');

function connectDB() {
  // Use the Mongo URI from environment variable
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('MONGO_URI is not defined in environment variables');
    process.exit(1);
  }

  // Connect to MongoDB
  mongoose.connect(uri)
    .then(() => {
      console.log('MongoDB connection successful');
    })
    .catch(err => {
      console.error('MongoDB connection error:', err);
      process.exit(1);
    });
}

module.exports = connectDB;