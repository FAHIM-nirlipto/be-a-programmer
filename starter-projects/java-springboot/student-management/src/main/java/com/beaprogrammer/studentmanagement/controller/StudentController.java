package com.beaprogrammer.studentmanagement.controller;

import com.beaprogrammer.studentmanagement.dto.EnrollmentRequest;
import com.beaprogrammer.studentmanagement.dto.EnrollmentResponse;
import com.beaprogrammer.studentmanagement.dto.PageResponse;
import com.beaprogrammer.studentmanagement.dto.StudentRequest;
import com.beaprogrammer.studentmanagement.dto.StudentResponse;
import com.beaprogrammer.studentmanagement.service.EnrollmentService;
import com.beaprogrammer.studentmanagement.service.StudentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

/**
 * The HTTP layer. A controller should stay thin: read the request, call a service, choose the status
 * code. No business rules and no database code live here.
 *
 * <p>Who may call what is decided in {@code security.SecurityConfig}, not here.
 */
@RestController
@RequestMapping("/api/students")
@Tag(name = "Students")
public class StudentController {

    private final StudentService studentService;
    private final EnrollmentService enrollmentService;

    public StudentController(StudentService studentService, EnrollmentService enrollmentService) {
        this.studentService = studentService;
        this.enrollmentService = enrollmentService;
    }

    /** GET /api/students?page=0&size=20&sort=lastName,asc&search=kha */
    @GetMapping
    @Operation(summary = "List students (paged, sortable, searchable)")
    public PageResponse<StudentResponse> list(
            @RequestParam(required = false) String search,
            @ParameterObject @PageableDefault(size = 20, sort = "id") Pageable pageable) {
        return studentService.list(search, pageable);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get one student")
    public StudentResponse get(@PathVariable Long id) {
        return studentService.get(id);
    }

    @PostMapping
    @Operation(summary = "Create a student (ADMIN)")
    public ResponseEntity<StudentResponse> create(@Valid @RequestBody StudentRequest request) {
        StudentResponse created = studentService.create(request);
        // 201 Created + a Location header pointing at the new resource, as REST recommends.
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}").buildAndExpand(created.id()).toUri();
        return ResponseEntity.created(location).body(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Replace a student (ADMIN)")
    public StudentResponse update(@PathVariable Long id, @Valid @RequestBody StudentRequest request) {
        return studentService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a student (ADMIN)")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        studentService.delete(id);
        return ResponseEntity.noContent().build(); // 204, no body
    }

    // ---- enrolments: a sub-resource of a student ------------------------------------------------

    @PostMapping("/{id}/enrollments")
    @Operation(summary = "Enrol a student in a course (ADMIN)")
    public ResponseEntity<EnrollmentResponse> enroll(@PathVariable Long id,
                                                     @Valid @RequestBody EnrollmentRequest request) {
        EnrollmentResponse created = enrollmentService.enroll(id, request.courseId());
        return ResponseEntity.status(201).body(created);
    }

    @GetMapping("/{id}/enrollments")
    @Operation(summary = "List a student's enrolments")
    public List<EnrollmentResponse> enrollments(@PathVariable Long id) {
        return enrollmentService.listForStudent(id);
    }
}
