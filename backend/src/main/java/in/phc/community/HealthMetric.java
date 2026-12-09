package in.phc.community;

import jakarta.persistence.*;

@Entity
@Table(name = "health_metrics")
public class HealthMetric {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, unique = true, length = 50) private String metricKey;
    @Column(nullable = false, length = 100) private String label;
    @Column(nullable = false) private double value;
    @Column(nullable = false, length = 60) private String unit;
    @Column(nullable = false, length = 240) private String note;
    protected HealthMetric() { }
    public HealthMetric(String metricKey, String label, double value, String unit, String note) { this.metricKey = metricKey; this.label = label; this.value = value; this.unit = unit; this.note = note; }
    public Long getId() { return id; } public String getMetricKey() { return metricKey; } public String getLabel() { return label; } public double getValue() { return value; } public String getUnit() { return unit; } public String getNote() { return note; }
}
