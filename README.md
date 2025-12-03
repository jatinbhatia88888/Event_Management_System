## Event Management – MERN (Admin & User)

This project is a simple event management platform with **two roles**:

- **User**: view all events after email verification.
- **Admin**: everything a user can do + create events with images.

Backend: **Node/Express + MongoDB Atlas + JWT + Nodemailer (OTP) + Cloudinary**  
Frontend: **React (Vite) + Axios + React Router**.

### 1. Prerequisites

- Node.js (18+)
- A **MongoDB Atlas** cluster
- A **Cloudinary** account
- An SMTP email (for example: Gmail app password, or any SMTP provider)

### 2. Backend setup (`server`)

1. Open a terminal in the root folder (`event management`) and run:

   ```bash
   cd "server"
   npm install
   ```

2. Create a `.env` file in `server` (you can copy from `ENV_SAMPLE.txt`) and fill:

   ```bash
   MONGO_URI=your_mongo_atlas_uri
   JWT_SECRET=supersecretjwt
   PORT=5000

   CLIENT_ORIGIN=http://localhost:5173

   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret

   SMTP_HOST=smtp.yourprovider.com      # e.g. smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=you@example.com            # full email
   SMTP_PASS=your_app_password
   ```

3. Start the backend:

   ```bash
   npm run dev
   ```

   API will run at `http://localhost:5000`.

### 3. Frontend setup (`client`)

1. In another terminal, run:

   ```bash
   cd "client"
   npm install
   npm run dev
   ```

2. Open the URL shown by Vite (usually `http://localhost:5173`).

### 4. Main flows

- **Register**
  - Go to **Register**, enter name/email/password and choose `user` or `admin`.
  - Backend stores user with `isVerified = false`.
  - An **OTP email** is sent using Nodemailer.

- **Verify OTP**
  - Go to **Verify Email** page.
  - Enter the same email and the OTP from email.
  - On success, `isVerified` becomes `true`.

- **Login**
  - Use the email & password on **Login** page.
  - On success, backend returns a **JWT** + user data; frontend stores in `localStorage`.

- **Events (User)**
  - Landing page lists all events from `/api/events`.

- **Admin**
  - Login as a user whose `role` was `admin`.
  - Navigate to **Admin**.
  - Fill event form (title, description, datetime, location, image).
  - Image is uploaded via **Cloudinary** using `multer-storage-cloudinary`.

### 5. Key API endpoints

- `POST /api/auth/register` – create user + send OTP email.
- `POST /api/auth/verify-otp` – verify email with OTP.
- `POST /api/auth/login` – login, returns `{ token, user }`.
- `GET /api/events` – list all events (public).
- `POST /api/events` – **admin only**, create event with image (needs `Bearer` token).
- `DELETE /api/events/:id` – **admin only**, delete event.

You can extend this by adding pagination, booking, dashboards, etc.


