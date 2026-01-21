package interview.guide.modules.knowledgebase.service;

import interview.guide.infrastructure.file.FileStorageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.tika.metadata.Metadata;
import org.apache.tika.parser.AutoDetectParser;
import org.apache.tika.parser.ParseContext;
import org.apache.tika.sax.BodyContentHandler;
import org.springframework.ai.document.Document;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.util.Collections;
import java.util.List;
import java.util.Map;

@Service
@Slf4j
@RequiredArgsConstructor
public class KnowledgeBaseService {

    private final VectorStore vectorStore;
    private final FileStorageService fileStorageService;

    public void processDocument(MultipartFile file) {
        try {
            // 1. Upload file
            String filePath = fileStorageService.upload(file);
            log.info("File uploaded to: {}", filePath);

            // 2. Parse content using Tika
            String content;
            try (InputStream inputStream = file.getInputStream()) {
                content = parseContent(inputStream);
            }

            if (content == null || content.trim().isEmpty()) {
                log.warn("Parsed content is empty for file: {}", file.getOriginalFilename());
                throw new RuntimeException("Parsed content is empty");
            }
            log.info("Parsed content length: {} chars", content.length());

            // 3. Create Document
            Document document = new Document(content, Map.of(
                    "source", filePath,
                    "filename", file.getOriginalFilename() != null ? file.getOriginalFilename() : "unknown"
            ));

            // 4. Split document
            // Default: chunkSize=800, minChunkSizeChars=350, minChunkLengthToEmbed=5, maxNumChunks=10000, keepSeparator=true
            TokenTextSplitter splitter = new TokenTextSplitter();
            List<Document> splitDocuments = splitter.apply(Collections.singletonList(document));

            if (splitDocuments.isEmpty()) {
                log.warn("No documents generated after splitting. Content might be too short or filtered out.");
                return;
            }

            // 5. Store in VectorStore
            vectorStore.add(splitDocuments);
            log.info("Stored {} document chunks to VectorStore", splitDocuments.size());

        } catch (Exception e) {
            log.error("Failed to process document", e);
            throw new RuntimeException("Document processing failed", e);
        }
    }

    private String parseContent(InputStream inputStream) throws Exception {
        AutoDetectParser parser = new AutoDetectParser();
        // Set write limit to -1 (unlimited) to avoid exceptions on large files
        BodyContentHandler handler = new BodyContentHandler(-1);
        Metadata metadata = new Metadata();
        parser.parse(inputStream, handler, metadata, new ParseContext());
        return handler.toString();
    }
}
