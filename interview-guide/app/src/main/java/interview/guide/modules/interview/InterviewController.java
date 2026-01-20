package interview.guide.modules.interview;

import interview.guide.common.result.Result;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/interview")
public class InterviewController {

    @PostMapping("/start")
    public Result<String> startSession() {
        return Result.success("session-id");
    }

    @PostMapping("/{sessionId}/chat")
    public Result<String> chat(@PathVariable String sessionId, @RequestBody String message) {
        return Result.success("AI response");
    }
}
