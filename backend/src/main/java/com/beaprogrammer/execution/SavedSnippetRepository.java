package com.beaprogrammer.execution;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SavedSnippetRepository extends JpaRepository<SavedSnippet, Long> {

    List<SavedSnippet> findByUserIdOrderByUpdatedAtDesc(Long userId);

    long countByUserId(Long userId);
}
