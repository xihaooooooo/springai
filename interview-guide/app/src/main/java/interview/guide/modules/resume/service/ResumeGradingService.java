package interview.guide.modules.resume.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.chat.prompt.PromptTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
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
@Slf4j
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
        // 使用同步阻塞模式进行分析
        return analyzeWithRag(resumeContent);
    }

    // 移除 analyzeStream 方法，不再支持流式

    private String analyzeWithRag(String resumeContent) {
        try {
            if (resumeContent == null || resumeContent.isEmpty()) {
                throw new IllegalArgumentException("Resume content cannot be empty");
            }

            // 1. 从简历中提取关键词/摘要以查询向量数据库
            // 资源管理优化：仅使用前 2000 字符进行 RAG 检索，避免过大内存占用
            String query = resumeContent.length() > 2000 ? resumeContent.substring(0, 2000) : resumeContent;
            
            // 性能优化：RAG 检索逻辑封装到可缓存的方法中
            String context = retrieveContext(query);

            PromptTemplate promptTemplate = new PromptTemplate(resumeAnalysisPrompt);
            Prompt prompt = promptTemplate.create(Map.of(
                "resume_content", resumeContent, // 完整内容传给 AI 进行分析
                "knowledge_context", context
            ));

            log.info("Sending synchronous request to AI model with RAG...");
            // 使用 call() 进行同步调用
            return chatClient.prompt(prompt).call().content();

        } catch (IllegalArgumentException e) {
            log.warn("Invalid input for resume analysis: {}", e.getMessage());
            throw e;
        } catch (Exception e) {
            log.error("AI Analysis failed unexpected", e);
            throw new RuntimeException("AI Analysis failed: " + e.getMessage(), e);
        }
    }

    // 性能优化：添加缓存注解，避免对相同内容的重复向量检索
    // 注意：需要在启动类开启 @EnableCaching
    @Cacheable(value = "resume_rag_context", key = "#query.hashCode()")
    public String retrieveContext(String query) {
        log.info("Searching knowledge base for relevant context (Query length: {})...", query.length());
        
        try {
            List<Document> similarDocuments = vectorStore.similaritySearch(
                    SearchRequest.builder()
                            .query(query)
                            .topK(3)
                            .build()
            );
            
            log.info("Found {} relevant documents.", similarDocuments.size());
            
            return similarDocuments.isEmpty() 
                ? "暂无相关知识库内容，请基于通用技术标准进行分析。" 
                : similarDocuments.stream()
                    .map(Document::getText)
                    .collect(Collectors.joining("\n\n"));
        } catch (Exception e) {
            log.error("Failed to retrieve context from VectorStore", e);
            // 降级处理：检索失败时不中断流程，返回空上下文提示
            return "知识库检索服务暂时不可用，请基于通用标准分析。";
        }
    }
}
