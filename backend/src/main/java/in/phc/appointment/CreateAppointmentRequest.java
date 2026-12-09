package in.phc.appointment;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record CreateAppointmentRequest(@NotNull @FutureOrPresent LocalDate preferredDate,
                                       @NotBlank @Size(max = 500) String reason) { }
