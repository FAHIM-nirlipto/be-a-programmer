package com.beaprogrammer.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;

/** Typed view of the {@code app.*} configuration tree (see application.yml for documentation of every key). */
@Getter
@Setter
@ConfigurationProperties(prefix = "app")
public class AppProperties {

    private String contentRoot = "..";
    private Jwt jwt = new Jwt();
    private Cors cors = new Cors();
    private Seed seed = new Seed();
    private RateLimit rateLimit = new RateLimit();
    private Execution execution = new Execution();
    private Ai ai = new Ai();

    @Getter
    @Setter
    public static class Jwt {
        private String secret;
        private Duration ttl = Duration.ofDays(7);
        private String issuer = "be-a-programmer";
    }

    @Getter
    @Setter
    public static class Cors {
        private List<String> allowedOrigins = new ArrayList<>();
    }

    @Getter
    @Setter
    public static class Seed {
        private boolean enabled = true;
    }

    @Getter
    @Setter
    public static class RateLimit {
        private int loginPerMinute = 10;
        private int registerPerMinute = 5;
        private int runsPerMinute = 30;
        private int mentorPerMinute = 20;
    }

    @Getter
    @Setter
    public static class Execution {
        private String mode = "local";
        private String javaHome = "";
        private String pythonCommand = "";
        private String nodeCommand = "node";
        private String gccCommand = "gcc";
        private String gppCommand = "g++";
        private String goCommand = "go";
        private String phpCommand = "php";
        /** C, C++ and Go programs are native code with no in-process guard; local mode runs them only when allowed. */
        private boolean allowNativeLocal = false;
        private Duration runTimeout = Duration.ofSeconds(10);
        private Duration compileTimeout = Duration.ofSeconds(25);
        private int maxOutputBytes = 65536;
        private int maxSourceBytes = 200_000;
        private int maxConcurrent = 4;
        private int javaMaxHeapMb = 192;
        private boolean javaSecurityManager = true;
        private String workDir = "";
        private Docker docker = new Docker();
    }

    @Getter
    @Setter
    public static class Docker {
        private String command = "docker";
        private String javaImage = "eclipse-temurin:21-jdk";
        private String pythonImage = "python:3.12-slim";
        private String nodeImage = "node:22-slim";
        private String cImage = "gcc:14";
        private String goImage = "golang:1.23";
        private String phpImage = "php:8.3-cli";
        /** Compilers (gcc, go build) need more memory and threads than the program itself. */
        private int compileMemoryMb = 768;
        private int compilePidsLimit = 256;
        private int memoryMb = 256;
        private double cpus = 1.0;
        private int pidsLimit = 64;
    }

    @Getter
    @Setter
    public static class Ai {
        private String provider = "auto";
        private Duration timeout = Duration.ofSeconds(90);
        private Ollama ollama = new Ollama();
        private OpenAi openai = new OpenAi();
    }

    @Getter
    @Setter
    public static class Ollama {
        private String baseUrl = "http://localhost:11434";
        private String model = "";
    }

    @Getter
    @Setter
    public static class OpenAi {
        private String baseUrl = "https://api.openai.com/v1";
        private String apiKey = "";
        private String model = "gpt-4o-mini";
    }
}
