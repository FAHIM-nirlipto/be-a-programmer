package com.beaprogrammer.execution;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;

public interface CodeExecutionRepository extends JpaRepository<CodeExecution, Long> {

    long countByUserIdAndStatus(Long userId, String status);

    long countByCreatedAtAfter(Instant after);
}
