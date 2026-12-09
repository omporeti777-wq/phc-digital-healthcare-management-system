package in.phc.pharmacy;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class MedicineStockController {

    private final MedicineAvailabilityRepository medicines;
    private final PharmacyRepository pharmacies;

    public MedicineStockController(
            MedicineAvailabilityRepository medicines,
            PharmacyRepository pharmacies) {
        this.medicines = medicines;
        this.pharmacies = pharmacies;
    }

    // Get all medicine stock records
    @GetMapping("/medicines")
    public List<MedicineStockResponse> getAllMedicines() {
        return medicines.findAll().stream()
                .map(m -> new MedicineStockResponse(
                        m.getId(),
                        m.getMedicineName(),
                        m.getStrength(),
                        m.getQuantity(),
                        m.getPharmacy().getId(),
                        m.getPharmacy().getName(),
                        m.getPharmacy().getAddress(),
                        m.getPharmacy().getPhone()
                ))
                .toList();
    }

    // Get list of connected pharmacies
    @GetMapping("/pharmacies")
    public List<PharmacyResponse> getAllPharmacies() {
        return pharmacies.findAll().stream()
                .map(p -> new PharmacyResponse(
                        p.getId(),
                        p.getName(),
                        p.getAddress(),
                        p.getPhone(),
                        p.getHours()
                ))
                .toList();
    }

    // Add new medicine stock record
    @PostMapping("/medicines")
    @ResponseStatus(HttpStatus.CREATED)
    public MedicineStockResponse addMedicine(@RequestBody AddMedicineRequest request) {
        Pharmacy pharmacy = pharmacies.findById(request.pharmacyId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pharmacy not found"));

        MedicineAvailability saved = medicines.save(
                new MedicineAvailability(
                        pharmacy,
                        request.medicineName().trim(),
                        request.strength().trim(),
                        request.quantity()
                )
        );

        return new MedicineStockResponse(
                saved.getId(),
                saved.getMedicineName(),
                saved.getStrength(),
                saved.getQuantity(),
                pharmacy.getId(),
                pharmacy.getName(),
                pharmacy.getAddress(),
                pharmacy.getPhone()
        );
    }

    // Update medicine quantity (+/- delta or new amount)
    @PatchMapping("/medicines/{id}/quantity")
    public ResponseEntity<MedicineStockResponse> updateQuantity(
            @PathVariable Long id,
            @RequestBody Map<String, Integer> body) {
        return medicines.findById(id)
                .map(m -> {
                    if (body.containsKey("quantity")) {
                        m.setQuantity(body.get("quantity"));
                    } else if (body.containsKey("delta")) {
                        m.setQuantity(m.getQuantity() + body.get("delta"));
                    }
                    MedicineAvailability updated = medicines.save(m);
                    return ResponseEntity.ok(new MedicineStockResponse(
                            updated.getId(),
                            updated.getMedicineName(),
                            updated.getStrength(),
                            updated.getQuantity(),
                            updated.getPharmacy().getId(),
                            updated.getPharmacy().getName(),
                            updated.getPharmacy().getAddress(),
                            updated.getPharmacy().getPhone()
                    ));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // Delete a medicine stock record
    @DeleteMapping("/medicines/{id}")
    public ResponseEntity<Void> deleteMedicine(@PathVariable Long id) {
        if (!medicines.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        medicines.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    public record MedicineStockResponse(
            Long id,
            String medicineName,
            String strength,
            int quantity,
            Long pharmacyId,
            String pharmacyName,
            String pharmacyAddress,
            String pharmacyPhone
    ) {}

    public record PharmacyResponse(
            Long id,
            String name,
            String address,
            String phone,
            String hours
    ) {}

    public record AddMedicineRequest(
            Long pharmacyId,
            String medicineName,
            String strength,
            int quantity
    ) {}
}
