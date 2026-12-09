package in.phc.auth;

import jakarta.validation.constraints.*;

public record RegisterRequest(
        @NotBlank @Size(max = 100) String fullName,
        @NotBlank @Email @Size(max = 120) String email,
        @NotBlank @Pattern(regexp = "^[0-9+ -]{8,20}$", message = "Enter a valid phone number") String phone,
        @NotBlank @Size(min = 8, max = 72) String password) { }
