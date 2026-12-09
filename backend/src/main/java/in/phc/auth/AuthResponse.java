package in.phc.auth;
import in.phc.account.Role;
public record AuthResponse(String token, String fullName, String email, Role role) { }
