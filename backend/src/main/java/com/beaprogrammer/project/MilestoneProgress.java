package com.beaprogrammer.project;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;import java.util.Arrays;
import java.util.List;

/** Self-assessed acceptance checklist of one project milestone. */
@Entity
@Table(name = "milestone_progress")
@Getter
@Setter
@NoArgsConstructor
public class MilestoneProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "project_id", nullable = false)
    private String projectId;

    @Column(name = "milestone_id", nullable = false)
    private String milestoneId;

    /** Comma separated indexes of ticked acceptance items. */
    @Column(name = "checked_items", nullable = false)
    private String checkedItems = "";

    private String notes;

    @Column(nullable = false)
    private boolean completed;

    @Column(name = "completed_at")
    private Instant completedAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public List<Integer> checkedList() {
        return checkedItems == null || checkedItems.isBlank() ? List.of()
                : Arrays.stream(checkedItems.split(",")).map(String::trim).map(Integer::valueOf).toList();
    }
}