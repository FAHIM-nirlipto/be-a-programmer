package com.beaprogrammer.gamification;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.io.Serializable;
import java.time.LocalDate;

/** A day on which the learner produced at least one learning outcome. */
@Entity
@Table(name = "activity_days")
@IdClass(ActivityDay.Key.class)
@Getter
@Setter
@NoArgsConstructor
public class ActivityDay {

    @Id
    @Column(name = "user_id")
    private Long userId;

    @Id
    @Column(name = "on_date", nullable = false)
    private LocalDate day;

    @Column(nullable = false)
    private int outcomes;

    @Getter
    @Setter
    @NoArgsConstructor
    @EqualsAndHashCode
    public static class Key implements Serializable {
        private Long userId;
        private LocalDate day;
    }
}
