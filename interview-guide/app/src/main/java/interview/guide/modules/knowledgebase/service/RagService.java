package interview.guide.modules.knowledgebase.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
public class RagService {

    private final ChatClient chatClient;
    private final VectorStore vectorStore;

    public RagService(@org.springframework.beans.factory.annotation.Qualifier("aliyunChatClient") ChatClient chatClient, VectorStore vectorStore) {
        this.chatClient = chatClient;
        this.vectorStore = vectorStore;
    }

    public Flux<String> chat(String query) {
        log.info("Received RAG query: {}", query);

        // 1. Retrieve relevant documents
        // Retrieve top 3 most similar document chunks
        List<Document> similarDocuments = vectorStore.similaritySearch(
                SearchRequest.builder()
                        .query(query)
                        .topK(3)
                        .build()
        );
        
        log.info("Found {} relevant documents", similarDocuments.size());

        String context = similarDocuments.stream()
                .map(doc -> doc.getText())
                .collect(Collectors.joining("\n\n"));

        // 2. Construct Prompt
        String systemPrompt = """
                You are an intelligent assistant for an Interview Guide system.
                Use the following context to answer the user's question.
                If the context doesn't contain the answer, try to answer based on your general knowledge but mention that it's not from the knowledge base.
                
                Context:
                {context}
                """;
        
        // 3. Call AI with streaming
        return chatClient.prompt()
                .system(s -> s.text(systemPrompt).param("context", context))
                .user(query)
                .stream()
                .content();
    }
}
