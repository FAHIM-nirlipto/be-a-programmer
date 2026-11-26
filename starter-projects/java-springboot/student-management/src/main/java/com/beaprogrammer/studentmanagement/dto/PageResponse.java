package com.beaprogrammer.studentmanagement.dto;

import org.springframework.data.domain.Page;

import java.util.List;
import java.util.function.Function;

/**
 * The paged response shape from the API contract. We do not return Spring's {@link Page} directly:
 * its JSON form is large, and it is an implementation detail that could change between versions.
 *
 * @param <T> the type of each item, e.g. {@link StudentResponse}
 */
public record PageResponse<T>(List<T> content, int page, int size, long totalElements, int totalPages) {

    /** Converts a page of entities into a page of DTOs using the given mapping function. */
    public static <E, T> PageResponse<T> from(Page<E> page, Function<E, T> mapper) {
        return new PageResponse<>(
                page.getContent().stream().map(mapper).toList(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages());
    }
}
