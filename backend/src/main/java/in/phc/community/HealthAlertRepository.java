package in.phc.community;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface HealthAlertRepository extends JpaRepository<HealthAlert, Long> { List<HealthAlert> findTop6ByOrderByPublishedOnDesc(); }
