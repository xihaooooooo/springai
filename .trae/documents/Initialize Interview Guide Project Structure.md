Based on your requirements and the empty state of the current directory, I will initialize the project from scratch following the architecture you provided.

## Project Initialization
1. Create root directory `interview-guide`.
2. **Backend (Spring Boot)**:
   - Initialize `app` directory with Maven structure.
   - Configure `pom.xml` with dependencies: Spring Web, Data JPA, Redis, Spring AI (for LLM/RAG), PostgreSQL (pgvector), Lombok, MapStruct.
   - Create `application.yml` and main `App.java`.
   - Implement package structure: `common` (Result, Config), `infrastructure` (File, Redis), `modules` (Resume, Interview, KnowledgeBase).

## Backend Core & Modules
1. **Common & Infrastructure**:
   - Implement `Result<T>` and Global Exception Handling.
   - Create skeletons for `FileStorageService`, `RedisService`.
2. **Business Modules**:
   - **Resume**: Controller, Service, Repository, Entity.
   - **Interview**: Controller, Service, Repository, Entity.
   - **KnowledgeBase**: Controller, Service, Repository, Vector Store integration.

## Frontend (React + Vite)
1. Initialize `frontend` directory with Vite + React + TypeScript.
2. **Dependencies**: Axios, React Router, Recharts, TailwindCSS (optional but recommended for rapid UI).
3. **Structure**:
   - `api/`: Encapsulate requests for Resume, Interview, KnowledgeBase.
   - `pages/`: Create skeletons for Upload, History, Interview, KnowledgeBase pages.
   - `components/`: Layout, FileUpload, AnalysisPanel skeletons.
   - `App.tsx`: Configure routing.

## Infrastructure & Deployment
1. **Docker**:
   - `docker-compose.yml`: Services for PostgreSQL (with pgvector extension) and Redis.
   - `docker/postgres/init.sql`: Database initialization script.
2. **Docs**: `README.md` and `.env.example`.
