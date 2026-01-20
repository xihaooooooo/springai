### 错误原因分析

你遇到的问题是典型的**数据库事务隔离级别导致的数据不可见**问题。

1.  **流程回溯**：
    *   **主线程 (Producer)**: 在 `ResumeService.uploadAndAnalyze` 方法中，你开启了 `@Transactional`。
    *   **步骤 1**: `resumeRepository.save(resume)` 将数据保存到数据库（此时数据还在事务缓存中，未提交）。
    *   **步骤 2**: `redisService.sendStreamMessage(...)` 发送消息到 Redis Stream。
    *   **步骤 3**: 方法执行完毕，**事务提交**。

2.  **问题发生点**：
    *   由于 Redis 消息发送速度极快，消费者 (`ResumeAnalysisConsumer`) 几乎在消息发送后的几毫秒内就接收到了消息。
    *   此时，主线程的事务**可能还没有完全提交**到数据库。
    *   消费者线程执行 `resumeRepository.findById(resumeId)` 时，由于事务隔离性（默认 Read Committed），它读取不到主线程尚未提交的 `resumeId=16` 的记录。
    *   结果：`Resume not found: 16`。

3.  **为什么第一次成功了？**
    *   这是一种竞态条件 (Race Condition)。第一次可能主线程事务提交得快一点，或者消费者启动稍微慢了一点点，刚好错开了。第二次运气不好，消费者跑得太快了。

### 解决方案

要解决这个问题，必须确保**消息发送发生在事务提交之后**。

我建议采用 **Spring 的事务同步机制 (TransactionSynchronization)**，将 Redis 消息发送动作注册为事务提交后的回调。

**具体修改计划**：
1.  修改 `ResumeService.java`。
2.  使用 `TransactionSynchronizationManager.registerSynchronization`。
3.  在 `afterCommit` 回调中执行 `redisService.sendStreamMessage`。

这样可以保证只有当数据库确实有了这条记录后，消费者才会收到消息去处理。