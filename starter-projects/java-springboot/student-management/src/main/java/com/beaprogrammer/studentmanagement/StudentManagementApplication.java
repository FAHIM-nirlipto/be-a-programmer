package com.beaprogrammer.studentmanagement;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

/**
 * Entry point. {@code @SpringBootApplication} turns on component scanning for this package and all
 * sub-packages, so every {@code @RestController}, {@code @Service}, {@code @Repository} and
 * {@code @Configuration} below it is found and wired together automatically.
 */
@SpringBootApplication
@ConfigurationPropertiesScan // picks up @ConfigurationProperties records such as JwtProperties
public class StudentManagementApplication {

    public static void main(String[] args) {
        SpringApplication.run(StudentManagementApplication.class, args);
    }
}
