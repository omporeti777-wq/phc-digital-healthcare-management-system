package in.phc.config;

import in.phc.account.Role;
import in.phc.account.UserAccount;
import in.phc.account.UserAccountRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class BootstrapAdmin {
    @Bean
    CommandLineRunner createAdminIfConfigured(UserAccountRepository users, PasswordEncoder encoder,
                                               @Value("${ADMIN_EMAIL:admin@phc.in}") String email,
                                               @Value("${ADMIN_PASSWORD:admin123}") String password) {
        return args -> {
            if (!email.isBlank() && !password.isBlank() && !users.existsByEmailIgnoreCase(email)) {
                users.save(new UserAccount(email.trim().toLowerCase(), encoder.encode(password), "PHC Administrator", "Not set", Role.ADMIN));
            }
        };
    }
}
