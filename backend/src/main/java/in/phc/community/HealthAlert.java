package in.phc.community;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "health_alerts")
public class HealthAlert {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, length = 160) private String title;
    @Column(nullable = false, length = 800) private String description;
    @Column(nullable = false, length = 30) private String category;
    @Column(nullable = false) private LocalDate publishedOn;
    protected HealthAlert() { }
    public HealthAlert(String title, String description, String category, LocalDate publishedOn) { this.title = title; this.description = description; this.category = category; this.publishedOn = publishedOn; }
    public Long getId() {
    return id;
}

public String getTitle() {
    return title;
}

public String getDescription() {
    return description;
}

public String getCategory() {
    return category;
}

public LocalDate getPublishedOn() {
    return publishedOn;
}

public void setTitle(String title) {
    this.title = title;
}

public void setDescription(String description) {
    this.description = description;
}

public void setCategory(String category) {
    this.category = category;
}

public void setPublishedOn(LocalDate publishedOn) {
    this.publishedOn = publishedOn;
}
}
