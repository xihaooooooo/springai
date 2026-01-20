package interview.guide.common.config;

import interview.guide.modules.resume.mq.ResumeAnalysisConsumer;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.connection.stream.Consumer;
import org.springframework.data.redis.connection.stream.ObjectRecord;
import org.springframework.data.redis.connection.stream.ReadOffset;
import org.springframework.data.redis.connection.stream.StreamOffset;
import org.springframework.data.redis.stream.StreamMessageListenerContainer;
import org.springframework.data.redis.stream.Subscription;

import java.time.Duration;
import java.util.Map;

@Slf4j
@Configuration
public class RedisStreamConfig {

    public static final String STREAM_KEY_RESUME_ANALYSIS = "stream:resume:analysis";
    public static final String CONSUMER_GROUP_RESUME = "group:resume:analysis";
    public static final String CONSUMER_NAME = "worker-1";

    @Bean
    public Subscription resumeAnalysisSubscription(RedisConnectionFactory connectionFactory,
                                                   ResumeAnalysisConsumer consumer) {
        
        createStreamGroup(connectionFactory, STREAM_KEY_RESUME_ANALYSIS, CONSUMER_GROUP_RESUME);

        StreamMessageListenerContainer.StreamMessageListenerContainerOptions<String, ObjectRecord<String, String>> options =
                StreamMessageListenerContainer.StreamMessageListenerContainerOptions.builder()
                        .pollTimeout(Duration.ofSeconds(1))
                        .targetType(String.class)
                        .build();

        StreamMessageListenerContainer<String, ObjectRecord<String, String>> container =
                StreamMessageListenerContainer.create(connectionFactory, options);

        Subscription subscription = container.receive(
                Consumer.from(CONSUMER_GROUP_RESUME, CONSUMER_NAME),
                StreamOffset.create(STREAM_KEY_RESUME_ANALYSIS, ReadOffset.lastConsumed()),
                consumer);

        container.start();
        return subscription;
    }

    private void createStreamGroup(RedisConnectionFactory connectionFactory, String streamKey, String groupName) {
        try {
            connectionFactory.getConnection().streamCommands()
                    .xGroupCreate(streamKey.getBytes(), groupName, ReadOffset.from("0-0"), true);
        } catch (Exception e) {
            // Group already exists, ignore
        }
    }
}
