package interview.guide.common.config;

import com.alibaba.cloud.ai.dashscope.chat.DashScopeChatModel;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.openai.OpenAiChatModel;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class AiConfig {

    // Aliyun/DashScope ChatClient (Auto-configured by spring-ai-alibaba-starter-dashscope)
    @Bean(name = "aliyunChatClient")
    public ChatClient aliyunChatClient(DashScopeChatModel dashScopeChatModel) {
        return ChatClient.builder(dashScopeChatModel).build();
    }

    // DeepSeek ChatClient (Auto-configured by spring-ai-starter-model-openai using spring.ai.openai properties)
    @Bean(name = "deepseekChatClient")
    public ChatClient deepseekChatClient(OpenAiChatModel openAiChatModel) {
        return ChatClient.builder(openAiChatModel).build();
    }
}
