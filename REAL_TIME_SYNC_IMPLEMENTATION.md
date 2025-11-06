# Real-Time Code Synchronization Implementation

## Overview
This document describes the implementation of real-time code synchronization between the interviewer (host) and candidate (participant) in the CodePair collaborative coding platform.

## Problem Solved
Previously, when a candidate typed code in the editor, the interviewer couldn't see the changes in real-time on their screen. Similarly, code execution output was not synchronized between participants.

## Solution
Implemented Socket.io for bidirectional real-time communication between all session participants.

## Technical Implementation

### Backend Changes

#### 1. Dependencies Added
```bash
npm install socket.io
```

#### 2. Server Configuration (`backend/src/server.js`)
- Integrated Socket.io with the Express server using HTTP server
- Configured CORS for Socket.io to allow connections from the frontend
- Implemented event handlers for:
  - `join-session`: User joins a specific session room
  - `code-change`: Broadcasts code changes to all participants
  - `language-change`: Syncs programming language selection
  - `output-change`: Syncs code execution output
  - `disconnect`: Handles user disconnection

#### 3. Database Schema Updates (`backend/src/models/Session.js`)
Added fields to store session state:
- `currentCode`: Stores the current code in the session
- `selectedLanguage`: Stores the selected programming language
- `output`: Stores the last execution output

### Frontend Changes

#### 1. Dependencies Added
```bash
npm install socket.io-client
```

#### 2. Socket.io Client Setup (`frontend/src/lib/socket.js`)
- Created a singleton Socket.io client instance
- Configured to connect to the backend server
- Set to manual connection (connects only when in a session)

#### 3. Session Page Updates (`frontend/src/pages/SessionPage.jsx`)
- Establishes Socket.io connection when entering a session
- Joins the specific session room using the session ID
- Emits events when:
  - Code is typed in the editor
  - Programming language is changed
  - Code is executed and output is generated
- Listens for events from other participants:
  - Updates code editor when receiving `code-update`
  - Updates language selector when receiving `language-update`
  - Updates output panel when receiving `output-update`
- Implements debouncing mechanism to prevent infinite loops
- Disconnects Socket.io when leaving the session

## Features Implemented

### 1. Real-Time Code Synchronization
- **What**: Every keystroke in the code editor is instantly visible to all participants
- **How**: `code-change` events are emitted on every editor change and broadcasted to other users
- **Benefit**: Both interviewer and candidate see the exact same code at all times

### 2. Language Selection Sync
- **What**: When one user changes the programming language, all participants see the change
- **How**: `language-change` events update the language selector for all users
- **Benefit**: Ensures everyone is viewing code with correct syntax highlighting

### 3. Output Synchronization
- **What**: Code execution results are visible to all participants
- **How**: `output-change` events broadcast execution results after running code
- **Benefit**: Interviewer can see candidate's test results without asking

## Technical Considerations

### Event Loop Prevention
Used a `isUpdatingFromSocket` ref flag to prevent infinite loops:
- When receiving updates from socket, set flag to true
- Skip emitting socket events while flag is true
- Reset flag after state update completes

### Room-Based Communication
- Each session has a unique room identified by session ID
- Socket.io broadcasts events only within the specific room
- Ensures privacy and prevents cross-session data leakage

### Connection Management
- Socket connects only when user enters a session
- Socket disconnects when user leaves the session
- Proper cleanup in useEffect to prevent memory leaks

## Testing the Implementation

### Prerequisites
1. Start the backend server: `cd backend && npm run dev`
2. Start the frontend: `cd frontend && npm run dev`

### Test Steps
1. **Create a Session**: Host creates a new coding session
2. **Join Session**: Open in another browser/incognito window and join as participant
3. **Test Code Sync**:
   - Type in the code editor from one window
   - Verify the code appears in real-time in the other window
4. **Test Language Sync**:
   - Change the language dropdown from one window
   - Verify both windows show the same language
5. **Test Output Sync**:
   - Write code and click "Run Code" from one window
   - Verify the output appears in both windows

## Performance Considerations

### Optimizations
- Socket.io uses WebSocket protocol for low-latency communication
- Events are broadcast only to specific session rooms (not globally)
- No database writes for each keystroke (reduces I/O overhead)

### Scalability
- Current implementation works well for 2 participants (1-on-1 interviews)
- For larger groups, consider implementing:
  - Operational Transformation (OT) or CRDT for conflict resolution
  - Throttling/debouncing for code-change events
  - Redis adapter for multi-server Socket.io deployments

## Future Enhancements

1. **Cursor Position Sync**: Show where other users are typing
2. **Code Selection Highlight**: Highlight code selected by other users
3. **Undo/Redo Sync**: Synchronize undo/redo actions
4. **Persistent Session State**: Save code to database periodically
5. **Reconnection Handling**: Restore state when user reconnects after disconnect
6. **Typing Indicators**: Show "User is typing..." indicator

## Troubleshooting

### Issue: Code not syncing
- Check if Socket.io connection is established (console logs)
- Verify both users are in the same session
- Check browser console for errors

### Issue: Infinite loops
- Verify `isUpdatingFromSocket` flag is working correctly
- Check that socket events are not emitted during socket updates

### Issue: Connection refused
- Ensure backend server is running
- Check CORS configuration matches frontend URL
- Verify Socket.io port is not blocked by firewall

## Security Considerations

1. **Authentication**: Users must be authenticated via Clerk before joining sessions
2. **Session Validation**: Backend validates session membership before broadcasting events
3. **Rate Limiting**: Consider implementing rate limiting for socket events
4. **XSS Prevention**: All code is treated as text, not executed outside sandbox

## Conclusion
The real-time synchronization feature transforms CodePair into a true collaborative coding platform, enabling seamless communication and code sharing between interviewers and candidates during technical interviews.
