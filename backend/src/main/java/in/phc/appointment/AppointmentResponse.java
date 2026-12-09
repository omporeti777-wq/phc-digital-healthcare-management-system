package in.phc.appointment;

import java.time.LocalDate;

public record AppointmentResponse(Long id, LocalDate preferredDate, String reason, AppointmentStatus status) {
    static AppointmentResponse from(Appointment appointment) { return new AppointmentResponse(appointment.getId(), appointment.getPreferredDate(), appointment.getReason(), appointment.getStatus()); }
}
