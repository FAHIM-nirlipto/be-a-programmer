package com.beaprogrammer.mentor;

import com.beaprogrammer.config.AppProperties;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;

/** Local models through Ollama's HTTP API (POST /api/chat, stream=false). No data leaves the machine. */
@Component
public class OllamaProvider implements AiProvider {

    private final AppProperties.Ai cfg;
    private final ObjectMapper mapper;
    private final HttpClient http;

    public OllamaProvider(AppProperties props, ObjectMapper mapper) {
        this.cfg = props.getAi();
        this.mapper = mapper;
        this.http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build();
    }

    @Override
    public String label() {
        return "ollama:" + cfg.getOllama().getModel();
    }

    @Override
    public boolean configured() {
        return cfg.getOllama().getModel() != null && !cfg.getOllama().getModel().isBlank();
    }

    @Override
    public boolean reachable() {
        if (!configured()) {
            return false;
        }
        try {
            HttpResponse<Void> r = http.send(HttpRequest.newBuilder(URI.create(base() + "/api/tags"))
                    .timeout(Duration.ofSeconds(3)).GET().build(), HttpResponse.BodyHandlers.discarding());
            return r.statusCode() == 200;
        } catch (Exception e) {
            if (e instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }
            return false;
        }
    }

    @Override
    public String chat(String systemPrompt, List<ChatMessage> messages) {
        try {
            ObjectNode body = mapper.createObjectNode();
            body.put("model", cfg.getOllama().getModel());
            body.put("stream", false);
            ArrayNode msgs = body.putArray("messages");
            msgs.addObject().put("role", "system").put("content", systemPrompt);
            messages.forEach(m -> msgs.addObject().put("role", m.role()).put("content", m.content()));
            body.putObject("options").put("temperature", 0.3);
            HttpResponse<String> r = http.send(HttpRequest.newBuilder(URI.create(base() + "/api/chat"))
                    .timeout(cfg.getTimeout()).header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(mapper.writeValueAsString(body))).build(),
                    HttpResponse.BodyHandlers.ofString());
            if (r.statusCode() != 200) {
                throw new AiUnavailableException("Ollama answered HTTP " + r.statusCode(), null);
            }
            JsonNode n = mapper.readTree(r.body());
            String content = n.path("message").path("content").asText("");
            if (content.isBlank()) {
                throw new AiUnavailableException("Ollama returned an empty answer", null);
            }
            return content;
        } catch (AiUnavailableException e) {
            throw e;
        } catch (Exception e) {
            if (e instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }
            throw new AiUnavailableException("Ollama is not reachable at " + base(), e);
        }
    }

    private String base() {
        String b = cfg.getOllama().getBaseUrl();
        return b.endsWith("/") ? b.substring(0, b.length() - 1) : b;
    }
}
