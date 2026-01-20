package interview.guide.infrastructure.file;

import org.springframework.web.multipart.MultipartFile;
import java.io.InputStream;

public interface FileStorageService {
    String upload(MultipartFile file);
    String upload(String key, InputStream inputStream, long contentLength);
    InputStream download(String key);
}
