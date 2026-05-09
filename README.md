# canvaspaint - Collaborative Drawing Learning Platform

Приложение для обучения рисованию с пошаговыми уроками и real-time мультиплеером.

## Архитектура

- **Frontend**: Next.js + TypeScript + React + Tailwind + react-konva + Zustand + Socket.io-client
- **Backend**: NestJS + TypeScript + Socket.io + PostgreSQL + MongoDB + Redis
- **Real-time**: WebSocket с Protocol Buffers для мазков
- **ML**: Валидация мазков с точностью ~100ms

## Структура проекта

```
├── frontend/                 # Next.js приложение
│   ├── src/
│   │   ├── components/      # React компоненты
│   │   │   ├── Canvas/      # Canvas с react-konva
│   │   │   └── Room/        # Мультиплеер комната
│   │   └── stores/          # Zustand stores
│   └── tests/               # Playwright тесты
├── backend/                 # NestJS API
│   ├── src/
│   │   ├── drawing/         # Модуль рисования
│   │   ├── multiplayer/     # WebSocket Gateway
│   │   └── proto/           # Protocol Buffers
│   └── tests/               # Jest тесты
└── docker-compose.yml       # Локальный запуск
```

## Быстрый старт

1. **Клонирование и установка**:
```bash
git clone <repo>
cd canvas-paint
```

2. **Запуск с Docker**:
```bash
docker-compose up --build
```

3. **Доступ к приложению**:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Swagger: http://localhost:3001/api

## Data Flow

1. **Клиент рисует мазок** → Zustand store
2. **Socket.io emit** → WebSocket Gateway
3. **NestJS валидация** → ML-сервис (~100ms)
4. **Redis Pub/Sub** → Broadcast другим игрокам
5. **MongoDB/PostgreSQL** → Async сохранение

## Ключевые особенности

- **Real-time мультиплеер**: До 4 игроков на комнату
- **ML-валидация**: Сравнение мазков с эталоном
- **Protocol Buffers**: Оптимизированная сериализация <1KB
- **Scoring система**: Точность и прогресс пользователя
- **Undo/Redo**: Локальный и синхронизированный

## Тестирование

```bash
# Backend тесты
cd backend && npm test

# Frontend E2E тесты
cd frontend && npx playwright test
```

## Мониторинг

- OpenTelemetry + Prometheus/Grafana
- Latency <100ms для real-time операций
- Batch DB writes для производительности


