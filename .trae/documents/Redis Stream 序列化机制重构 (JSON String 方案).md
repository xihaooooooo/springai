# Redis Stream 反序列化问题修复方案

## 问题根源
错误日志显示 `ConversionFailedException: Failed to convert from type [ByteMapBackedRecord] to type [java.util.Map]`.
这表明 Spring Data Redis 默认的 Stream 消息转换器在处理泛型类型擦除时遇到了问题，或者 `ByteMapBackedRecord` 无法直接被强转为 `Map`。

## 解决方案
### 1. 修改 Consumer 签名
将 `ResumeAnalysisConsumer` 的泛型参数进一步简化，或者显式处理 `MapRecord` 类型。
最稳妥的方式是使用 `ObjectRecord<String, String>`，将 payload 作为 JSON 字符串传输，然后在 Consumer 内部自行反序列化。这能最大程度避免 Redis 序列化器的“魔法”带来的类型转换问题。

### 2. 实施步骤
#### 步骤 1: 修改消息发送端 (Producer)
- 修改 `RedisService.sendStreamMessage`：不再直接发送 Map，而是将 Map 转换为 JSON String 发送。

#### 步骤 2: 修改消息接收端 (Consumer)
- 修改 `ResumeAnalysisConsumer` 实现 `StreamListener<String, ObjectRecord<String, String>>`。
- 在 `onMessage` 中使用 Jackson (`ObjectMapper`) 将 JSON String 反序列化为 Map。

#### 步骤 3: 修改配置 (Config)
- 更新 `RedisStreamConfig`，将 `targetType` 设置为 `String.class`。

## 替代方案 (更简单)
如果我们坚持使用 `Map`，需要确保 `StreamMessageListenerContainer` 使用了正确的 `HashMapper`。
但鉴于之前的 `ObjectHashMapper` 配置仍然报错，**转为 JSON String 传输是最健壮的方案**。

## 详细计划
1.  **Refactor RedisService**: Update `sendStreamMessage` to serialize data to JSON string using Jackson.
2.  **Refactor ResumeAnalysisConsumer**: Update to accept `ObjectRecord<String, String>`, parse JSON string back to Map.
3.  **Refactor RedisStreamConfig**: Update container options to use `targetType(String.class)`.

这将彻底解决类型转换和类加载器相关的异常。