package in.phc.config;

import in.phc.community.*;
import in.phc.pharmacy.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.time.LocalDate;
import java.util.List;

@Configuration
public class DemoCommunityData {
    @Bean CommandLineRunner seedCommunityData(HealthAlertRepository alerts, HealthMetricRepository metrics, PharmacyRepository pharmacies, MedicineAvailabilityRepository medicines) {
        return args -> {
            if (alerts.count() == 0) alerts.saveAll(List.of(
                    new HealthAlert("Dengue prevention drive", "Remove standing water around homes every week. Visit the PHC if fever continues for more than two days.", "Prevention", LocalDate.now()),
                    new HealthAlert("Free maternal health check-up", "Antenatal check-ups and nutrition counselling are available this Saturday from 10 AM to 2 PM.", "Treatment", LocalDate.now().minusDays(2)),
                    new HealthAlert("Child vaccination reminder", "Bring your child’s vaccination card to the PHC on immunisation day.", "Prevention", LocalDate.now().minusDays(5))));
            if (metrics.count() == 0) metrics.saveAll(List.of(
                    new HealthMetric("morbidity", "Reported illness cases", 42, "this month", "Demo community-health indicator; replace with verified PHC records."),
                    new HealthMetric("mortality", "Mortality rate", 0.8, "per 1,000 population", "Demo indicator; use official audited records only."),
                    new HealthMetric("immunisation", "Full immunisation coverage", 91, "%", "Demo coverage indicator for the current reporting period.")));
            if (pharmacies.count() == 0) {
                List<Pharmacy> saved = pharmacies.saveAll(List.of(new Pharmacy("PHC Medicine Counter", "Community PHC campus", "+91 00000 10001", "24 hours"), new Pharmacy("Village Care Pharmacy", "Main Market Road", "+91 00000 10002", "8 AM–10 PM"), new Pharmacy("Jan Aushadhi Kendra", "Bus Stand Road", "+91 00000 10003", "9 AM–8 PM"), new Pharmacy("LifeLine Medical Store", "Near Railway Gate", "+91 00000 10004", "7 AM–11 PM"), new Pharmacy("Swasthya Pharmacy", "Block Office Road", "+91 00000 10005", "8 AM–9 PM")));
                medicines.saveAll(List.of(new MedicineAvailability(saved.get(0), "Paracetamol", "500 mg", 180), new MedicineAvailability(saved.get(1), "Paracetamol", "500 mg", 64), new MedicineAvailability(saved.get(2), "ORS", "Sachet", 90), new MedicineAvailability(saved.get(3), "Amoxicillin", "500 mg", 30), new MedicineAvailability(saved.get(4), "Salbutamol inhaler", "100 mcg", 12), new MedicineAvailability(saved.get(1), "Insulin", "100 IU/ml", 8), new MedicineAvailability(saved.get(2), "ORS", "Sachet", 40)));
            }
        };
    }
}
