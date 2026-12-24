package com.mouwengineering.careersapi.dto.portal;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record EmployeeWriteRequest(
        @NotBlank @Size(max = 60) String firstName,
        @NotBlank @Size(max = 60) String lastName,
        @NotBlank @Email @Size(max = 160) String email,
        @NotBlank @Size(max = 80) String designation,
        @Size(max = 72) String password
) {
}
