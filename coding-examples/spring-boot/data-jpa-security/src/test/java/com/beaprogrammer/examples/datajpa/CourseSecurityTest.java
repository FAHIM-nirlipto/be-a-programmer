package com.beaprogrammer.examples.datajpa;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;

/**
 * The whole app with real security rules, called through MockMvc (no network port).
 * The two courses come from DemoCourses. @Transactional rolls back each test's changes.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class CourseSecurityTest {

    private static final RequestPostProcessor USER = httpBasic("demo-user", "demo-user-password");
    private static final RequestPostProcessor ADMIN = httpBasic("demo-admin", "demo-admin-password");
    private static final String NEW_COURSE = """
            {"code": "GIT-1", "title": "Git Basics", "level": "BEGINNER", "lessons": ["Commit", "Branch"]}
            """;

    @Autowired
    MockMvc mvc;

    @Test
    void anyoneCanRead_200() throws Exception {
        mvc.perform(get("/api/courses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].code").value("JAVA-1"))
                .andExpect(jsonPath("$[0].lessons.length()").value(3));
    }

    @Test
    void writingWithoutLogin_401() throws Exception {
        mvc.perform(post("/api/courses").contentType(MediaType.APPLICATION_JSON).content(NEW_COURSE))
                .andExpect(status().isUnauthorized())
                .andExpect(header().exists("WWW-Authenticate"));
    }

    @Test
    void wrongPassword_401() throws Exception {
        mvc.perform(delete("/api/courses/JAVA-1").with(httpBasic("demo-admin", "wrong")))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void normalUserCannotWrite_403() throws Exception {
        mvc.perform(post("/api/courses").with(USER).contentType(MediaType.APPLICATION_JSON).content(NEW_COURSE))
                .andExpect(status().isForbidden());
        mvc.perform(delete("/api/courses/JAVA-1").with(USER))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminCanCreate_201() throws Exception {
        mvc.perform(post("/api/courses").with(ADMIN).contentType(MediaType.APPLICATION_JSON).content(NEW_COURSE))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value("GIT-1"));
        mvc.perform(get("/api/courses/GIT-1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.lessons[1]").value("Branch"));
    }

    @Test
    void adminCanDelete_204() throws Exception {
        mvc.perform(delete("/api/courses/JAVA-1").with(ADMIN)).andExpect(status().isNoContent());
        mvc.perform(get("/api/courses/JAVA-1")).andExpect(status().isNotFound());
    }

    @Test
    void adminStillGetsValidationErrors_400_409() throws Exception {
        mvc.perform(post("/api/courses").with(ADMIN).contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/api/courses").with(ADMIN).contentType(MediaType.APPLICATION_JSON)
                        .content(NEW_COURSE.replace("GIT-1", "JAVA-1")))
                .andExpect(status().isConflict());
    }

    @Test
    void urlWithoutARuleIsClosed() throws Exception {
        mvc.perform(get("/api/secret")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/secret").with(ADMIN)).andExpect(status().isForbidden());
    }
}
