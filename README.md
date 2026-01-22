# Welcome to StayEase

This is the frontend application for the StayEase Rent and Tenant Management System.

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
stayease/
├── backend/              # Spring Boot backend
│   ├── src/main/java/com/stayease/
│   ├── pom.xml
│   └── Dockerfile
├── frontend/            # React TypeScript frontend
│   ├── src/
│   │   ├── components/   # Shared UI components
│   │   ├── pages/       # Route pages
│   │   ├── services/     # API services
│   │   ├── hooks/        # Custom React hooks
│   │   ├── context/      # React context providers
│   │   ├── types/        # TypeScript types
│   │   ├── utils/        # Utility functions
│   │   └── App.tsx
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   ├── index.css
│   └── index.html
│   └── Dockerfile
├── docker-compose.yml      # Docker Compose configuration
├── AGENTS.md             # Development guide for AI agents
├── IMPLEMENTATION_PLAN.md # Detailed implementation plan
└── STAYEASE.md           # Original requirements document
```

## Environment Setup

### Backend
Copy `backend/.env.example` to `backend/.env` and update values:
```bash
cp backend/.env.example backend/.env
```

### Frontend
Copy `frontend/.env.example` to `frontend/.env` and update values:
```bash
cp frontend/.env.example frontend/.env
```

## Development

### Start All Services
```bash
docker-compose up
```

This will start:
- PostgreSQL database on port 5432
- Backend API on port 8080
- Frontend application on port 80

### Access URLs
- **Frontend**: http://localhost
- **Backend API**: http://localhost:8080
- **Health Check**: http://localhost:8080/actuator/health

## Tech Stack

### Backend
- Java Spring Boot 3.2.2
- PostgreSQL Database
- JWT Authentication
- Flyway Migrations
- iText PDF Generation
- Razorpay Payments

### Frontend
- React 18 with TypeScript
- Vite Build Tool
- TanStack Query for state management
- React Router v7 for routing
- Tailwind CSS for styling

## License

Copyright © 2025 StayEase. All rights reserved.
