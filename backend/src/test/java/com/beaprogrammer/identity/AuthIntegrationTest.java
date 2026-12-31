package com.beaprogrammer.identity;

import com.beaprogrammer.support.IntegrationTestBase;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AuthIntegrationTest extends IntegrationTestBase {

    @Test
    void registerLoginAndReadProfile() throws Exception {
        String token = newLearner();
        var me = getJson("/api/me", token);
        assertThat(me.at("/user/role").asText()).isEqualTo("LEARNER");
        assertThat(me.at("/profile/onboarded").asBoolean()).isFalse();
        // password is never returned
        assertThat(me.toString()).doesNotContain("password");
    }

    @Test
    void wrongPasswordIs401AndDuplicateUsernameIs400() throws Exception {
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of("username", "dupe_user", "email", "dupe@example.org", "password", "password123"))))
                .andExpect(status().isCreated());
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of("username", "dupe_user", "email", "other@example.org", "password", "password123"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.fields.username").exists());
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of("username", "dupe_user", "password", "wrong-password"))))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shortPasswordIsRejected() throws Exception {
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of("username", "shorty", "email", "s@example.org", "password", "123"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.fields.password").exists());
    }

    @Test
    void protectedEndpointsNeedATokenAndAdminNeedsTheRole() throws Exception {
        mvc.perform(get("/api/dashboard")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/dashboard").header("Authorization", "Bearer not-a-jwt")).andExpect(status().isUnauthorized());
        String token = newLearner();
        mvc.perform(get("/api/admin/stats").header("Authorization", "Bearer " + token)).andExpect(status().isForbidden());
        // the public catalogue works without signing in
        mvc.perform(get("/api/tracks")).andExpect(status().isOk());
        mvc.perform(get("/api/curriculum/coverage")).andExpect(status().isOk());
    }

    @Test
    void onboardingRejectsUnknownTracksAndSavesValidAnswers() throws Exception {
        String token = newLearner();
        mvc.perform(auth(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put("/api/me/profile"), token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("careerTrack", "astrology"))))
                .andExpect(status().isBadRequest());
        var me = putJson("/api/me/profile", Map.of("careerTrack", "java", "experienceLevel", "NONE", "dailyMinutes", 90,
                "language", "bn", "onboarded", true), token);
        assertThat(me.at("/profile/careerTrack").asText()).isEqualTo("java");
        assertThat(me.at("/profile/language").asText()).isEqualTo("bn");
        assertThat(me.at("/profile/onboarded").asBoolean()).isTrue();
    }

    @Test
    void passwordChangeNeedsTheCurrentPassword() throws Exception {
        String token = newLearner();
        String username = getJson("/api/me", token).at("/user/username").asText();
        mvc.perform(auth(post("/api/me/password"), token).contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("currentPassword", "not-this-one", "newPassword", "new-password-1"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.fields.currentPassword").exists());
        mvc.perform(auth(post("/api/me/password"), token).contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("currentPassword", "password123", "newPassword", "short"))))
                .andExpect(status().isBadRequest());
        mvc.perform(auth(post("/api/me/password"), token).contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("currentPassword", "password123", "newPassword", "new-password-1"))))
                .andExpect(status().isNoContent());
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("username", username, "password", "password123"))))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("username", username, "password", "new-password-1"))))
                .andExpect(status().isOk());
    }
}
