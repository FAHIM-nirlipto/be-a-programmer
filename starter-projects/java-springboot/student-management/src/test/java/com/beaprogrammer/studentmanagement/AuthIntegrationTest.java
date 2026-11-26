package com.beaprogrammer.studentmanagement;

import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.emptyString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Login, registration, and the 401 / 403 rules. */
class AuthIntegrationTest extends IntegrationTestBase {

    @Test
    void loginWithSeededAdminReturnsBearerToken() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("username", "admin", "password", "admin12345"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken", not(emptyString())))
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.expiresIn").value(3600));
    }

    /**
     * The React client reads the roles straight from the token payload (the middle part of the JWT)
     * to decide whether to show admin buttons, so the claim is part of our contract.
     */
    @Test
    void tokenPayloadContainsRolesClaim() throws Exception {
        assertThat(rolesInToken(adminToken())).containsExactly("ROLE_ADMIN");
        assertThat(rolesInToken(userToken())).containsExactly("ROLE_USER");
    }

    private List<String> rolesInToken(String bearerHeader) throws Exception {
        String token = bearerHeader.substring("Bearer ".length());
        String payloadJson = new String(Base64.getUrlDecoder().decode(token.split("\\.")[1]), StandardCharsets.UTF_8);
        JsonNode payload = objectMapper.readTree(payloadJson);
        assertThat(payload.get("sub").asText()).isNotBlank();
        assertThat(payload.get("exp").asLong() - payload.get("iat").asLong()).isEqualTo(3600); // matches expiresIn
        List<String> roles = new ArrayList<>();
        payload.get("roles").forEach(r -> roles.add(r.asText()));
        return roles;
    }

    @Test
    void loginWithWrongPasswordReturns401InContractFormat() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("username", "admin", "password", "wrong-password"))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.error").value("Unauthorized"))
                .andExpect(jsonPath("$.message").value("Invalid username or password"))
                .andExpect(jsonPath("$.path").value("/api/auth/login"))
                .andExpect(jsonPath("$.fieldErrors").doesNotExist());
    }

    @Test
    void registerCreatesUserThatCanLogInAndDuplicateIs409() throws Exception {
        var body = Map.of("username", "newbie", "password", "password123");

        mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(json(body)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.username").value("newbie"))
                .andExpect(jsonPath("$.password").doesNotExist());

        bearer("newbie", "password123"); // asserts 200 inside

        mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(json(body)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));
    }

    @Test
    void registerWithShortPasswordIs400() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("username", "shorty", "password", "1234567"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.fieldErrors.password").exists());
    }

    @Test
    void requestWithoutTokenIs401() throws Exception {
        mockMvc.perform(get("/api/students"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.error").value("Unauthorized"))
                .andExpect(jsonPath("$.path").value("/api/students"));
    }

    @Test
    void requestWithInvalidTokenIs401() throws Exception {
        mockMvc.perform(get("/api/courses").header("Authorization", "Bearer not.a.real-token"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid or expired token"));
    }

    @Test
    void normalUserCanReadButNotWrite() throws Exception {
        String token = userToken();

        mockMvc.perform(get("/api/students").header("Authorization", token))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/students")
                        .header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(studentBody("Ayesha", "Khan", "ayesha@example.org"))))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.error").value("Forbidden"));

        mockMvc.perform(post("/api/courses")
                        .header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("code", "X1", "title", "X", "credits", 1))))
                .andExpect(status().isForbidden());
    }

    @Test
    void swaggerDocsArePublic() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.info.title").value("Student Management API"));
    }
}
