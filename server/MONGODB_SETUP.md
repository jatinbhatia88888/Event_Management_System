# MongoDB Atlas Setup Guide

## Quick Setup Steps

### 1. Create MongoDB Atlas Account
- Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
- Sign up for a free account (M0 Free Tier)

### 2. Create a Cluster
1. Click "Create" or "Build a Database"
2. Choose **FREE** (M0) tier
3. Select a cloud provider and region (closest to you)
4. Click "Create Cluster"
5. Wait 3-5 minutes for cluster to be created

### 3. Create Database User
1. Go to "Database Access" in left sidebar
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Enter username and generate a strong password
5. **SAVE THE PASSWORD** - you'll need it!
6. Set user privileges to "Atlas admin" (for development)
7. Click "Add User"

### 4. Whitelist Your IP Address
1. Go to "Network Access" in left sidebar
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (0.0.0.0/0) for testing
   - **Note:** For production, use specific IPs only
4. Click "Confirm"

### 5. Get Connection String
1. Go to "Database" in left sidebar
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Select "Node.js" and version "5.5 or later"
5. Copy the connection string

### 6. Format Your Connection String

The connection string will look like:
```
mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

**You need to:**
1. Replace `<username>` with your database username
2. Replace `<password>` with your database password
3. Add database name at the end (before `?`)

**Final format:**
```
mongodb+srv://myuser:mypassword@cluster0.xxxxx.mongodb.net/eventmanagement?retryWrites=true&w=majority
```

### 7. Handle Special Characters in Password

If your password contains special characters, URL encode them:
- `@` → `%40`
- `:` → `%3A`
- `/` → `%2F`
- `#` → `%23`
- `?` → `%3F`
- `&` → `%26`
- `=` → `%3D`

**Example:**
- Password: `p@ssw:rd#123`
- Encoded: `p%40ssw%3Ard%23123`
- Full URI: `mongodb+srv://user:p%40ssw%3Ard%23123@cluster0.xxxxx.mongodb.net/eventmanagement`

### 8. Add to .env File

In your `server/.env` file:
```env
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/eventmanagement?retryWrites=true&w=majority
```

## Common Issues & Solutions

### Error: "querySrv ENOTFOUND"
- **Cause:** Cluster name is incorrect or cluster doesn't exist
- **Solution:** 
  - Double-check cluster name in MongoDB Atlas
  - Make sure you copied the entire connection string
  - Verify cluster is running (not paused)

### Error: "Authentication failed"
- **Cause:** Wrong username/password
- **Solution:**
  - Verify username and password in Database Access
  - Make sure password is URL-encoded if it has special characters
  - Check if user has proper permissions

### Error: "Connection timeout"
- **Cause:** IP not whitelisted or network issues
- **Solution:**
  - Add your IP to Network Access (or use 0.0.0.0/0 for testing)
  - Check internet connection
  - Verify firewall isn't blocking MongoDB

### Error: "Invalid connection string"
- **Cause:** Malformed URI
- **Solution:**
  - Make sure URI starts with `mongodb+srv://` or `mongodb://`
  - Check for typos
  - Verify no extra spaces or line breaks

## Testing Your Connection

After setting up, restart your server:
```bash
npm run dev
```

You should see:
```
✅ MongoDB Atlas connected successfully
   Database: eventmanagement
🚀 Server running on port 5000
```

## Need Help?

- MongoDB Atlas Documentation: https://docs.atlas.mongodb.com/
- Connection String Guide: https://docs.atlas.mongodb.com/connect-to-cluster/
- Support: https://www.mongodb.com/support

