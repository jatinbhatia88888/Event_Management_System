# Environment Setup Guide

## Required Environment Variables

Create a `.env` file in the `server` directory with the following variables:

### 1. MongoDB Atlas (REQUIRED)
```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname
```
**📖 Detailed Guide:** See `MONGODB_SETUP.md` for step-by-step instructions

**Quick Steps:**
- Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Create a free cluster (M0 tier)
- Create database user (save the password!)
- Whitelist your IP (use 0.0.0.0/0 for testing)
- Get connection string from "Connect" → "Connect your application"
- Replace `<username>`, `<password>`, and add `<dbname>` before `?`
- **Important:** URL encode special characters in password (@ → %40, : → %3A, etc.)

### 2. JWT Secret (REQUIRED)
```env
JWT_SECRET=your_super_secret_jwt_key_here
```
**Note:** Use a long, random string for security (e.g., generate with `openssl rand -base64 32`)

### 3. Cloudinary (Required for image uploads)
```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```
**How to get:**
- Go to [Cloudinary](https://cloudinary.com/)
- Sign up for a free account
- Go to Dashboard
- Copy your Cloud Name, API Key, and API Secret

### 4. Email Configuration (Required for OTP)
```env
EMAIL_USER=yourgmail@gmail.com
EMAIL_PASS=your_gmail_app_password
```
**How to get Gmail App Password:**
1. Go to your Google Account settings
2. Enable 2-Step Verification
3. Go to "App passwords"
4. Generate a new app password for "Mail"
5. Copy the 16-character password (remove spaces if present)
6. Use your Gmail address for EMAIL_USER

**Note:** Remove spaces from EMAIL_PASS if present (e.g., `clmi artr tsix pejs` → `clmiartrtsixpejs`)

### 5. Optional Variables
```env
PORT=5001
CLIENT_ORIGIN=http://localhost:5173
```
**Note:** Default port is 5001. Change it if you need a different port.

## Quick Start

1. Copy `ENV_SAMPLE.txt` to `.env`:
   ```bash
   cp ENV_SAMPLE.txt .env
   ```

2. Edit `.env` and fill in all the values above

3. Start the server:
   ```bash
   npm run dev
   ```

## Troubleshooting

### "MONGO_URI is not set" or "querySrv ENOTFOUND"
- Make sure `.env` file exists in the `server` directory
- Check that `MONGO_URI` is set and doesn't contain `your_mongo_atlas_uri` or placeholders
- Verify your MongoDB Atlas cluster is running (not paused)
- Check cluster name matches your connection string
- Make sure your IP is whitelisted in MongoDB Atlas Network Access
- **See `MONGODB_SETUP.md` for detailed troubleshooting**

### "Cloudinary env vars not fully set"
- This is a warning, not an error
- Image uploads will fail until Cloudinary is configured
- Set all three Cloudinary variables in `.env`

### Email sending fails
- Make sure `EMAIL_USER` is your Gmail address
- Make sure `EMAIL_PASS` is a Gmail App Password (not your regular password)
- Remove spaces from `EMAIL_PASS` if present
- Check that 2-Step Verification is enabled on your Google Account

