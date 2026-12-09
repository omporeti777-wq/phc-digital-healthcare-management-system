package in.phc.publicinfo;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/public/phc")
public class PublicPhcController {
    @GetMapping
    public PhcProfileResponse getProfile() {
        return new PhcProfileResponse(
                "Primary Health Centre, Amirza",
                "PHC Amirza, Main Road, Taluka & District Gadchiroli, Maharashtra - 442605",
                "+91 8208839382",
                "112",
                "108",
                "Monday–Saturday, 9:00 AM–4:00 PM",
                "24/7 Emergency Casualty & Maternity / Labor Room Available",
                20.2185,
                79.9920,
                List.of(
                        "Dr. Rajesh Deshmukh (MBBS, DCH - Medical Officer In-Charge)",
                        "Dr. Sneha Patil (MBBS, DGO - Lady Medical Officer)",
                        "Dr. Amit Meshram (BAMS - Community Health Officer / Ayush)"
                ),
                List.of(
                        "General OPD & Chronic Disease Care",
                        "Maternal & Child Health (ANC / PNC / Institutional Delivery)",
                        "Universal Immunization Programme (UIP)",
                        "National Health Programmes (TB, Malaria, NCD)",
                        "Free Essential Medicines Distribution (Jan Aushadhi)"
                ),
                List.of(
                        "Basic Pathology Lab (CBC, Blood Sugar, Malaria & Dengue Kit)",
                        "Urine Analysis & Pregnancy Testing",
                        "Rapid Sputum Collection for TB",
                        "Digital Blood Pressure & Pulse Oximetry"
                )
        );
    }
}
