# Real-Time Code Synchronization Flow

## Event Flow Diagrams

### 1. Initial Connection Flow
```
┌──────────┐                  ┌──────────┐                  ┌──────────┐
│  User A  │                  │  Server  │                  │  User B  │
│ (Host)   │                  │(Socket.io)│                 │(Participant)
└────┬─────┘                  └────┬─────┘                  └────┬─────┘
     │                             │                             │
     │  1. Connect Socket          │                             │
     ├────────────────────────────►│                             │
     │                             │                             │
     │  2. join-session(sessionId) │                             │
     ├────────────────────────────►│                             │
     │                             │                             │
     │  3. Joined room: sessionId  │                             │
     │◄────────────────────────────┤                             │
     │                             │                             │
     │                             │  4. Connect Socket          │
     │                             │◄────────────────────────────┤
     │                             │                             │
     │                             │  5. join-session(sessionId) │
     │                             │◄────────────────────────────┤
     │                             │                             │
     │                             │  6. Joined room: sessionId  │
     │                             ├────────────────────────────►│
     │                             │                             │
```

### 2. Code Change Flow
```
┌──────────┐                  ┌──────────┐                  ┌──────────┐
│  User A  │                  │  Server  │                  │  User B  │
└────┬─────┘                  └────┬─────┘                  └────┬─────┘
     │                             │                             │
     │  1. Types code in editor    │                             │
     │  onChange(value)            │                             │
     │                             │                             │
     │  2. code-change event       │                             │
     │  {sessionId, code, userId}  │                             │
     ├────────────────────────────►│                             │
     │                             │                             │
     │                             │  3. code-update event       │
     │                             │  {code, userId}             │
     │                             ├────────────────────────────►│
     │                             │                             │
     │                             │  4. Update editor content   │
     │                             │     setCode(newCode)        │
     │                             │                             │
```

### 3. Language Change Flow
```
┌──────────┐                  ┌──────────┐                  ┌──────────┐
│  User A  │                  │  Server  │                  │  User B  │
└────┬─────┘                  └────┬─────┘                  └────┬─────┘
     │                             │                             │
     │  1. Changes language        │                             │
     │  dropdown: JS → Python      │                             │
     │                             │                             │
     │  2. language-change event   │                             │
     │  {sessionId, language,      │                             │
     │   userId}                   │                             │
     ├────────────────────────────►│                             │
     │                             │                             │
     │                             │  3. language-update event   │
     │                             │  {language, userId}         │
     │                             ├────────────────────────────►│
     │                             │                             │
     │                             │  4. Update language         │
     │                             │  setSelectedLanguage()      │
     │                             │  setCode(starterCode)       │
     │                             │                             │
```

### 4. Code Execution Flow
```
┌──────────┐                  ┌──────────┐                  ┌──────────┐
│  User A  │                  │  Server  │                  │  User B  │
└────┬─────┘                  └────┬─────┘                  └────┬─────┘
     │                             │                             │
     │  1. Clicks "Run Code"       │                             │
     │  onRunCode()                │                             │
     │                             │                             │
     │  2. Execute code            │                             │
     │  (Piston API)               │                             │
     │                             │                             │
     │  3. Get output result       │                             │
     │  setOutput(result)          │                             │
     │                             │                             │
     │  4. output-change event     │                             │
     │  {sessionId, output,        │                             │
     │   userId}                   │                             │
     ├────────────────────────────►│                             │
     │                             │                             │
     │                             │  5. output-update event     │
     │                             │  {output, userId}           │
     │                             ├────────────────────────────►│
     │                             │                             │
     │                             │  6. Update output panel     │
     │                             │  setOutput(newOutput)       │
     │                             │                             │
```

### 5. Loop Prevention Mechanism
```
┌──────────────────────────────────────────────────────────┐
│  User receives socket event (code-update)                 │
└────┬─────────────────────────────────────────────────────┘
     │
     ▼
┌──────────────────────────────────────────────────────────┐
│  Set isUpdatingFromSocket.current = true                  │
└────┬─────────────────────────────────────────────────────┘
     │
     ▼
┌──────────────────────────────────────────────────────────┐
│  Update local state: setCode(newCode)                     │
└────┬─────────────────────────────────────────────────────┘
     │
     ▼
┌──────────────────────────────────────────────────────────┐
│  handleCodeChange is called BUT                           │
│  checks isUpdatingFromSocket.current                      │
└────┬─────────────────────────────────────────────────────┘
     │
     ▼
┌──────────────────────────────────────────────────────────┐
│  If true → Skip socket.emit()                             │
│  If false → Emit socket event                             │
└────┬─────────────────────────────────────────────────────┘
     │
     ▼
┌──────────────────────────────────────────────────────────┐
│  setTimeout: Reset isUpdatingFromSocket = false (100ms)   │
└──────────────────────────────────────────────────────────┘
```

## Socket.io Rooms Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Socket.io Server                      │
│                                                              │
│  ┌──────────────────┐  ┌──────────────────┐                │
│  │  Room: session1  │  │  Room: session2  │                │
│  │                  │  │                  │                │
│  │  ┌────────────┐  │  │  ┌────────────┐  │   More rooms...│
│  │  │  Socket A  │  │  │  │  Socket C  │  │                │
│  │  └────────────┘  │  │  └────────────┘  │                │
│  │                  │  │                  │                │
│  │  ┌────────────┐  │  │  ┌────────────┐  │                │
│  │  │  Socket B  │  │  │  │  Socket D  │  │                │
│  │  └────────────┘  │  │  └────────────┘  │                │
│  │                  │  │                  │                │
│  └──────────────────┘  └──────────────────┘                │
│                                                              │
│  Events broadcast within rooms only (isolated sessions)     │
└─────────────────────────────────────────────────────────────┘
```

## Component Interaction

```
┌──────────────────────────────────────────────────────────────┐
│                      SessionPage.jsx                          │
│                                                               │
│  ┌──────────────┐      ┌──────────────┐                     │
│  │ Socket.io    │      │ React State  │                     │
│  │ Client       │      │              │                     │
│  │              │      │ - code       │                     │
│  │ Events:      │◄────►│ - language   │                     │
│  │ - connect    │      │ - output     │                     │
│  │ - emit       │      │              │                     │
│  │ - listen     │      └──────┬───────┘                     │
│  └──────────────┘             │                              │
│                               │                              │
│                               ▼                              │
│  ┌─────────────────────────────────────────────────┐        │
│  │          CodeEditorPanel Component              │        │
│  │                                                  │        │
│  │  Props:                                          │        │
│  │  - code                                          │        │
│  │  - selectedLanguage                              │        │
│  │  - onCodeChange → handleCodeChange()             │        │
│  │  - onLanguageChange → handleLanguageChange()     │        │
│  │  - onRunCode → handleRunCode()                   │        │
│  └─────────────────────────────────────────────────┘        │
│                                                               │
│  ┌─────────────────────────────────────────────────┐        │
│  │          OutputPanel Component                  │        │
│  │                                                  │        │
│  │  Props:                                          │        │
│  │  - output (synced via socket)                    │        │
│  └─────────────────────────────────────────────────┘        │
└──────────────────────────────────────────────────────────────┘
```

## Event Handler Summary

### Backend (server.js)
| Event | Trigger | Action |
|-------|---------|--------|
| `connection` | User connects | Log connection, assign socket ID |
| `join-session` | User enters session | Add socket to session room |
| `code-change` | User types code | Broadcast to room: `code-update` |
| `language-change` | User changes language | Broadcast to room: `language-update` |
| `output-change` | User runs code | Broadcast to room: `output-update` |
| `disconnect` | User leaves | Log disconnection, cleanup |

### Frontend (SessionPage.jsx)
| Event | Trigger | Action |
|-------|---------|--------|
| `code-update` | Received from server | Update editor content |
| `language-update` | Received from server | Update language selector & code |
| `output-update` | Received from server | Update output panel |

## Data Flow Summary

```
User Types → onChange → handleCodeChange → Check Flag → socket.emit
                                                              │
                                                              ▼
                                                          Server
                                                              │
                                                              ▼
                                                    socket.to(room).emit
                                                              │
                                                              ▼
                                              Other Users Receive Event
                                                              │
                                                              ▼
                                                Set Flag → Update State
```

This architecture ensures:
- ✅ Real-time synchronization
- ✅ No infinite loops
- ✅ Session isolation
- ✅ Bidirectional communication
- ✅ Scalable room-based design
