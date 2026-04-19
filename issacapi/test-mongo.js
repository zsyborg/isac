const mongoose = require("mongoose");

async function testConnection() {
  try {
    const uri = "mongodb+srv://indigoinsaan:5Rk18KOjxFYydSTe@clicker.jnlxn1y.mongodb.net/clinic-app?appName=Clicker";
    console.log("Connecting to:", uri.replace(/:[^:@]+@/, ":***@")); // Hide password in logs
    
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });
    
    console.log("Connected successfully!");
    await mongoose.disconnect();
    console.log("Disconnected.");
  } catch (error) {
    console.error("Connection failed:", error.message);
    process.exit(1);
  }
}

testConnection();