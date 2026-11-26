package com.beaprogrammer.project;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProjectProgressRepository extends JpaRepository<ProjectProgress, Long> {

    Optional<ProjectProgress> findByUserIdAndProjectId(Long userId, String projectId);

    List<ProjectProgress> findByUserId(Long userId);
}