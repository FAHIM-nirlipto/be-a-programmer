package com.beaprogrammer.studentmanagement.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

/**
 * A JPA entity: one instance = one row of the {@code student} table (created by Flyway in
 * {@code V1__create_schema.sql}). Column names are derived automatically: {@code firstName} becomes
 * {@code first_name}.
 *
 * <p>Entities are an internal detail. Controllers never return them directly - they are converted to
 * DTOs (see {@code dto.StudentResponse}) so the database shape and the API shape can evolve separately.
 */
@Entity
@Table(name = "student")
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // the database assigns the id
    private Long id;

    @Column(nullable = false, length = 50)
    private String firstName;

    @Column(nullable = false, length = 50)
    private String lastName;

    @Column(nullable = false, unique = true, length = 254)
    private String email;

    private LocalDate dateOfBirth;

    @Column(nullable = false)
    private Integer grade;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    /** JPA needs a no-argument constructor; {@code protected} keeps application code from using it. */
    protected Student() {
    }

    public Student(String firstName, String lastName, String email, LocalDate dateOfBirth, Integer grade) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.dateOfBirth = dateOfBirth;
        this.grade = grade;
    }

    /** Lifecycle callback: runs just before the first INSERT. */
    @PrePersist
    void onCreate() {
        if (createdAt == null) {
            createdAt = Instant.now().truncatedTo(ChronoUnit.SECONDS);
        }
    }

    public Long getId() { return id; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getEmail() { return email; }
    public LocalDate getDateOfBirth() { return dateOfBirth; }
    public Integer getGrade() { return grade; }
    public Instant getCreatedAt() { return createdAt; }

    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setEmail(String email) { this.email = email; }
    public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }
    public void setGrade(Integer grade) { this.grade = grade; }

    /** Only used by tests that build entities without a database. */
    public void setId(Long id) { this.id = id; }
}
