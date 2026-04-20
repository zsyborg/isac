const mongoose = require("mongoose");

async function testConnection(uri, description) {
  // Create a fresh mongoose instance for each test
  const testMongoose = require("mongoose");
  
  try {
    console.log(`Testing ${description}:`);
    console.log(`URI: ${uri.replace(/:[^:@]+@/, ":***@")}`); // Hide password
    
    await testMongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });
    
    console.log("✓ Connected successfully!");
    await testMongoose.disconnect();
    console.log("✓ Disconnected.\n");
    return true;
  } catch (error) {
    console.log("✗ Connection failed:", error.message);
    console.log();
    // Ensure we disconnect even on failure
    try { await testMongoose.disconnect(); } catch(e) {}
    return false;
  }
}

// Test 1: Original SRV URI
testConnection(
  "mongodb+srv://indigoinsaan:5Rk18KOjxFYydSTe@clicker.jnlxn1y.mongodb.net/clinic-app?appName=Clicker",
  "Original SRV URI"
);

// Test 2: Direct URI to first host on port 27017
testConnection(
  "mongodb://indigoinsaan:5Rk18KOjxFYydSTe@ac-bcrdos1-shard-00-00.jnlxn1y.mongodb.net:27017/clinic-app?appName=Clicker",
  "Direct URI to first host (port 27017)"
);

// Test 3: Direct URI to all three hosts on port 27017
testConnection(
  "mongodb://indigoinsaan:5Rk18KOjxFYydSTe@ac-bcrdos1-shard-00-00.jnlxn1y.mongodb.net:27017,ac-bcrdos1-shard-00-01.jnlxn1y.mongodb.net:27017,ac-bcrdos1-shard-00-02.jnlxn1y.mongodb.net:27017/clinic-app?appName=Clicker",
  "Direct URI to all three hosts (port 27017)"
);

// Test 4: Direct URI with SSL options (common for Atlas)
testConnection(
  "mongodb://indigoinsaan:5Rk18KOjxFYydSTe@ac-bcrdos1-shard-00-00.jnlxn1y.mongodb.net:27017/clinic-app?appName=Clicker&ssl=true&retryWrites=true&w=majority",
  "Direct URI with SSL options"
);