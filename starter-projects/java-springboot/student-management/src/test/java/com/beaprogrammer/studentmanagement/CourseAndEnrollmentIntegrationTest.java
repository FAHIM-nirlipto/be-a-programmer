package com.beaprogrammer.studentmanagement;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Map;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class CourseAndEnrollmentIntegrationTest extends IntegrationTestBase {

    private String admin;

    @BeforeEach
    void login() throws Exception {
        admin = adminToken();
    }

    private long createCourse(String code, String title, int credits) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/courses")
                        .header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("code", code, "title", title, "credits", credits))))
                .andExpect(status().isCreated())
                .andReturn();
        return readJson(result).get("id").asLong();
    }

    @Test
    void createAndListCoursesAndRejectDuplicateCode() throws Exception {
        createCourse("cs101", "Introduction to Programming", 3);
        createCourse("DB101", "Databases and SQL", 3);

        mockMvc.perform(get("/api/courses").header("Authorization", userToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))                     // a plain list, not a page
                .andExpect(jsonPath("$[0].code").value("CS101"))          // upper-cased, sorted by code
                .andExpect(jsonPath("$[0].title").value("Introduction to Programming"))
                .andExpect(jsonPath("$[0].credits").value(3));

        mockMvc.perform(post("/api/courses")
                        .header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("code", "CS101", "title", "Again", "credits", 3))))
                .andExpect(status().isConflict());
    }

    @Test
    void invalidCourseIs400() throws Exception {
        mockMvc.perform(post("/api/courses")
                        .header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("code", "", "title", "T", "credits", 0))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.code").exists())
                .andExpect(jsonPath("$.fieldErrors.credits").exists());
    }

    @Test
    void enrolListAndRejectDoubleEnrolment() throws Exception {
        long courseId = createCourse("CS101", "Introduction to Programming", 3);
        long studentId = createStudent(admin, "Ayesha", "Khan", "ayesha@example.org");
        String enrolBody = json(Map.of("courseId", courseId));

        mockMvc.perform(post("/api/students/{id}/enrollments", studentId)
                        .header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(enrolBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.courseId").value(courseId))
                .andExpect(jsonPath("$.code").value("CS101"))
                .andExpect(jsonPath("$.title").value("Introduction to Programming"))
                .andExpect(jsonPath("$.enrolledAt").isString());

        mockMvc.perform(post("/api/students/{id}/enrollments", studentId)
                        .header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(enrolBody))
                .andExpect(status().isConflict());

        mockMvc.perform(get("/api/students/{id}/enrollments", studentId).header("Authorization", userToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].code").value("CS101"));
    }

    @Test
    void enrolInUnknownCourseOrStudentIs404() throws Exception {
        long studentId = createStudent(admin, "Ayesha", "Khan", "ayesha@example.org");

        mockMvc.perform(post("/api/students/{id}/enrollments", studentId)
                        .header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("courseId", 424242))))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Course with id 424242 not found"));

        mockMvc.perform(get("/api/students/424242/enrollments").header("Authorization", admin))
                .andExpect(status().isNotFound());
    }

    @Test
    void deletingAStudentAlsoRemovesTheirEnrolments() throws Exception {
        long courseId = createCourse("CS101", "Introduction to Programming", 3);
        long studentId = createStudent(admin, "Ayesha", "Khan", "ayesha@example.org");
        mockMvc.perform(post("/api/students/{id}/enrollments", studentId)
                        .header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("courseId", courseId))))
                .andExpect(status().isCreated());

        // Would fail with a foreign-key error without ON DELETE CASCADE in the migration.
        mockMvc.perform(delete("/api/students/{id}", studentId).header("Authorization", admin))
                .andExpect(status().isNoContent());
    }
}
