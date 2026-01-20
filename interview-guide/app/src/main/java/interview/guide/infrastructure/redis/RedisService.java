package interview.guide.infrastructure.redis;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.connection.stream.ObjectRecord;
import org.springframework.data.redis.connection.stream.RecordId;
import org.springframework.data.redis.connection.stream.StreamRecords;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
public class RedisService {
    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;

    public void set(String key, String value, long timeout, TimeUnit unit) {
        redisTemplate.opsForValue().set(key, value, timeout, unit);
    }

    public String get(String key) {
        return redisTemplate.opsForValue().get(key);
    }

    public String sendStreamMessage(String streamKey, Map<String, Object> data) {
        try {
            String jsonValue = objectMapper.writeValueAsString(data);
            ObjectRecord<String, String> record = StreamRecords.newRecord()
                    .ofObject(jsonValue)
                    .withStreamKey(streamKey);
            
            RecordId recordId = redisTemplate.opsForStream().add(record);
            return recordId != null ? recordId.getValue() : null;
        } catch (Exception e) {
            throw new RuntimeException("Failed to serialize stream message", e);
        }
    }
    
    public void createGroup(String streamKey, String groupName) {
        try {
            redisTemplate.opsForStream().createGroup(streamKey, groupName);
        } catch (Exception e) {
            // Group might already exist, ignore
        }
    }
}
