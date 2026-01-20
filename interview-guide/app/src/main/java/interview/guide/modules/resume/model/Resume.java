package interview.guide.modules.resume.model;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "resumes")
public class Resume {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String fileName;
    
    private String fileUrl;
    
    @Column(columnDefinition = "TEXT")
    private String content; // Parsed text content

    @Column(columnDefinition = "TEXT")
    private String analysisResult; // AI Analysis result (Markdown/JSON)

    @Enumerated(EnumType.STRING)
    private ResumeStatus status = ResumeStatus.PENDING;

    private String jobIntention; // Optional: Job intention for better analysis

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
