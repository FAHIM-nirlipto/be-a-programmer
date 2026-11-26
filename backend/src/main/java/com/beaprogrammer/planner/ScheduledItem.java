package com.beaprogrammer.planner;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;import java.time.LocalDate;

@Entity
@Table(name = "scheduled_items")
@Getter
@Setter
@NoArgsConstructor
public class ScheduledItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "on_date", nullable = false)
    private LocalDate day;

    /** LESSON, CHALLENGE, PROJECT or REVIEW. */
    @Column(name = "item_type", nullable = false)
    private String itemType;

    @Column(name = "item_id", nullable = false)
    private String itemId;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private int minutes;

    @Column(nullable = false)
    private boolean done;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;
}