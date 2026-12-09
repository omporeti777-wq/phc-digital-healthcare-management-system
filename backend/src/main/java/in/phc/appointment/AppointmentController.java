package in.phc.appointment;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {
    private final AppointmentRepository appointments;
    public AppointmentController(AppointmentRepository appointments) { this.appointments = appointments; }
    @GetMapping
    public List<AppointmentResponse> mine(Authentication authentication) {
        return appointments.findByPatientEmailOrderByPreferredDateDesc(authentication.getName()).stream().map(AppointmentResponse::from).toList();
    }
    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public AppointmentResponse create(Authentication authentication, @Valid @RequestBody CreateAppointmentRequest request) {
        return AppointmentResponse.from(appointments.save(new Appointment(authentication.getName(), request.preferredDate(), request.reason().trim())));
    }

    @GetMapping("/staff")
    @PreAuthorize("hasAnyRole('STAFF', 'DOCTOR', 'ADMIN')")
    public List<AppointmentResponse> all() {
        return appointments.findAll().stream().map(AppointmentResponse::from).toList();
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('STAFF', 'DOCTOR', 'ADMIN')")
    public AppointmentResponse updateStatus(@PathVariable Long id, @Valid @RequestBody UpdateAppointmentStatusRequest request) {
        Appointment appointment = appointments.findById(id).orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found."));
        appointment.setStatus(request.status());
        return AppointmentResponse.from(appointments.save(appointment));
    }
}
