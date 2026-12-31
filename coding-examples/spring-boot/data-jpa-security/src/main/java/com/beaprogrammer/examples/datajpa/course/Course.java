package com.beaprogrammer.examples.datajpa.course;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** The "one" side: a course has many lessons. */
@Entity
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 20)
    private String code;

    @Column(nullable = false, length = 100)
    private String title;

    // STRING stores "BEGINNER". The default (ORDINAL) stores 0, 1, 2 and breaks when the enum is reordered.
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Level level;

    /*
     * mappedBy = "course": Lesson.course owns the foreign key column.
     * cascade: saving or deleting a course also saves or deletes its lessons.
     * orphanRemoval: a lesson removed from this list is deleted.
     * A collection is LAZY by default: the lessons are read only when they are first used.
     */
    @OneToMany(mappedBy = "course", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position")
    private List<Lesson> lessons = new ArrayList<>();

    /** JPA needs a constructor without arguments. */
    protected Course() {
    }

    public Course(String code, String title, Level level) {
        this.code = code;
        this.title = title;
        this.level = level;
    }

    /** Keeps both sides of the relation in sync. Returns this course so calls can be chained. */
    public Course addLesson(String lessonTitle) {
        lessons.add(new Lesson(this, lessonTitle, lessons.size() + 1));
        return this;
    }

    public Long getId() {
        return id;
    }

    public String getCode() {
        return code;
    }

    public String getTitle() {
        return title;
    }

    public Level getLevel() {
        return level;
    }

    /** Read-only view, so new lessons must go through addLesson. */
    public List<Lesson> getLessons() {
        return Collections.unmodifiableList(lessons);
    }
}
