package in.phc.pharmacy;

import jakarta.persistence.*;

@Entity
@Table(name = "pharmacies")
public class Pharmacy {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, length = 100) private String name;
    @Column(nullable = false, length = 200) private String address;
    @Column(nullable = false, length = 20) private String phone;
    @Column(nullable = false, length = 80) private String hours;
    protected Pharmacy() { }
    public Pharmacy(String name, String address, String phone, String hours) { this.name = name; this.address = address; this.phone = phone; this.hours = hours; }
    public Long getId() { return id; } public String getName() { return name; } public String getAddress() { return address; } public String getPhone() { return phone; } public String getHours() { return hours; }
}
