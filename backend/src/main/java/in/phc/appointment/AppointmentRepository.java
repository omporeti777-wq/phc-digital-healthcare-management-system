package in.phc.appointment;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByPatientEmailOrderByPreferredDateDesc(String patientEmail);
    long countByStatus(AppointmentStatus status);
}
