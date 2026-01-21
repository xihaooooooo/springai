package interview.guide.modules.resume.service;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.chat.prompt.PromptTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

import java.util.Map;

import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import reactor.core.publisher.Flux;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ResumeGradingService {

    private final ChatClient chatClient;
    private final VectorStore vectorStore;

    @Value("classpath:prompts/resume-analysis.st")
    private Resource resumeAnalysisPrompt;

    public ResumeGradingService(@org.springframework.beans.factory.annotation.Qualifier("deepseekChatClient") ChatClient chatClient, VectorStore vectorStore) {
        this.chatClient = chatClient;
        this.vectorStore = vectorStore;
    }

    public String analyze(String resumeContent) {
        // ... (保持不变，如果需要也可以同步修改，但我们主要关注流式)
        // 为了保持一致性，建议也加上 RAG，但目前重点在 analyzeStream
        return analyzeWithRag(resumeContent, false).blockLast();
    }

    public Flux<String> analyzeStream(String resumeContent) {
        return analyzeWithRag(resumeContent, true);
    }

    private Flux<String> analyzeWithRag(String resumeContent, boolean streaming) {
        try {
            // 1. Extract keywords/summary from resume to query vector store (Simplified: use first 500 chars)
            // In a real app, we might ask AI to extract "Job Intentions" or "Key Skills" first.
            String query = resumeContent.length() > 500 ? resumeContent.substring(0, 500) : resumeContent;
            
            System.out.println("Searching knowledge base for relevant context...");
            List<Document> similarDocuments = vectorStore.similaritySearch(
                    SearchRequest.builder()
                            .query(query)
                            .topK(3)
                            .build()
            );
            
            String context = similarDocuments.isEmpty() 
                ? "No specific knowledge base context found." 
                : similarDocuments.stream()
                    .map(Document::getText)
                    .collect(Collectors.joining("\n\n"));
            
            System.out.println("Found " + similarDocuments.size() + " relevant documents.");

            PromptTemplate promptTemplate = new PromptTemplate(resumeAnalysisPrompt);
            Prompt prompt = promptTemplate.create(Map.of(
                "resume_content", resumeContent,
                "knowledge_context", context
            ));

            if (streaming) {
                System.out.println("Sending streaming request to AI model with RAG...");
                return chatClient.prompt(prompt).stream().content();
            } else {
                System.out.println("Sending request to AI model with RAG...");
                String response = chatClient.prompt(prompt).call().content();
                return Flux.just(response);
            }
        } catch (Exception e) {
            throw new RuntimeException("AI Analysis failed: " + e.getMessage(), e);
        }
    }
}
