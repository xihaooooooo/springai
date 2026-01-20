我已完成对现有项目的分析。虽然 `docker-compose.yml` 中已经包含了 PostgreSQL 和 PGvector 的镜像配置，但 Spring Boot 应用侧缺少连接向量数据库所需的依赖和配置。

为了在本地完整搭建并连通 PGvector 环境，我建议执行以下计划：

### 1. 添加 Maven 依赖
在 `app/pom.xml` 中添加 `spring-ai-pgvector-store-spring-boot-starter`，这是 Spring AI 操作 PGvector 的核心组件。

### 2. 配置 Spring Boot
在 `app/src/main/resources/application.yml` 中添加向量数据库的配置，包括：
*   启用 PGvector。
*   配置索引类型 (HNSW)。
*   配置向量维度 (默认为 1536，与 OpenAI 兼容模型一致)。
*   配置距离度量算法 (COSINE_DISTANCE)。

### 3. 启动基础设施 (由用户执行)
配置完成后，你需要运行 `docker-compose up -d` 来启动包含 PGvector 扩展的 PostgreSQL 容器。

---
**确认后，我将为你修改代码文件。**