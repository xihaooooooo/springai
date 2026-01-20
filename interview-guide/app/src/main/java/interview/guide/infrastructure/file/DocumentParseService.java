package interview.guide.infrastructure.file;

import org.apache.tika.Tika;
import org.springframework.stereotype.Service;

import java.io.InputStream;

@Service
public class DocumentParseService {

    private final Tika tika = new Tika();

    public String parse(InputStream inputStream) {
        try {
            return tika.parseToString(inputStream);
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse document", e);
        }
    }
}
