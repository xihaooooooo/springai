package interview.guide.common.config;

import com.alibaba.cloud.ai.dashscope.chat.DashScopeChatModel;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.openai.OpenAiChatModel;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class AiConfig {

    // 阿里云/DashScope ChatClient (由 spring-ai-alibaba-starter-dashscope 自动配置)
    @Bean(name = "aliyunChatClient")
    public ChatClient aliyunChatClient(DashScopeChatModel dashScopeChatModel) {
        return ChatClient.builder(dashScopeChatModel).build();
    }

    // DeepSeek ChatClient (由 spring-ai-starter-model-openai 使用 spring.ai.openai 属性自动配置)
    @Bean(name = "deepseekChatClient")
    public ChatClient deepseekChatClient(OpenAiChatModel openAiChatModel) {
        return ChatClient.builder(openAiChatModel).build();
    }
}
