package in.phc.auth;

import in.phc.account.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {
    private final UserAccountRepository users; private final PasswordEncoder passwordEncoder; private final JwtService jwtService;
    public AuthService(UserAccountRepository users, PasswordEncoder passwordEncoder, JwtService jwtService) { this.users = users; this.passwordEncoder = passwordEncoder; this.jwtService = jwtService; }
    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (users.existsByEmailIgnoreCase(email)) throw new ResponseStatusException(HttpStatus.CONFLICT, "An account already exists for this email.");
        return responseFor(users.save(new UserAccount(email, passwordEncoder.encode(request.password()), request.fullName().trim(), request.phone().trim(), Role.PATIENT)));
    }
    public AuthResponse login(LoginRequest request) {
        UserAccount user = users.findByEmailIgnoreCase(request.email().trim()).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email or password is incorrect."));
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email or password is incorrect.");
        return responseFor(user);
    }
    private AuthResponse responseFor(UserAccount user) { return new AuthResponse(jwtService.issue(user), user.getFullName(), user.getEmail(), user.getRole()); }
}
