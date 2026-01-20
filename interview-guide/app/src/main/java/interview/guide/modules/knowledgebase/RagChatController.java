package interview.guide.modules.knowledgebase;

import interview.guide.common.result.Result;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.MediaType;
import reactor.core.publisher.Flux;

@RestController
@RequestMapping("/api/rag")
public class RagChatController {

    @PostMapping(value = "/chat", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<String> chat(@RequestBody String query) {
        return Flux.just("Answer part 1", "Answer part 2");
    }
}
