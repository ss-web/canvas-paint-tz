# Real-Time Multiplayer Architecture

## Frontend Architecture

### Drawing Components:
- **DrawingBoard**: Canvas based on Konva.js with real-time stroke handling
- **Room**: Room management in multiplayer mode with WebSocket integration
- **Socket Store**: Zustand store for WebSocket state management

### Real-time Flow:
- User draws → `handleMouseDown/Move` events call `emitStroke()` and send via WebSocket
- Backend synchronization with delay (debounce 300ms) for optimization
- Instant visual feedback with delayed data persistence

## Backend Architecture

### WebSocket Gateway:
- Implementation on NestJS using Socket.IO
- Event-driven architecture for real-time communication
- Room-based sessions (maximum 4 players)

### Data Layer:
- **Redis**: Session management, player lists, pub/sub channels
- **MongoDB**: Stroke persistence and session history
- **PostgreSQL**: User validation and lesson data

## State Synchronization and Conflict Resolution

### Real-time Synchronization:
```typescript
// Frontend: Instant broadcasting
emitStroke(stroke) → WebSocket → Other players

// Backend: Dual persistence
handleStroke() → {
  // 1. Real-time broadcasting
  client.to(room).emit('stroke-received', stroke)
  
  // 2. Persistent storage
  await multiplayerSessionService.addStroke(room, stroke)
}
```

### Conflict Resolution:
- Last-write-wins principle for stroke updates
- User validation through PostgreSQL to ensure data integrity
- Redis cleanup for invalid players

## Late Connection and Reconnection Handling

### Late Connection Handling:
```typescript
@SubscribeMessage('get-room-history')
async handleGetRoomHistory(data: { roomId: string }) {
  const session = await this.multiplayerSessionService.findByRoomId(roomId);
  client.emit('room-history', session.strokes); // Send complete history
}
```

### Reconnection Strategy:
- Automatic reconnection through Socket.IO client
- Room state recovery from MongoDB sessions
- User validation through PostgreSQL
- TTL cleanup (1 hour) for inactive sessions

## Key Features

- **Real-time drawing synchronization** — instant stroke transmission
- **Room management** — up to 4 players per room
- **Data validation** — PostgreSQL as source of truth
- **Persistent sessions** — MongoDB for history
- **Automatic cleanup** — TTL in Redis + MongoDB cleanup
- **Conflict resolution** — user validation + last-write-wins
- **Late connection support** — complete history recovery

The architecture ensures low-latency real-time collaborative work, data consistency, and fault tolerance.

---

## ArtWorkout Multiplayer Real-Time Architecture Analysis

### Technologies and Protocols for Real-Time Channel

**WebSocket Technologies:**
- Socket.IO over WebSocket protocol
- NestJS WebSocket Gateway for server-side event handling
- Custom event system with typed data

**Rationale:**
- Socket.IO supports automatic fallback connections, reconnection, and room management
- NestJS Gateway provides decorators for event handling and dependency injection
- WebSocket ensures low latency and bidirectional communication for stroke transmission

### React-Side Technologies

**Client Architecture:**
- Zustand for state management (lightweight, with TypeScript support)
- Socket.IO Client for WebSocket interaction
- Konva.js for canvas rendering and interaction handling
- Custom hooks for encapsulating WebSocket logic

**Rationale:**
- Zustand chosen over Redux for simplicity and high performance in real-time scenarios
- Konva.js provides hardware-accelerated 2D canvas with event handling support
- Custom hooks provide clean interface for components, isolating WebSocket logic
- **Server-Side Rendering (SSR) and 'use client'**: Components using Konva.js (e.g., `DrawingBoard`) require the `window` object, which is unavailable during SSR. For proper operation in Next.js environment, the `'use client'` directive is used in components dependent on client environment to ensure rendering occurs only on the client side.

### Data Flow Architecture

**Complete Data Processing Cycle Example:**

```typescript
// 1. User draws on canvas
handleMouseMove() → 
  addStroke(stroke) → // Zustand update
  emitStroke(stroke) → // Send via Socket.IO

// 2. Server processes stroke
@SubscribeMessage('stroke') →
  getCorrectUsernameByOldUserId() → // PostgreSQL validation
  processStroke() → // ML validation (100ms)
  addStroke(room, stroke) → // MongoDB storage
  client.to(room).emit('stroke-received') // Broadcast

// 3. Clients receive stroke
onStrokeReceived() → addStroke(stroke) → Konva.js rendering
```

**State Propagation:**
```
Client Store (Zustand) ↔ WebSocket ↔ Server Gateway ↔ 
Redis (Sessions) + MongoDB (Storage) + PostgreSQL (Validation)
```

**Debounce in Room:**
- The `Room` component uses debounced stroke sending to server with 300ms delay through `debouncedSendToBackend` function. This reduces server request frequency, optimizing load, while visual feedback remains instant through local stroke rendering via Konva.js.

### Limitations and Calculations

**Performance Constraints:**
- Backend synchronization with delay (debounce 300ms) to reduce server load
- ML validation timeout (100ms) for real-time feedback
- 4-player room limit for optimal performance
- Session cleanup by TTL (1 hour) for memory management

**ArtWorkout Mechanics:**

**Step Validation Integration:**
```typescript
// Real-time validation with scoring
const validation = await this.validationService.validateStroke(lessonId, stroke);
// Broadcast includes validation results
client.to(room).emit('stroke-received', { ...stroke, validation });
```

**Undo/Redo Behavior:**
- Local history management in Zustand
- Step progression using history pointers
- Multiplayer undo through stroke deletion events

**Scoring System:**
- Real-time accuracy calculation (based on smoothness and length metrics)
- Progressive scoring with step completion tracking
- Score synchronization in multiplayer through user progress entities

### Data Flow Example: Drawing a Line

1. **User Input**: Mouse movement → `handleMouseMove()`
2. **Local State**: `addStroke()` → Zustand update
3. **WebSocket Send**: `emitStroke()` → 'stroke' event
4. **Server Processing**:
   - User validation (PostgreSQL)
   - ML validation (100ms timeout)
   - MongoDB storage
   - Room management in Redis
5. **Broadcast**: 'stroke-received' event to all room players
6. **Client Rendering**: Canvas update in Konva.js

### Real-World Experience Application

**Previous Experience**: Development of collaborative drawing board with similar requirements — real-time drawing, user management, and session persistence.

**Key Lesson**: Using optimistic UI updates with subsequent synchronization to ensure data consistency. This approach is implemented in ArtWorkout through dual persistence (Redis for speed, MongoDB for reliability) and delayed backend synchronization.

**ArtWorkout Adaptations:**
- Step validation integration for educational process
- User identification through fingerprinting for stable identity
- ML validation pipeline for real-time feedback
- Collaborative work in rooms with participant limits

The architecture provides a balance between low latency, data consistency, and educational progress tracking, making it suitable for collaborative drawing learning scenarios.

---

## Complete Project Structure

```
canvas-paint/
├── 📁 backend/                          # NestJS Backend API
│   ├── 📁 src/                          # Source code
│   │   ├── 📄 app.controller.ts         # Main app controller
│   │   ├── 📄 app.module.ts             # Root module
│   │   ├── 📄 main.ts                   # Application entry point
│   │   │
│   │   ├── 📁 database/                 # Database configuration & migrations
│   │   │   ├── 📄 check-env.ts          # Environment validation
│   │   │   ├── 📄 data-source.ts        # TypeORM data source
│   │   │   ├── 📄 init.ts               # Database initialization
│   │   │   ├── 📄 reset.ts              # Database reset utility
│   │   │   ├── 📄 seed.ts               # Database seeding
│   │   │   ├── 📄 test-connection.ts    # Connection testing
│   │   │   ├── 📄 test-mongodb.ts       # MongoDB testing
│   │   │   ├── 📄 test-mongoose.ts      # Mongoose testing
│   │   │   ├── 📄 test-mongoose-simple.ts
│   │   │   └── 📁 migrations/           # Database migrations
│   │   │       ├── 📄 1700000000000-InitialMigration.ts
│   │   │       ├── 📄 1700000000001-AddCompletedSteps.ts
│   │   │       ├── 📄 1700000000002-AddIpAddressToUsers.ts
│   │   │       └── 📄 1732123456789-AddFingerprintField.ts
│   │   │
│   │   ├── 📁 drawing/                  # Drawing functionality module
│   │   │   ├── 📄 drawing.controller.ts # Drawing REST endpoints
│   │   │   ├── 📄 drawing.service.ts    # Drawing business logic
│   │   │   ├── 📄 drawing.module.ts     # Drawing module definition
│   │   │   ├── 📄 drawing-validation.service.ts      # ML validation service
│   │   │   ├── 📄 drawing-validation.service.spec.ts # Validation tests
│   │   │   ├── 📁 dto/                  # Data Transfer Objects
│   │   │   │   └── 📄 stroke.dto.ts     # Stroke data structure
│   │   │   └── 📁 entities/             # TypeORM entities
│   │   │       ├── 📄 drawing-session.entity.ts # Drawing session entity
│   │   │       └── 📄 user-progress.entity.ts   # User progress entity
│   │   │
│   │   ├── 📁 lesson/                   # Lesson management module
│   │   │   ├── 📄 lesson.controller.ts  # Lesson REST endpoints
│   │   │   ├── 📄 lesson.service.ts     # Lesson business logic
│   │   │   ├── 📄 lesson.module.ts      # Lesson module definition
│   │   │   ├── 📄 lesson-progress.controller.ts # Progress tracking
│   │   │   ├── 📄 lesson-seed.service.ts # Lesson seeding
│   │   │   ├── 📄 lesson.seed.ts        # Seed data
│   │   │   └── 📁 entities/             # TypeORM entities
│   │   │       └── 📄 lesson.entity.ts  # Lesson entity
│   │   │
│   │   ├── 📁 mongodb/                  # MongoDB integration
│   │   │   ├── 📄 mongodb.module.ts     # MongoDB module
│   │   │   ├── 📄 multiplayer-session.service.ts # Session management
│   │   │   ├── 📄 stroke.service.ts     # Stroke persistence
│   │   │   └── 📁 schemas/              # Mongoose schemas
│   │   │       ├── 📄 multiplayer-session.schema.ts # Session schema
│   │   │       └── 📄 stroke.schema.ts  # Stroke schema
│   │   │
│   │   ├── 📁 multiplayer/              # Real-time multiplayer
│   │   │   ├── 📄 multiplayer.gateway.ts # WebSocket gateway
│   │   │   ├── 📄 multiplayer.controller.ts # Multiplayer REST API
│   │   │   ├── 📄 multiplayer.module.ts # Multiplayer module
│   │   │   └── 📄 redis.service.ts      # Redis operations
│   │   │
│   │   └── 📁 user/                     # User management
│   │       ├── 📄 user.controller.ts    # User REST endpoints
│   │       ├── 📄 user.service.ts       # User business logic
│   │       ├── 📄 user.module.ts        # User module definition
│   │       └── 📁 entities/             # TypeORM entities
│   │           └── 📄 user.entity.ts    # User entity
│   │
│   ├── 📁 dist/                         # Compiled JavaScript (build output)
│   ├── 📁 test/                         # E2E tests
│   │   └── 📄 jest-e2e.json            # Jest E2E configuration
│   ├── 📁 scripts/                      # Utility scripts
│   │   ├── 📄 check-mongo-env.js        # MongoDB environment check
│   │   └── 📄 test-mongo-quick.js       # Quick MongoDB test
│   ├── 📁 proto/                        # Protocol Buffers
│   │   └── 📄 stroke.proto              # Stroke protocol definition
│   ├── 📄 package.json                  # Backend dependencies
│   ├── 📄 bun.lockb                     # Bun lockfile
│   ├── 📄 tsconfig.json                 # TypeScript configuration
│   ├── 📄 nest-cli.json                 # NestJS CLI configuration
│   ├── 📄 jest.config.js                # Jest testing configuration
│   ├── 📄 next.config.js                # Next.js configuration (shared)
│   ├── 📄 Dockerfile                    # Backend Docker configuration
│   ├── 📄 docker-entrypoint.sh          # Docker entrypoint script
│   ├── 📄 README.md                     # Backend documentation
│   ├── 📄 MIGRATIONS.md                 # Migration documentation
│   └── 📄 TROUBLESHOOTING.md            # Troubleshooting guide
│
├── 📁 frontend/                         # Next.js Frontend Application
│   ├── 📁 src/                          # Source code
│   │   ├── 📁 app/                      # Next.js App Router
│   │   │   ├── 📄 layout.tsx            # Root layout component
│   │   │   ├── 📄 page.tsx              # Home page
│   │   │   ├── 📄 globals.css           # Global styles
│   │   │   ├── 📁 lessons/              # Lessons pages
│   │   │   │   └── 📄 page.tsx          # Lessons listing page
│   │   │   ├── 📁 multiplayer/          # Multiplayer pages
│   │   │   │   └── 📄 page.tsx          # Multiplayer lobby page
│   │   │   └── 📁 room/                 # Room pages
│   │   │       └── 📁 [roomId]/         # Dynamic room route
│   │   │           └── 📄 page.tsx      # Room page component
│   │   │
│   │   ├── 📁 components/               # React components
│   │   │   ├── 📁 DrawingBoard/         # Canvas drawing component
│   │   │   │   ├── 📄 DrawingBoard.tsx  # Main drawing board
│   │   │   │   └── 📄 index.ts          # Component export
│   │   │   ├── 📁 LessonProgress/       # Progress tracking component
│   │   │   │   ├── 📄 LessonProgress.tsx # Progress display
│   │   │   │   └── 📄 index.ts          # Component export
│   │   │   ├── 📁 ReferenceImage/       # Reference image component
│   │   │   │   ├── 📄 ReferenceImage.tsx # Image display
│   │   │   │   └── 📄 index.ts          # Component export
│   │   │   └── 📁 Room/                 # Multiplayer room component
│   │   │       ├── 📄 Room.tsx          # Room management
│   │   │       └── 📄 index.ts          # Component export
│   │   │
│   │   ├── 📁 hooks/                    # Custom React hooks
│   │   │   ├── 📄 useApi.ts             # API interaction hook
│   │   │   ├── 📄 useLessonProgress.ts  # Lesson progress hook
│   │   │   └── 📄 useUserByIP.ts        # User identification hook
│   │   │
│   │   ├── 📁 stores/                   # State management (Zustand)
│   │   │   ├── 📄 drawingStore.ts       # Drawing state store
│   │   │   ├── 📄 socketStore.ts        # WebSocket state store
│   │   │   └── 📄 index.ts              # Store exports
│   │   │
│   │   ├── 📁 services/                 # API services
│   │   │   └── 📄 api.ts                # API client service
│   │   │
│   │   ├── 📁 types/                    # TypeScript type definitions
│   │   │   └── 📄 index.ts              # Type exports
│   │   │
│   │   ├── 📁 utils/                    # Utility functions
│   │   │   ├── 📄 browserFingerprint.ts # Browser fingerprinting
│   │   │   ├── 📄 canvas.ts             # Canvas utilities
│   │   │   ├── 📄 debounce.ts           # Debounce utility
│   │   │   ├── 📄 lessonSteps.ts        # Lesson step utilities
│   │   │   └── 📄 strokeValidation.ts   # Stroke validation utilities
│   │   │
│   │   ├── 📁 constants/                # Application constants
│   │   │   └── 📄 index.ts              # Constant exports
│   │   │
│   │   └── 📁 public/                   # Static assets
│   │       └── 📄 favicon.ico           # Site favicon
│   │
│   ├── 📁 tests/                        # Frontend tests
│   │   └── 📄 canvas.spec.ts            # Canvas functionality tests
│   ├── 📄 package.json                  # Frontend dependencies
│   ├── 📄 package-lock.json             # NPM lockfile
│   ├── 📄 bun.lockb                     # Bun lockfile
│   ├── 📄 tsconfig.json                 # TypeScript configuration
│   ├── 📄 next.config.js                # Next.js configuration
│   ├── 📄 tailwind.config.js            # Tailwind CSS configuration
│   ├── 📄 postcss.config.js             # PostCSS configuration
│   ├── 📄 playwright.config.ts          # Playwright testing config
│   ├── 📄 next-env.d.ts                 # Next.js type definitions
│   └── 📄 Dockerfile                    # Frontend Docker configuration
│
├── 📄 docker-compose.yml                # Docker Compose configuration
├── 📄 Caddyfile                         # Caddy reverse proxy config
├── 📄 README.md                         # Project documentation
├── 📄 INSTALLATION.md                   # Installation guide
├── 📄 SETUP.md                          # Setup instructions
└── 📄 REAL_TIME_MULTIPLAYER_ARCHITECTURE.md # This architecture doc
```

### Key Directories Description

**Backend (`/backend/`):**
- **NestJS-based API** with TypeScript
- **Modular architecture** with feature-based modules
- **Multi-database support**: PostgreSQL (TypeORM), MongoDB (Mongoose), Redis
- **WebSocket Gateway** for real-time communication
- **Database migrations** and seeding utilities
- **Docker containerization** ready

**Frontend (`/frontend/`):**
- **Next.js 13+** with App Router
- **React components** with TypeScript
- **Zustand** for state management
- **Konva.js** for canvas rendering
- **Socket.IO Client** for real-time communication
- **Tailwind CSS** for styling
- **Playwright** for E2E testing

**Root Level:**
- **Docker Compose** for orchestration
- **Caddy** reverse proxy configuration
- **Comprehensive documentation** and setup guides
