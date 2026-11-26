package com.beaprogrammer.support;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.util.Map;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;

/** Boots the whole application (in-memory H2, real curriculum, real runners) and offers JSON helpers. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public abstract class IntegrationTestBase {

    @Autowired
    protected MockMvc mvc;

    @Autowired
    protected ObjectMapper mapper;

    /** Registers a fresh learner and returns their bearer token. */
    protected String newLearner() throws Exception {
        String name = "u" + UUID.randomUUID().toString().substring(0, 8);
        JsonNode res = json(mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of("username", name, "email", name + "@example.org",
                        "password", "password123")))).andReturn());
        return res.get("accessToken").asText();
    }

    protected MockHttpServletRequestBuilder auth(MockHttpServletRequestBuilder b, String token) {
        return b.header("Authorization", "Bearer " + token);
    }

    protected JsonNode getJson(String url, String token) throws Exception {
        return json(mvc.perform(auth(get(url), token)).andReturn());
    }

    protected JsonNode postJson(String url, Object body, String token) throws Exception {
        return json(mvc.perform(auth(post(url), token).contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(body))).andReturn());
    }

    protected JsonNode putJson(String url, Object body, String token) throws Exception {
        return json(mvc.perform(auth(put(url), token).contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(body))).andReturn());
    }

    protected JsonNode json(MvcResult r) throws Exception {
        String s = r.getResponse().getContentAsString();
        if (r.getResponse().getStatus() >= 400) {
            throw new AssertionError("HTTP " + r.getResponse().getStatus() + ": " + s);
        }
        return s.isBlank() ? mapper.nullNode() : mapper.readTree(s);
    }
}
