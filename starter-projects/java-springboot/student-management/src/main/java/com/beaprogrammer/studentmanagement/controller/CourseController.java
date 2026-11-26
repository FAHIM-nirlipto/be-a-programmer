package com.beaprogrammer.studentmanagement.controller;

import com.beaprogrammer.studentmanagement.dto.CourseRequest;
import com.beaprogrammer.studentmanagement.dto.CourseResponse;
import com.beaprogrammer.studentmanagement.service.CourseService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
@Tag(name = "Courses")
public class CourseController {

    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    @GetMapping
    @Operation(summary = "List all courses")
    public List<CourseResponse> list() {
        return courseService.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED) // a simpler alternative to ResponseEntity when the status is fixed
    @Operation(summary = "Create a course (ADMIN)")
    public CourseResponse create(@Valid @RequestBody CourseRequest request) {
        return courseService.create(request);
    }
}
