package interview.guide.modules.resume;

import interview.guide.common.result.Result;
import interview.guide.modules.resume.model.Resume;
import interview.guide.modules.resume.service.ResumeService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/resume")
@RequiredArgsConstructor
public class ResumeController {

    private final ResumeService resumeService;

    @PostMapping("/upload")
    public Result<Long> uploadResume(@RequestParam("file") MultipartFile file) {
        Long resumeId = resumeService.uploadAndAnalyze(file);
        return Result.success(resumeId);
    }

    @GetMapping("/{id}")
    public Result<Resume> getResume(@PathVariable Long id) {
        return Result.success(resumeService.getResume(id));
    }
}
