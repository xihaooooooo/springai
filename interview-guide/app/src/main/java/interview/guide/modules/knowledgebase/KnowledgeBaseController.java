package interview.guide.modules.knowledgebase;

import interview.guide.common.result.Result;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/knowledge-base")
public class KnowledgeBaseController {

    @PostMapping("/upload")
    public Result<String> uploadDocument(@RequestParam("file") MultipartFile file) {
        return Result.success("Document uploaded");
    }
}
