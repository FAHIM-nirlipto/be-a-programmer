package com.beaprogrammer.learning;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CodeSubmissionRepository extends JpaRepository<CodeSubmission, Long> {

    List<CodeSubmission> findByUserIdAndItemIdOrderByCreatedAtDesc(Long userId, String itemId, Pageable page);

    long countByUserIdAndKind(Long userId, String kind);

    long countByUserIdAndKindAndPassedTrue(Long userId, String kind);
}