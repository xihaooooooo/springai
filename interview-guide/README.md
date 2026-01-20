# Interview Guide

A comprehensive interview preparation platform with AI-powered resume analysis, mock interviews, and a knowledge base (RAG).

## Architecture

- **Backend**: Spring Boot 3, Spring AI, JPA, Redis, PostgreSQL (pgvector)
- **Frontend**: React, Vite, TypeScript, TailwindCSS
- **Infrastructure**: Docker Compose

## Getting Started

### Prerequisites

- Java 17+
- Node.js 20+
- Docker Desktop

### Run Infrastructure

```bash
docker-compose up -d
```

### Run Backend

```bash
cd app
./mvnw spring-boot:run
```

### Run Frontend

```bash
cd frontend
npm install
npm run dev
```

## Features

1. **Resume Analysis**: Upload resume (PDF) and get AI feedback.
2. **Mock Interview**: Chat with an AI interviewer based on job descriptions.
3. **Knowledge Base**: Upload docs and chat with them using RAG.
