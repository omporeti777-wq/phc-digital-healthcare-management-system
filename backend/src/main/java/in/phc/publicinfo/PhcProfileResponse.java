package in.phc.publicinfo;

import java.util.List;

public record PhcProfileResponse(
        String name,
        String location,
        String phone,
        String emergencyPhone,
        String ambulancePhone,
        String opdHours,
        String emergencyService,
        Double latitude,
        Double longitude,
        List<String> doctors,
        List<String> services,
        List<String> diagnostics
) {}
