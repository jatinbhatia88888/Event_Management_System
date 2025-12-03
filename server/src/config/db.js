import mongoose from "mongoose";

export const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  
  // Check if URI is set
  if (!uri || uri === "your_mongo_atlas_uri") {
    console.error("\n❌ ERROR: MONGO_URI is not set in environment");
    console.error("Please set MONGO_URI in your .env file");
    console.error("\n📝 How to get your MongoDB Atlas URI:");
    console.error("1. Go to https://www.mongodb.com/cloud/atlas");
    console.error("2. Create a free cluster");
    console.error("3. Click 'Connect' → 'Connect your application'");
    console.error("4. Copy the connection string");
    console.error("5. Replace <password> with your database password");
    console.error("6. Replace <dbname> with your database name");
    console.error("\nExample: MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname\n");
    process.exit(1);
  }

  // Validate URI format
  if (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://")) {
    console.error("\n❌ ERROR: Invalid MONGO_URI format");
    console.error("MongoDB URI must start with 'mongodb://' or 'mongodb+srv://'");
    console.error("Current value:", uri.substring(0, 50) + "...");
    console.error("\nPlease check your MONGO_URI in .env file\n");
    process.exit(1);
  }

  // Check for common issues
  if (uri.includes("<password>") || uri.includes("<dbname>")) {
    console.error("\n❌ ERROR: MONGO_URI contains placeholder values");
    console.error("Please replace <password> and <dbname> with actual values");
    console.error("If your password contains special characters, URL encode them:");
    console.error("  @ → %40");
    console.error("  : → %3A");
    console.error("  / → %2F");
    console.error("  # → %23");
    console.error("  ? → %3F");
    console.error("\nExample: If password is 'p@ssw:rd', use 'p%40ssw%3Ard'\n");
    process.exit(1);
  }

  try {
    console.log("🔄 Connecting to MongoDB Atlas...");
    
    // Connection options for better error handling
    const options = {
      serverSelectionTimeoutMS: 10000, // 10 seconds timeout
      socketTimeoutMS: 45000,
      connectTimeoutMS: 10000,
    };

    await mongoose.connect(uri, options);
    console.log("✅ MongoDB Atlas connected successfully");
    console.log(`   Database: ${mongoose.connection.db.databaseName}`);
  } catch (err) {
    console.error("\n❌ MongoDB connection error:", err.message);
    
    // Provide specific error guidance
    if (err.message.includes("ENOTFOUND") || err.message.includes("querySrv")) {
      console.error("\n🔍 This error usually means:");
      console.error("  1. The cluster name in your URI is incorrect");
      console.error("  2. The cluster doesn't exist or was deleted");
      console.error("  3. Network/DNS issues");
      console.error("\n💡 Solutions:");
      console.error("  - Double-check your cluster name in MongoDB Atlas");
      console.error("  - Make sure you're using the correct connection string");
      console.error("  - Verify your internet connection");
      console.error("  - Check if your IP is whitelisted in MongoDB Atlas");
    } else if (err.message.includes("authentication")) {
      console.error("\n🔍 Authentication failed:");
      console.error("  - Check your username and password");
      console.error("  - Make sure password is URL-encoded if it has special characters");
      console.error("  - Verify database user exists in MongoDB Atlas");
    } else if (err.message.includes("timeout")) {
      console.error("\n🔍 Connection timeout:");
      console.error("  - Check your internet connection");
      console.error("  - Verify your IP is whitelisted in MongoDB Atlas Network Access");
      console.error("  - Try adding 0.0.0.0/0 to allow all IPs (for testing only)");
    }
    
    console.error("\n📝 Current MONGO_URI format (first 80 chars):");
    console.error("  " + uri.substring(0, 80) + (uri.length > 80 ? "..." : ""));
    console.error("\nPlease check your MONGO_URI in .env file\n");
    process.exit(1);
  }
};


