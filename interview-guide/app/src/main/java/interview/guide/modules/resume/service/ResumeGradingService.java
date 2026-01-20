package interview.guide.modules.resume.service;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.chat.prompt.PromptTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class ResumeGradingService {

    private final ChatClient chatClient;

    @Value("classpath:prompts/resume-analysis.st")
    private Resource resumeAnalysisPrompt;

    public ResumeGradingService(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    public String analyze(String resumeContent) {
        try {
            System.out.println("Sending request to AI model...");
            PromptTemplate promptTemplate = new PromptTemplate(resumeAnalysisPrompt);
            Prompt prompt = promptTemplate.create(Map.of("resume_content", resumeContent));
            String response = chatClient.prompt(prompt).call().content();
            System.out.println("AI Response received successfully.");
            return response;
        } catch (Exception e) {
            System.err.println("AI Error Details: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("AI Analysis failed: " + e.getMessage(), e);
        }
    }
}
