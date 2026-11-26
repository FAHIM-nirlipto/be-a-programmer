package com.beaprogrammer.project;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MilestoneProgressRepository extends JpaRepository<MilestoneProgress, Long> {

    Optional<MilestoneProgress> findByUserIdAndProjectIdAndMilestoneId(Long userId, String projectId, String milestoneId);

    List<MilestoneProgress> findByUserIdAndProjectId(Long userId, String projectId);

    long countByUserIdAndCompletedTrue(Long userId);
}