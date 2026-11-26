package com.beaprogrammer.studentmanagement;

import com.beaprogrammer.studentmanagement.repository.CourseRepository;
import com.beaprogrammer.studentmanagement.repository.EnrollmentRepository;
import com.beaprogrammer.studentmanagement.repository.StudentRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Shared set-up for the integration tests.
 *
 * <p>{@code @SpringBootTest} starts the whole application (security, JPA, Flyway, H2 ...), and
 * {@code @AutoConfigureMockMvc} lets us send fake HTTP requests through the full filter chain
 * without opening a real network port. Spring caches the context, so it starts only once for all
 * test classes that share this configuration.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public abstract class IntegrationTestBase {

    @Autowired
    protected MockMvc mockMvc;

    @Autowired
    protected ObjectMapper objectMapper;

    @Autowired
    private EnrollmentRepository enrollmentRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private CourseRepository courseRepository;

    /** Each test starts with empty student/course tables (the seeded user accounts stay). */
    @BeforeEach
    void cleanDatabase() {
        enrollmentRepository.deleteAll();
        studentRepository.deleteAll();
        courseRepository.deleteAll();
    }

    protected String json(Object body) throws Exception {
        return objectMapper.writeValueAsString(body);
    }

    protected JsonNode readJson(MvcResult result) throws Exception {
        return objectMapper.readTree(result.getResponse().getContentAsString());
    }

    /** Logs in through the real endpoint and returns "Bearer <token>" for the Authorization header. */
    protected String bearer(String username, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("username", username, "password", password))))
                .andExpect(status().isOk())
                .andReturn();
        return "Bearer " + readJson(result).get("accessToken").asText();
    }

    protected String adminToken() throws Exception {
        return bearer("admin", "admin12345");
    }

    protected String userToken() throws Exception {
        return bearer("student", "student12345");
    }

    /** A valid student body; tests override single fields to break one rule at a time. */
    protected Map<String, Object> studentBody(String firstName, String lastName, String email) {
        return Map.of("firstName", firstName, "lastName", lastName, "email", email,
                "dateOfBirth", "2010-03-14", "grade", 9);
    }

    /** Creates a student as admin and returns its id. */
    protected long createStudent(String token, String firstName, String lastName, String email) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/students")
                        .header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(studentBody(firstName, lastName, email))))
                .andExpect(status().isCreated())
                .andReturn();
        return readJson(result).get("id").asLong();
    }
}
