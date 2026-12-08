package com.medicare.healthcare.medicine.dto;
import java.util.List;

public record MedicinePageResponse(
    List<MedicineSearchResponse> content,
    int page,
    int size,
    long totalElements,
    int totalPages,
    boolean last
) {
}
