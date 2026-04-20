const mongoose = require("mongoose");

async function testUri(uri, description) {
  console.log(`Testing ${description}:`);
  console.log(`URI: ${uri.replace(/:[^:@]+@/, ":***@")}`); // Hide password
  
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });
    
    console.log("✓ Connected successfully!");
    await mongoose.disconnect();
    console.log("✓ Disconnected.\n");
    return true;
  } catch (error) {
    console.log("✗ Connection failed:", error.message);
    console.log();
    // Try to disconnect even if connection failed
    try { await mongoose.disconnect(); } catch(e) {}
    return false;
  }
}

// Test different connection strings
async function runTests() {
  // Test 1: Original SRV URI from .env
  await testUri(
    "mongodb+srv://indigoinsaan:5Rk18KOjxFYydSTe@clicker.jnlxn1y.mongodb.net/clinic-app?appName=Clicker",
    "Original SRV URI from .env"
  );
  
  // Test 2: Standard MongoDB URI format
  await testUri(
    "mongodb://indigoinsaan:5Rk18KOjxFYydSTe@ac-bcrdos1-shard-00-00.jnlxn1y.mongodb.net:27017,ac-bcrdos1-shard-00-01.jnlxn1y.mongodb.net:27017,ac-bcrdos1-shard-00-02.jnlxn1y.mongodb.net:27017/clinic-app?appName=Clicker&replicaSet=atlas-12345-shard-0&ssl=true&authSource=admin",
    "Standard MongoDB URI with all hosts"
  );
  
  // Test 3: Simple direct connection to first host
  await testUri(
    "mongodb://indigoinsaan:5Rk18KOjxFYydSTe@ac-bcrdos1-shard-00-00.jnlxn1y.mongodb.net:27017/clinic-app?appName=Clicker",
    "Direct to first host"
  );
}

runTests().catch(console.error);