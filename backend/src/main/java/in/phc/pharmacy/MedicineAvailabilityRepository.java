package in.phc.pharmacy;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface MedicineAvailabilityRepository extends JpaRepository<MedicineAvailability, Long> {
    List<MedicineAvailability> findByMedicineNameContainingIgnoreCaseAndQuantityGreaterThanOrderByPharmacyName(String medicineName, int quantity);
    List<MedicineAvailability> findByQuantityGreaterThanOrderByMedicineNameAsc(int quantity);
}
