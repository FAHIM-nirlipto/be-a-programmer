package com.beaprogrammer.planner;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface ScheduledItemRepository extends JpaRepository<ScheduledItem, Long> {

    List<ScheduledItem> findByUserIdAndDayBetweenOrderByDayAscIdAsc(Long userId, LocalDate from, LocalDate to);

    List<ScheduledItem> findByUserIdAndDayBeforeAndDoneFalse(Long userId, LocalDate day);

    List<ScheduledItem> findByUserIdAndDayGreaterThanEqualAndDoneFalse(Long userId, LocalDate day);

    List<ScheduledItem> findByUserIdAndItemTypeAndItemIdAndDoneFalse(Long userId, String itemType, String itemId);
}