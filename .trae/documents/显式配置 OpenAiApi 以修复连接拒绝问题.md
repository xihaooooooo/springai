# AI 调用连接被拒绝 (Connection Refused) 修复计划

## 问题分析
在解决了文件解析问题后，最新的日志显示 `java.net.ConnectException: Connection refused`。
堆栈跟踪显示 `HttpURLConnection.plainConnect`，这通常意味着：
1.  **无法连接到目标主机**: 可能是网络问题或 URL 错误。
2.  **配置未生效**: Spring AI 可能默认连接到了 `api.openai.com` (在国内被墙会导致连接重置/超时，但有时也会报 refused) 或错误的地址。
3.  **HTTP/HTTPS 混淆**: 虽然配置了 HTTPS，但底层似乎在使用 HTTP 连接（可能是代理设置导致的）。

鉴于 `application.yml` 中已配置 `https://api.deepseek.com`，但仍报错，我怀疑是 **Spring AI 自动配置未正确应用 base-url**，或者 DeepSeek 需要 `/v1` 后缀。

## 解决方案
我们将显式配置 `OpenAiApi` 和 `ChatClient`，以确保 Base URL 和 API Key 被正确加载。

### 1. 修改 `application.yml`
- 将 `base-url` 修改为 `https://api.deepseek.com` (保持不变，DeepSeek 官方推荐) 或尝试添加 `/v1`。为了保险，我们将通过 Java Config 显式设置。

### 2. 创建 `AiConfig` 配置类
- 显式创建 `OpenAiApi` Bean，硬编码或通过 `@Value` 注入 URL 和 Key。
- 显式创建 `OpenAiChatClient` Bean。
- 这样可以排除自动配置（AutoConfiguration）可能存在的 Bug 或优先级问题。

### 3. 增强日志
- 在 `ResumeGradingService` 中打印实际使用的 API 地址（如果可能），以便调试。

## 实施步骤
1.  创建 `interview.guide.common.config.AiConfig`。
2.  在其中手动构建 `OpenAiApi`，明确指定 `baseUrl` 为 `https://api.deepseek.com`。
3.  重启应用并验证。