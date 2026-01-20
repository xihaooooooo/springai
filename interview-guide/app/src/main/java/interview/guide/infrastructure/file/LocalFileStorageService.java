package interview.guide.infrastructure.file;

import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class LocalFileStorageService implements FileStorageService {

    private final Path uploadDir = Paths.get("uploads");

    @PostConstruct
    public void init() {
        try {
            Files.createDirectories(uploadDir);
        } catch (IOException e) {
            throw new RuntimeException("Could not create upload directory", e);
        }
    }

    @Override
    public String upload(MultipartFile file) {
        try {
            String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
            Path targetLocation = uploadDir.resolve(fileName);
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);
            return fileName;
        } catch (IOException e) {
            throw new RuntimeException("Could not store file", e);
        }
    }

    @Override
    public String upload(String key, InputStream inputStream, long contentLength) {
        try {
            Path targetLocation = uploadDir.resolve(key);
            Files.copy(inputStream, targetLocation, StandardCopyOption.REPLACE_EXISTING);
            return key;
        } catch (IOException e) {
            throw new RuntimeException("Could not store file stream", e);
        }
    }

    @Override
    public InputStream download(String key) {
        try {
            Path filePath = uploadDir.resolve(key);
            return Files.newInputStream(filePath);
        } catch (IOException e) {
            throw new RuntimeException("Could not read file: " + key, e);
        }
    }
}
