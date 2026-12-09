package in.phc.publicinfo;

import in.phc.community.*;
import in.phc.pharmacy.*;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/public")
public class CommunityHealthController {
    private final HealthAlertRepository alerts; private final HealthMetricRepository metrics; private final MedicineAvailabilityRepository medicines;
    public CommunityHealthController(HealthAlertRepository alerts, HealthMetricRepository metrics, MedicineAvailabilityRepository medicines) { this.alerts = alerts; this.metrics = metrics; this.medicines = medicines; }
    @GetMapping("/alerts") public List<AlertResponse> alerts() { return alerts.findTop6ByOrderByPublishedOnDesc().stream().map(a -> new AlertResponse(a.getId(), a.getTitle(), a.getDescription(), a.getCategory(), a.getPublishedOn().toString())).toList(); }
    @GetMapping("/metrics") public List<MetricResponse> metrics() { return metrics.findAll().stream().map(m -> new MetricResponse(m.getMetricKey(), m.getLabel(), m.getValue(), m.getUnit(), m.getNote())).toList(); }
    @GetMapping("/medicines") public List<MedicineResponse> medicines(@RequestParam(defaultValue = "") String query) {
        List<MedicineAvailability> entries = query.isBlank() ? medicines.findByQuantityGreaterThanOrderByMedicineNameAsc(0) : medicines.findByMedicineNameContainingIgnoreCaseAndQuantityGreaterThanOrderByPharmacyName(query.trim(), 0);
        return entries.stream().map(m -> new MedicineResponse(m.getMedicineName(), m.getStrength(), m.getQuantity(), m.getPharmacy().getName(), m.getPharmacy().getAddress(), m.getPharmacy().getPhone(), m.getPharmacy().getHours())).toList();
    }
    @GetMapping("/emergency") public EmergencyResponse emergency() { return new EmergencyResponse("112", "108", "Call 112 for immediate emergency assistance. Call 108 for an ambulance. For urgent medicine needs, search the pharmacy availability list below and call the listed station before travelling."); }
    public record AlertResponse(Long id, String title, String description, String category, String publishedOn) { }
    public record MetricResponse(String key, String label, double value, String unit, String note) { }
    public record MedicineResponse(String medicineName, String strength, int quantity, String pharmacyName, String pharmacyAddress, String pharmacyPhone, String pharmacyHours) { }
    public record EmergencyResponse(String emergencyNumber, String ambulanceNumber, String guidance) { }
}
