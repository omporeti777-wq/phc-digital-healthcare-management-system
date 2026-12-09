package in.phc.community;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/alerts")
@CrossOrigin(origins = "http://localhost:5173")
public class HealthAlertController {

    private final HealthAlertRepository repository;

    public HealthAlertController(HealthAlertRepository repository) {
        this.repository = repository;
    }

    // Get all alerts
    @GetMapping
    public List<HealthAlert> getAlerts() {
        return repository.findTop6ByOrderByPublishedOnDesc();
    }

    // Add a new alert
    @PostMapping
    public HealthAlert createAlert(@RequestBody HealthAlert alert) {
        return repository.save(alert);
    }

    // Edit an existing alert
    @PutMapping("/{id}")
    public ResponseEntity<HealthAlert> updateAlert(
            @PathVariable Long id,
            @RequestBody HealthAlert updatedAlert) {

        return repository.findById(id)
                .map(alert -> {

                    alert.setTitle(updatedAlert.getTitle());
                    alert.setDescription(updatedAlert.getDescription());
                    alert.setCategory(updatedAlert.getCategory());
                    alert.setPublishedOn(updatedAlert.getPublishedOn());

                    return ResponseEntity.ok(repository.save(alert));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // Delete an alert
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAlert(@PathVariable Long id) {

        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        repository.deleteById(id);

        return ResponseEntity.noContent().build();
    }
}