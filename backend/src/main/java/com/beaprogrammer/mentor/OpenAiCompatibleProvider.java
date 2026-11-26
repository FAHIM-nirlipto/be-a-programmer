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

/**
 * Any server that speaks the OpenAI Chat Completions protocol (POST {base}/chat/completions): OpenAI, Azure-style
 * gateways, LM Studio, vLLM, llama.cpp server, OpenRouter... The API key stays on the server - never in the browser.
 */
@Component
public class OpenAiCompatibleProvider implements AiProvider {

    private final AppProperties.Ai cfg;
    private final ObjectMapper mapper;
    private final HttpClient http;

    public OpenAiCompatibleProvider(AppProperties props, ObjectMapper mapper) {
        this.cfg = props.getAi();
        this.mapper = mapper;
        this.http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
    }

    @Override
    public String label() {
        return "openai-compatible:" + cfg.getOpenai().getModel();
    }

    @Override
    public boolean configured() {
        return cfg.getOpenai().getApiKey() != null && !cfg.getOpenai().getApiKey().isBlank();
    }

    @Override
    public boolean reachable() {
        return configured();   // probing a paid API would cost money; failures fall back at request time
    }

    @Override
    public String chat(String systemPrompt, List<ChatMessage> messages) {
        try {
            ObjectNode body = mapper.createObjectNode();
            body.put("model", cfg.getOpenai().getModel());
            body.put("temperature", 0.3);
            ArrayNode msgs = body.putArray("messages");
            msgs.addObject().put("role", "system").put("content", systemPrompt);
            messages.forEach(m -> msgs.addObject().put("role", m.role()).put("content", m.content()));
            String base = cfg.getOpenai().getBaseUrl().replaceAll("/+$", "");
            HttpResponse<String> r = http.send(HttpRequest.newBuilder(URI.create(base + "/chat/completions"))
                    .timeout(cfg.getTimeout())
                    .header("Content-Type", "application/json")
                    .header("Authorization", "Bearer " + cfg.getOpenai().getApiKey())
                    .POST(HttpRequest.BodyPublishers.ofString(mapper.writeValueAsString(body))).build(),
                    HttpResponse.BodyHandlers.ofString());
            if (r.statusCode() != 200) {
                // Do not echo the provider's body: it can contain account details.
                throw new AiUnavailableException("The AI API answered HTTP " + r.statusCode(), null);
            }
            JsonNode n = mapper.readTree(r.body());
            String content = n.path("choices").path(0).path("message").path("content").asText("");
            if (content.isBlank()) {
                throw new AiUnavailableException("The AI API returned an empty answer", null);
            }
            return content;
        } catch (AiUnavailableException e) {
            throw e;
        } catch (Exception e) {
            if (e instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }
            throw new AiUnavailableException("The AI API is not reachable", e);
        }
    }
}
