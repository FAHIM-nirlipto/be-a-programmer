package com.beaprogrammer.studentmanagement.service;

import com.beaprogrammer.studentmanagement.dto.CourseRequest;
import com.beaprogrammer.studentmanagement.dto.CourseResponse;
import com.beaprogrammer.studentmanagement.entity.Course;
import com.beaprogrammer.studentmanagement.exception.ConflictException;
import com.beaprogrammer.studentmanagement.repository.CourseRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
@Transactional(readOnly = true)
public class CourseService {

    private static final Logger log = LoggerFactory.getLogger(CourseService.class);

    private final CourseRepository courseRepository;

    public CourseService(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    /** The contract says this list is not paged - the course catalogue is small. */
    public List<CourseResponse> list() {
        return courseRepository.findAll(Sort.by("code")).stream().map(CourseResponse::from).toList();
    }

    @Transactional
    public CourseResponse create(CourseRequest request) {
        String code = request.code().trim().toUpperCase(Locale.ROOT);
        if (courseRepository.existsByCodeIgnoreCase(code)) {
            throw new ConflictException("A course with code " + code + " already exists");
        }
        Course saved = courseRepository.save(new Course(code, request.title().trim(), request.credits()));
        log.info("Created course id={} code={}", saved.getId(), saved.getCode());
        return CourseResponse.from(saved);
    }
}
