package in.phc.pharmacy;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "medicine_availability")
public class MedicineAvailability {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(optional = false) @JoinColumn(name = "pharmacy_id") private Pharmacy pharmacy;
    @Column(nullable = false, length = 120) private String medicineName;
    @Column(nullable = false, length = 50) private String strength;
    @Column(nullable = false) private int quantity;
    @Column(nullable = false) private Instant updatedAt = Instant.now();
    protected MedicineAvailability() { }
    public MedicineAvailability(Pharmacy pharmacy, String medicineName, String strength, int quantity) { this.pharmacy = pharmacy; this.medicineName = medicineName; this.strength = strength; this.quantity = quantity; }
    public Long getId() { return id; }
    public Pharmacy getPharmacy() { return pharmacy; }
    public String getMedicineName() { return medicineName; }
    public String getStrength() { return strength; }
    public int getQuantity() { return quantity; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setQuantity(int quantity) { this.quantity = Math.max(0, quantity); this.updatedAt = Instant.now(); }
}
