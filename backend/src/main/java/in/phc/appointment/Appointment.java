package in.phc.appointment;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "appointments")
public class Appointment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, length = 120) private String patientEmail;
    @Column(nullable = false) private LocalDate preferredDate;
    @Column(nullable = false, length = 500) private String reason;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) private AppointmentStatus status = AppointmentStatus.REQUESTED;
    @Column(nullable = false, updatable = false) private Instant createdAt = Instant.now();
    protected Appointment() { }
    public Appointment(String patientEmail, LocalDate preferredDate, String reason) { this.patientEmail = patientEmail; this.preferredDate = preferredDate; this.reason = reason; }
    public Long getId() { return id; } public String getPatientEmail() { return patientEmail; } public LocalDate getPreferredDate() { return preferredDate; }
    public String getReason() { return reason; } public AppointmentStatus getStatus() { return status; }
    public void setStatus(AppointmentStatus status) { this.status = status; }
}
