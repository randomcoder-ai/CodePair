# Quick Start Guide: Testing Real-Time Code Sync

## What Was Implemented
✅ Real-time code editor synchronization
✅ Language selection synchronization
✅ Output panel synchronization
✅ WebSocket-based bidirectional communication

## How to Test

### Step 1: Start the Backend
```bash
cd backend
npm run dev
```

### Step 2: Start the Frontend
```bash
cd frontend
npm run dev
```

### Step 3: Test the Feature

#### Open Two Browser Windows
1. **Window 1** (Host/Interviewer):
   - Log in to the application
   - Create a new coding session from the dashboard
   - Select a problem and difficulty

2. **Window 2** (Candidate):
   - Open an incognito/private window or different browser
   - Log in with a different account
   - Go to dashboard and join the active session

#### Verify Real-Time Sync

**Test 1: Code Synchronization**
- In Window 1, type some code in the editor
- ✅ Verify: Code appears instantly in Window 2
- In Window 2, type some more code
- ✅ Verify: Code appears instantly in Window 1

**Test 2: Language Synchronization**
- In Window 1, change the language from JavaScript to Python
- ✅ Verify: Language changes in Window 2 automatically
- ✅ Verify: Starter code for Python appears in both windows

**Test 3: Output Synchronization**
- In Window 1, write a simple program (e.g., `console.log("Hello")`)
- Click "Run Code"
- ✅ Verify: Output appears in both Window 1 and Window 2
- In Window 2, modify the code and run it
- ✅ Verify: New output appears in both windows

## What You Should See

### Console Logs (Backend)
```
Server is running on port: 5000
User connected: <socket-id>
User <socket-id> joined session <session-id>
```

### Browser Console (Frontend)
You can add these logs to verify socket connection:
```javascript
socket.on('connect', () => console.log('Socket connected'));
```

## Troubleshooting

### Code not syncing?
1. Check if backend server is running
2. Check browser console for errors
3. Verify both users are in the same session (same URL)

### Socket connection failed?
1. Verify backend is running on correct port
2. Check CORS settings in backend
3. Check if firewall is blocking WebSocket connections

## Architecture Overview

```
┌─────────────┐         WebSocket          ┌─────────────┐
│             │ ◄─────────────────────────► │             │
│   Browser   │   Real-time Code Sync      │   Backend   │
│  (Window 1) │ ◄─────────────────────────► │   Server    │
│             │                             │             │
└─────────────┘                             └──────┬──────┘
                                                   │
                                                   │ WebSocket
                                                   │
                                            ┌──────▼──────┐
                                            │             │
                                            │   Browser   │
                                            │  (Window 2) │
                                            │             │
                                            └─────────────┘
```

## Key Files Modified

### Backend
- `backend/src/server.js` - Socket.io server setup
- `backend/src/models/Session.js` - Added sync fields
- `backend/package.json` - Added socket.io dependency

### Frontend
- `frontend/src/lib/socket.js` - Socket.io client setup (NEW)
- `frontend/src/pages/SessionPage.jsx` - Real-time sync logic
- `frontend/package.json` - Added socket.io-client dependency

## Performance Notes
- Code changes are sent in real-time (no throttling currently)
- Each session is isolated in its own Socket.io room
- No database writes for every keystroke (performance optimized)

## Next Steps
For production deployment, consider:
1. Add throttling/debouncing for code changes
2. Implement reconnection handling
3. Add cursor position sync
4. Store session snapshots periodically
5. Add typing indicators

---
For detailed technical documentation, see: `REAL_TIME_SYNC_IMPLEMENTATION.md`
