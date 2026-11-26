package com.beaprogrammer.learning;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ChallengeProgressRepository extends JpaRepository<ChallengeProgress, Long> {

    Optional<ChallengeProgress> findByUserIdAndChallengeId(Long userId, String challengeId);

    List<ChallengeProgress> findByUserId(Long userId);

    List<ChallengeProgress> findByUserIdOrderByUpdatedAtDesc(Long userId, Pageable page);

    long countByUserIdAndSolvedTrue(Long userId);
}