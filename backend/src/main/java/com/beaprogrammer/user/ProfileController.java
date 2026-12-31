package com.beaprogrammer.user;

import com.beaprogrammer.common.error.ApiException;
import com.beaprogrammer.config.AppProperties;
import com.beaprogrammer.curriculum.CurriculumService;
import com.beaprogrammer.security.CurrentUser;
import com.beaprogrammer.security.RateLimitGuard;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.Clock;
import java.util.List;

/** The learner's own account, onboarding answers and preferences. */
@RestController
@RequestMapping("/api/me")
public class ProfileController {

    public static final List<String> MENTOR_MODES = List.of("BEGINNER_TEACHER", "SENIOR_DEVELOPER", "DEBUGGING_MENTOR",
            "CODE_REVIEWER", "INTERVIEWER", "PROJECT_SUPERVISOR", "ARCHITECTURE_MENTOR", "SOCRATIC_TUTOR");

    private final UserRepository users;
    private final UserProfileRepository profiles;
    private final CurriculumService curriculum;
    private final Clock clock;
    private final PasswordEncoder encoder;
    private final RateLimitGuard guard;
    private final AppProperties props;

    public ProfileController(UserRepository users, UserProfileRepository profiles, CurriculumService curriculum,
                             Clock clock, PasswordEncoder encoder, RateLimitGuard guard, AppProperties props) {
        this.users = users;
        this.profiles = profiles;
        this.curriculum = curriculum;
        this.clock = clock;
        this.encoder = encoder;
        this.guard = guard;
        this.props = props;
    }

    public record ProfileDto(boolean onboarded, String experienceLevel, String careerTrack, List<String> extraTracks,
                             int dailyMinutes, int studyDaysPerWeek, int targetMonths, String language,
                             boolean hasLocalEnv, String theme, String reminderTime, String mentorMode) {
        static ProfileDto of(UserProfile p) {
            return new ProfileDto(p.isOnboarded(), p.getExperienceLevel(), p.getCareerTrack(), p.extraTrackList(),
                    p.getDailyMinutes(), p.getStudyDaysPerWeek(), p.getTargetMonths(), p.getLanguage(),
                    p.isHasLocalEnv(), p.getTheme(), p.getReminderTime(), p.getMentorMode());
        }
    }

    public record MeResponse(AuthController.UserDto user, ProfileDto profile) {
    }

    @GetMapping
    public MeResponse me() {
        Long id = CurrentUser.id();
        User u = users.findById(id).orElseThrow(() -> ApiException.unauthorized(
                com.beaprogrammer.curriculum.Lang.pick("Account not found", "অ্যাকাউন্টটি পাওয়া যায়নি")));
        return new MeResponse(AuthController.UserDto.of(u), ProfileDto.of(profile(id)));
    }

    /** Every field is optional; only the ones sent are changed. Sending onboarded=true finishes onboarding. */
    public record ProfileUpdate(
            @Pattern(regexp = "NONE|BEGINNER|SOME|PROFESSIONAL") String experienceLevel,
            String careerTrack,
            @Size(max = 8) List<String> extraTracks,
            @Min(10) @Max(600) Integer dailyMinutes,
            @Min(1) @Max(7) Integer studyDaysPerWeek,
            @Min(1) @Max(60) Integer targetMonths,
            @Pattern(regexp = "en|bn") String language,
            Boolean hasLocalEnv,
            @Pattern(regexp = "system|light|dark") String theme,
            @Pattern(regexp = "^$|^([01]\\d|2[0-3]):[0-5]\\d$") String reminderTime,
            String mentorMode,
            @Size(max = 60) String displayName,
            Boolean onboarded) {
    }

    @PutMapping("/profile")
    @Transactional
    public MeResponse update(@Valid @RequestBody ProfileUpdate req) {
        Long id = CurrentUser.id();
        UserProfile p = profile(id);
        if (req.careerTrack() != null) {
            requireTrack(req.careerTrack());
            p.setCareerTrack(req.careerTrack());
        }
        if (req.extraTracks() != null) {
            req.extraTracks().forEach(this::requireTrack);
            p.setExtraTracks(String.join(",", req.extraTracks().stream().distinct()
                    .filter(t -> !t.equals(p.getCareerTrack())).toList()));
        }
        if (req.experienceLevel() != null) {
            p.setExperienceLevel(req.experienceLevel());
        }
        if (req.dailyMinutes() != null) {
            p.setDailyMinutes(req.dailyMinutes());
        }
        if (req.studyDaysPerWeek() != null) {
            p.setStudyDaysPerWeek(req.studyDaysPerWeek());
        }
        if (req.targetMonths() != null) {
            p.setTargetMonths(req.targetMonths());
        }
        if (req.language() != null) {
            p.setLanguage(req.language());
        }
        if (req.hasLocalEnv() != null) {
            p.setHasLocalEnv(req.hasLocalEnv());
        }
        if (req.theme() != null) {
            p.setTheme(req.theme());
        }
        if (req.reminderTime() != null) {
            p.setReminderTime(req.reminderTime().isBlank() ? null : req.reminderTime());
        }
        if (req.mentorMode() != null) {
            if (!MENTOR_MODES.contains(req.mentorMode())) {
                throw ApiException.validation("mentorMode",
                        com.beaprogrammer.curriculum.Lang.pick("unknown mentor mode", "অজানা মেন্টর মোড"));
            }
            p.setMentorMode(req.mentorMode());
        }
        if (Boolean.TRUE.equals(req.onboarded())) {
            p.setOnboarded(true);
        }
        p.setUpdatedAt(clock.instant());
        profiles.save(p);
        User u = users.findById(id).orElseThrow();
        if (req.displayName() != null && !req.displayName().isBlank()) {
            u.setDisplayName(req.displayName().trim());
        }
        return new MeResponse(AuthController.UserDto.of(u), ProfileDto.of(p));
    }

    public record PasswordChange(@NotBlank String currentPassword,
                                 @NotBlank @Size(min = 8, max = 100, message = "must be at least 8 characters") String newPassword) {
    }

    @PostMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void changePassword(@Valid @RequestBody PasswordChange req) {
        Long id = CurrentUser.id();
        guard.check("password", String.valueOf(id), props.getRateLimit().getLoginPerMinute());
        User u = users.findById(id).orElseThrow();
        if (!encoder.matches(req.currentPassword(), u.getPasswordHash())) {
            throw ApiException.validation("currentPassword",
                    com.beaprogrammer.curriculum.Lang.pick("is not correct", "সঠিক নয়"));
        }
        u.setPasswordHash(encoder.encode(req.newPassword()));
    }

    private void requireTrack(String id) {
        if (curriculum.get().track(id).isEmpty()) {
            throw ApiException.validation("careerTrack",
                    com.beaprogrammer.curriculum.Lang.pick("unknown track " + id, "অজানা ট্র্যাক " + id));
        }
    }

    private UserProfile profile(Long id) {
        return profiles.findById(id).orElseGet(() -> {
            UserProfile p = new UserProfile();
            p.setUserId(id);
            p.setUpdatedAt(clock.instant());
            return profiles.save(p);
        });
    }
}
