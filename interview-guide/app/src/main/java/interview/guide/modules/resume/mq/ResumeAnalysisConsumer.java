package interview.guide.modules.resume.mq;

import com.fasterxml.jackson.databind.ObjectMapper;
import interview.guide.infrastructure.file.DocumentParseService;
import interview.guide.infrastructure.file.FileStorageService;
import interview.guide.modules.resume.model.Resume;
import interview.guide.modules.resume.model.ResumeStatus;
import interview.guide.modules.resume.repository.ResumeRepository;
import interview.guide.modules.resume.service.ResumeGradingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.connection.stream.ObjectRecord;
import org.springframework.data.redis.stream.StreamListener;
import org.springframework.stereotype.Component;

import java.io.InputStream;
import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class ResumeAnalysisConsumer implements StreamListener<String, ObjectRecord<String, String>> {

    private final ResumeRepository resumeRepository;
    private final DocumentParseService documentParseService;
    private final ResumeGradingService resumeGradingService;
    private final FileStorageService fileStorageService;
    private final ObjectMapper objectMapper;

    @Override
    public void onMessage(ObjectRecord<String, String> message) {
        String messageId = message.getId().getValue();
        String jsonBody = message.getValue();
        
        log.info("Received resume analysis task. MsgId: {}, Body: {}", messageId, jsonBody);
        
        try {
            Map<String, Object> body = objectMapper.readValue(jsonBody, Map.class);
            Object resumeIdObj = body.get("resumeId");
            if (resumeIdObj == null) {
                log.warn("Invalid message body: missing resumeId");
                return;
            }
            
            Long resumeId = Long.parseLong(resumeIdObj.toString());
            processResume(resumeId);
            
        } catch (Exception e) {
            log.error("Error processing resume analysis task", e);
        }
    }

    private void processResume(Long resumeId) {
        Resume resume = resumeRepository.findById(resumeId).orElse(null);
        if (resume == null) {
            log.warn("Resume not found: {}", resumeId);
            return;
        }

        try {
            log.info("Starting async analysis for resume: {}", resumeId);
            // 更新状态为处理中
            resume.setStatus(ResumeStatus.PROCESSING);
            resumeRepository.save(resume);

            // 1. 解析内容 (如果缺失)
            String content = resume.getContent();
            if (content == null || content.isEmpty()) {
                // 从存储中下载文件
                try (InputStream inputStream = fileStorageService.download(resume.getFileUrl())) {
                    if (inputStream == null) {
                        throw new RuntimeException("File not found in storage: " + resume.getFileUrl());
                    }
                    content = documentParseService.parse(inputStream);
                    resume.setContent(content);
                }
            }
            
            // 2. AI 分析 (流式处理并定期更新)
            StringBuilder fullContent = new StringBuilder();
            long[] lastUpdateTime = {System.currentTimeMillis()};
            
            resumeGradingService.analyzeStream(content)
                .doOnNext(token -> {
                    fullContent.append(token);
                    // 每 1 秒或每 50 个 token 更新一次数据库
                    long currentTime = System.currentTimeMillis();
                    if (currentTime - lastUpdateTime[0] > 1000) {
                        resume.setAnalysisResult(fullContent.toString());
                        resumeRepository.save(resume);
                        lastUpdateTime[0] = currentTime;
                    }
                })
                .blockLast(); // 等待完成
            
            // 最终更新
            resume.setAnalysisResult(fullContent.toString());
            
            // 3. 标记为已完成
            resume.setStatus(ResumeStatus.COMPLETED);
            resumeRepository.save(resume);
            
            log.info("Async analysis completed for resume: {}", resumeId);

        } catch (Exception e) {
            log.error("Failed to analyze resume: " + resumeId, e);
            resume.setStatus(ResumeStatus.FAILED);
            resumeRepository.save(resume);
        }
    }
}
