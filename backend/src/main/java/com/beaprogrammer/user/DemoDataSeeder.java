package com.beaprogrammer.user;

import com.beaprogrammer.config.AppProperties;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Local convenience: when the database is empty, create a learner and an admin so the app can be explored at once.
 * Disable with SEED_DEMO_USERS=false for any shared deployment.
 */
@Slf4j
@Component
public class DemoDataSeeder implements ApplicationRunner {

    private final UserRepository users;
    private final AuthController auth;
    private final AppProperties props;
    private final UserProfileRepository profiles;

    public DemoDataSeeder(UserRepository users, AuthController auth, AppProperties props, UserProfileRepository profiles) {
        this.users = users;
        this.auth = auth;
        this.props = props;
        this.profiles = profiles;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!props.getSeed().isEnabled() || users.count() > 0) {
            return;
        }
        auth.create("learner", "learner@example.org", "learner12345", "Demo Learner", "LEARNER");
        User admin = auth.create("admin", "admin@example.org", "admin12345", "Curriculum Admin", "ADMIN");
        // The admin goes straight to the tools; the demo learner experiences onboarding like a new user.
        profiles.findById(admin.getId()).ifPresent(p -> {
            p.setOnboarded(true);
            p.setExperienceLevel("PROFESSIONAL");
            profiles.save(p);
        });
        log.info("Seeded demo accounts: learner / learner12345 and admin / admin12345 (local use only)");
    }
}
