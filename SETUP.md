# Настройка canvaspaint

## Переменные окружения

### Backend (.env)
```bash
# Database
DATABASE_URL=postgresql://canvaspaint:password@localhost:5432/canvaspaint
MONGODB_URI=mongodb://localhost:27017/canvaspaint

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Frontend
FRONTEND_URL=http://localhost:3000

# Environment
NODE_ENV=development
```

### Frontend (.env.local)
```bash
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

## Запуск

1. **С Docker (рекомендуется)**:
```bash
docker-compose up --build
```

2. **Локальная разработка**:
```bash
# Backend
cd backend
npm install
npm run start:dev

# Frontend (в другом терминале)
cd frontend
npm install
npm run dev
```

## Доступ

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Swagger: http://localhost:3001/api
- PostgreSQL: localhost:5432
- MongoDB: localhost:27017
- Redis: localhost:6379

## Тестирование

```bash
# Backend тесты
cd backend && npm test

# Frontend E2E тесты
cd frontend && npx playwright test
```


