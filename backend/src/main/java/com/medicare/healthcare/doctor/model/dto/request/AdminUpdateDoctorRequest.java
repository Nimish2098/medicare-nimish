package com.medicare.healthcare.role.doctor.model.dto.request;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public record AdminUpdateDoctorRequest(

    @NotBlank
    @Size(max = 100)
    String name,

    @NotBlank
    @Pattern(regexp = "^[0-9]{10}$")
    String phone,

    @NotBlank
    @Size(max = 100)
    String specialization,

    @NotBlank
    @Size(max = 500)
    String qualifications,

    @NotNull
    @Min(0)
    @Max(60)
    Integer experience,

    @NotNull
    @DecimalMin("0.0")
    @Digits(integer = 8, fraction = 2)
    BigDecimal fee,

    @Size(max = 2000)
    String bio,

    Map<String, List<String>> timings

) {}
