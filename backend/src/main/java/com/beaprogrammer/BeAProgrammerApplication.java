package com.beaprogrammer;

import com.beaprogrammer.config.AppProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.annotation.EnableScheduling;

import java.time.Clock;

@SpringBootApplication
@EnableScheduling
@EnableConfigurationProperties(AppProperties.class)
public class BeAProgrammerApplication {

    public static void main(String[] args) {
        SpringApplication.run(BeAProgrammerApplication.class, args);
    }

    /** All "now" calculations go through this clock so tests can control time. */
    @Bean
    public Clock clock() {
        return Clock.systemUTC();
    }
}
