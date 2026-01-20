# 异步简历分析架构改造计划

为了解决 AI 分析耗时过长导致的前端等待问题，我们将引入 Redis Stream 实现异步解耦。

## 1. 领域模型变更
### 后端实体
- **Resume 实体**: 新增 `status` 字段，用于追踪任务状态。
  - 枚举值: `PENDING` (待处理), `PROCESSING` (分析中), `COMPLETED` (完成), `FAILED` (失败)。

## 2. 基础设施升级
### RedisService
- 新增 Stream 发布方法: `sendStreamMessage(String streamKey, Map<String, Object> data)`。
- 配置 Redis Stream 监听容器 (`StreamMessageListenerContainer`)。

### 消息队列设计
- **Stream Key**: `stream:resume:analysis`
- **Group**: `group:resume:analyzers`
- **Message Payload**: `{ "resumeId": "123" }`

## 3. 业务流程重构
### 生产者 (ResumeService)
- 修改 `uploadAndAnalyze` 方法：
  1. 上传文件到本地存储。
  2. **立即**在数据库创建 Resume 记录，状态设为 `PENDING`。
  3. 发送消息到 Redis Stream。
  4. **立即返回** resumeId 给前端 (不再等待 AI 响应)。

### 消费者 (ResumeAnalysisConsumer)
- 创建新的监听器类：
  1. 监听 `stream:resume:analysis`。
  2. 收到消息后，更新数据库状态为 `PROCESSING`。
  3. 调用 `DocumentParseService` 解析文件。
  4. 调用 `ResumeGradingService` (DeepSeek) 进行分析。
  5. 分析完成后，更新数据库状态为 `COMPLETED` 并写入分析结果。
  6. 如遇异常，更新状态为 `FAILED` 并记录错误信息。

## 4. 前端改造
### ResumeDetailPage
- 增加轮询机制 (Polling)：
  - 进入页面时，检查 `resume.status`。
  - 如果状态是 `PENDING` 或 `PROCESSING`，显示 "AI 正在分析中，请稍候..." 加载动画。
  - 每隔 3 秒调用一次 `getResumeDetail` 接口。
  - 当状态变为 `COMPLETED` 时，停止轮询并展示 Markdown 报告。
  - 当状态变为 `FAILED` 时，显示错误提示。

## 5. 预期效果
- **响应速度**: 上传接口响应时间从 30s+ 降低到 <1s。
- **用户体验**: 用户不再因为超时看到报错，而是看到实时的进度反馈。
- **系统稳定性**: 避免了长 HTTP 连接导致的超时和资源占用问题。