# Установка ArtWorkout

## Быстрая установка

1. **Установите зависимости**:
```bash
# Frontend
cd frontend
npm install

# Backend  
cd ../backend
npm install
```

2. **Запустите приложение**:
```bash
# С Docker (рекомендуется)
docker-compose up --build

# Или локально
# Frontend (терминал 1)
cd frontend && npm run dev

# Backend (терминал 2)  
cd backend && npm run start:dev
```

## Решение проблемы с canvas

Согласно [официальной документации react-konva](https://github.com/konvajs/react-konva?tab=readme-ov-file#usage-with-nextjs), для работы с Next.js используется **Подход 1**:

### ✅ Установлен canvas@next
```bash
npm install canvas@next
```

### ✅ Настроен next.config.js
```javascript
webpack: (config) => {
  config.externals = [...config.externals, { canvas: 'canvas' }];
  return config;
}
```

### ✅ Упрощена архитектура
- Убран `ClientOnly` компонент (больше не нужен)
- `DrawingBoard` теперь работает с SSR
- Приложение остается SPA для навигации

## Доступ

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Swagger: http://localhost:3001/api

## Структура импортов

Все импорты используют префикс `src/`:
```typescript
import { DrawingBoard } from 'src/components/DrawingBoard';
import { useDrawingStore } from 'src/stores';
import { Stroke } from 'src/types';
```


