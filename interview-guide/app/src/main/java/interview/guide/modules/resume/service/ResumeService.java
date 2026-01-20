package interview.guide.modules.resume.service;

import interview.guide.common.config.RedisStreamConfig;
import interview.guide.infrastructure.file.DocumentParseService;
import interview.guide.infrastructure.file.FileStorageService;
import interview.guide.infrastructure.redis.RedisService;
import interview.guide.modules.resume.model.Resume;
import interview.guide.modules.resume.model.ResumeStatus;
import interview.guide.modules.resume.repository.ResumeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Service
@Slf4j
@RequiredArgsConstructor
public class ResumeService {

    private final FileStorageService fileStorageService;
    private final DocumentParseService documentParseService;
    private final ResumeGradingService resumeGradingService;
    private final ResumeRepository resumeRepository;
    private final RedisService redisService;

    @Transactional
    public Long uploadAndAnalyze(MultipartFile file) {
        log.info("Starting resume analysis for file: {}", file.getOriginalFilename());

        try {
            // 1. Upload file
            String fileUrl = fileStorageService.upload(file);
            
            // 2. Save initial record to DB (PENDING)
            Resume resume = new Resume();
            resume.setFileName(file.getOriginalFilename());
            resume.setFileUrl(fileUrl);
            resume.setStatus(ResumeStatus.PENDING);
            // Content will be parsed asynchronously
            
            Resume savedResume = resumeRepository.save(resume);
            
            // 3. Send message to Redis Stream AFTER transaction commit
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    redisService.sendStreamMessage(RedisStreamConfig.STREAM_KEY_RESUME_ANALYSIS, 
                            Map.of("resumeId", String.valueOf(savedResume.getId())));
                    log.info("Resume analysis task queued for resumeId: {}", savedResume.getId());
                }
            });
            
            return savedResume.getId();

        } catch (Exception e) {
            log.error("Error processing resume", e);
            throw new RuntimeException("Failed to process resume: " + e.getMessage(), e);
        }
    }

    public Resume getResume(Long id) {
        return resumeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Resume not found"));
    }
}
