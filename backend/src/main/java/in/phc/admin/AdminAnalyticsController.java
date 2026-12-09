package in.phc.admin;

import in.phc.appointment.AppointmentRepository;
import in.phc.appointment.AppointmentStatus;
import in.phc.community.HealthAlertRepository;
import in.phc.pharmacy.MedicineAvailabilityRepository;
import in.phc.pharmacy.PharmacyRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/analytics")
public class AdminAnalyticsController {

    private final AppointmentRepository appointments;
    private final HealthAlertRepository alerts;
    private final PharmacyRepository pharmacies;
    private final MedicineAvailabilityRepository medicines;

    public AdminAnalyticsController(
            AppointmentRepository appointments,
            HealthAlertRepository alerts,
            PharmacyRepository pharmacies,
            MedicineAvailabilityRepository medicines) {
        this.appointments = appointments;
        this.alerts = alerts;
        this.pharmacies = pharmacies;
        this.medicines = medicines;
    }

    @GetMapping
    public AnalyticsResponse getAnalytics() {
        long totalAppointments = appointments.count();
        long pending = appointments.countByStatus(AppointmentStatus.REQUESTED);
        long confirmed = appointments.countByStatus(AppointmentStatus.CONFIRMED);
        long totalAlerts = alerts.count();
        long totalPharmacies = pharmacies.count();
        long totalMedicines = medicines.count();

        return new AnalyticsResponse(
                totalAppointments,
                pending,
                confirmed,
                totalAlerts,
                totalPharmacies,
                totalMedicines
        );
    }

    public record AnalyticsResponse(
            long appointments,
            long pendingAppointments,
            long confirmedAppointments,
            long activeAlerts,
            long connectedPharmacies,
            long medicineListings
    ) {}
}
