# Port Conflict Resolution

## Error: EADDRINUSE - Port Already in Use

If you see this error:
```
Error: listen EADDRINUSE: address already in use :::5001
```

It means another process is already using port 5001.

## Solutions

### Option 1: Change the Port (Recommended)

1. Edit `server/.env` file:
   ```env
   PORT=5002
   ```
   (or any other available port like 5003, 3001, 8000, etc.)

2. Update `client/src/App.jsx`:
   ```javascript
   const API_BASE = "http://localhost:5002/api";
   ```

3. Restart both server and client

### Option 2: Find and Kill the Process Using Port 5001

**Windows:**
```powershell
# Find the process using port 5001
netstat -ano | findstr :5001

# Kill the process (replace PID with the number from above)
taskkill /PID <PID> /F
```

**Mac/Linux:**
```bash
# Find the process
lsof -ti:5001

# Kill the process
kill -9 $(lsof -ti:5001)
```

### Option 3: Use a Different Port Range

Common available ports:
- 3001, 3002, 3003
- 5001, 5002, 5003
- 8000, 8001, 8002
- 3000 (if not used by React)

## Quick Fix

The easiest solution is to change the port in your `.env` file:

1. Open `server/.env`
2. Change `PORT=5001` to `PORT=5002` (or any other port)
3. Update `client/src/App.jsx` to match: `const API_BASE = "http://localhost:5002/api";`
4. Restart the server

## Verify Port is Available

Before starting the server, check if a port is available:

**Windows:**
```powershell
netstat -ano | findstr :5001
```
(If nothing shows up, the port is free)

**Mac/Linux:**
```bash
lsof -i:5001
```
(If nothing shows up, the port is free)

