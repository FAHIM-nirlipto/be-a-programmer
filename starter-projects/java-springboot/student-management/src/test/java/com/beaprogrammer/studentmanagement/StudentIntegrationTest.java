package com.beaprogrammer.studentmanagement;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import java.util.HashMap;
import java.util.Map;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.matchesPattern;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** CRUD, validation, conflicts, pagination, sorting and search for /api/students. */
class StudentIntegrationTest extends IntegrationTestBase {

    private String admin;

    @BeforeEach
    void login() throws Exception {
        admin = adminToken();
    }

    @Test
    void createReturns201WithBodyAndLocation() throws Exception {
        mockMvc.perform(post("/api/students")
                        .header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(studentBody(" Ayesha ", "Khan", "Ayesha@Example.org"))))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", matchesPattern(".*/api/students/\\d+")))
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.email").value("ayesha@example.org"));
    }

    @Test
    void createThenGetReturnsTheContractShape() throws Exception {
        long id = createStudent(admin, " Ayesha ", "Khan", "Ayesha@Example.org");

        mockMvc.perform(get("/api/students/{id}", id).header("Authorization", admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id))
                .andExpect(jsonPath("$.firstName").value("Ayesha"))           // trimmed
                .andExpect(jsonPath("$.lastName").value("Khan"))
                .andExpect(jsonPath("$.email").value("ayesha@example.org"))   // lower-cased
                .andExpect(jsonPath("$.dateOfBirth").value("2010-03-14"))
                .andExpect(jsonPath("$.grade").value(9))
                .andExpect(jsonPath("$.createdAt").isString());
    }

    @Test
    void getUnknownStudentIs404() throws Exception {
        mockMvc.perform(get("/api/students/999999").header("Authorization", admin))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.error").value("Not Found"))
                .andExpect(jsonPath("$.message").value("Student with id 999999 not found"))
                .andExpect(jsonPath("$.path").value("/api/students/999999"));
    }

    @Test
    void invalidStudentIs400WithFieldErrors() throws Exception {
        Map<String, Object> body = new HashMap<>();
        body.put("firstName", "");
        body.put("lastName", "x".repeat(51));
        body.put("email", "not-an-email");
        body.put("dateOfBirth", "2999-01-01");
        body.put("grade", 13);

        mockMvc.perform(post("/api/students")
                        .header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(body)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value("Bad Request"))
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.fieldErrors.firstName").exists())
                .andExpect(jsonPath("$.fieldErrors.lastName").exists())
                .andExpect(jsonPath("$.fieldErrors.email").value("must be a well-formed email address"))
                .andExpect(jsonPath("$.fieldErrors.dateOfBirth").exists())
                .andExpect(jsonPath("$.fieldErrors.grade").exists())
                .andExpect(jsonPath("$.path").value("/api/students"));
    }

    @Test
    void malformedJsonIs400() throws Exception {
        mockMvc.perform(post("/api/students")
                        .header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{ this is not json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Malformed JSON request body"));
    }

    @Test
    void duplicateEmailIs409EvenWithDifferentCase() throws Exception {
        createStudent(admin, "Ayesha", "Khan", "ayesha@example.org");

        mockMvc.perform(post("/api/students")
                        .header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(studentBody("Other", "Person", "AYESHA@example.org"))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.error").value("Conflict"));
    }

    @Test
    void updateReplacesFieldsAndRejectsAnotherStudentsEmail() throws Exception {
        long ayesha = createStudent(admin, "Ayesha", "Khan", "ayesha@example.org");
        createStudent(admin, "Rahim", "Uddin", "rahim@example.org");

        mockMvc.perform(put("/api/students/{id}", ayesha)
                        .header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("firstName", "Ayesha", "lastName", "Rahman",
                                "email", "ayesha@example.org", "grade", 10))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.lastName").value("Rahman"))
                .andExpect(jsonPath("$.grade").value(10))
                .andExpect(jsonPath("$.dateOfBirth").doesNotExist()); // full replace: omitted -> null

        mockMvc.perform(put("/api/students/{id}", ayesha)
                        .header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(studentBody("Ayesha", "Khan", "rahim@example.org"))))
                .andExpect(status().isConflict());
    }

    @Test
    void deleteReturns204AndThenTheStudentIsGone() throws Exception {
        long id = createStudent(admin, "Ayesha", "Khan", "ayesha@example.org");

        mockMvc.perform(delete("/api/students/{id}", id).header("Authorization", admin))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/students/{id}", id).header("Authorization", admin))
                .andExpect(status().isNotFound());
        mockMvc.perform(delete("/api/students/{id}", id).header("Authorization", admin))
                .andExpect(status().isNotFound());
    }

    @Test
    void listIsPagedAndSorted() throws Exception {
        for (int i = 1; i <= 25; i++) {
            createStudent(admin, "First" + i, "Last%02d".formatted(i), "student" + i + "@example.org");
        }

        mockMvc.perform(get("/api/students?page=1&size=10&sort=lastName,desc").header("Authorization", admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(10)))
                .andExpect(jsonPath("$.page").value(1))
                .andExpect(jsonPath("$.size").value(10))
                .andExpect(jsonPath("$.totalElements").value(25))
                .andExpect(jsonPath("$.totalPages").value(3))
                .andExpect(jsonPath("$.content[0].lastName").value("Last15")); // 25..16 on page 0

        mockMvc.perform(get("/api/students").header("Authorization", admin))
                .andExpect(jsonPath("$.size").value(20))       // default page size
                .andExpect(jsonPath("$.content", hasSize(20)));
    }

    @Test
    void searchMatchesNamesAndEmailCaseInsensitively() throws Exception {
        createStudent(admin, "Ayesha", "Khan", "ayesha@example.org");
        createStudent(admin, "Rahim", "Uddin", "rahim@school.org");
        createStudent(admin, "Bilal", "Sakhawat", "bilal@example.org");

        mockMvc.perform(get("/api/students?search=KHA&sort=lastName,desc").header("Authorization", admin))
                .andExpect(jsonPath("$.totalElements").value(2))           // Khan and Sakhawat
                .andExpect(jsonPath("$.content[0].lastName").value("Sakhawat"));

        mockMvc.perform(get("/api/students?search=school").header("Authorization", admin))
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].firstName").value("Rahim"));
    }

    @Test
    void sortingByUnknownFieldIs400() throws Exception {
        mockMvc.perform(get("/api/students?sort=password,asc").header("Authorization", admin))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void nonNumericIdIs400() throws Exception {
        mockMvc.perform(get("/api/students/abc").header("Authorization", admin))
                .andExpect(status().isBadRequest());
    }
}
