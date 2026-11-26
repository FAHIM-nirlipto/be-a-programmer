package com.beaprogrammer.studentmanagement.config;

import com.beaprogrammer.studentmanagement.entity.AppUser;
import com.beaprogrammer.studentmanagement.entity.Role;
import com.beaprogrammer.studentmanagement.entity.Student;
import com.beaprogrammer.studentmanagement.repository.AppUserRepository;
import com.beaprogrammer.studentmanagement.repository.StudentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

/**
 * Creates development data at start-up (after Flyway has built the schema).
 *
 * <p>{@code @ConditionalOnProperty} means this bean only exists when {@code app.seed.enabled=true}.
 * In production you would set {@code APP_SEED_ENABLED=false} so no well-known passwords exist.
 */
@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true")
public class DataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final AppUserRepository userRepository;
    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;
    private final boolean sampleData;

    public DataSeeder(AppUserRepository userRepository, StudentRepository studentRepository,
                      PasswordEncoder passwordEncoder, @Value("${app.seed.sample-data:false}") boolean sampleData) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
        this.sampleData = sampleData;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        createUserIfMissing("admin", "admin12345", Role.ADMIN);
        createUserIfMissing("student", "student12345", Role.USER);

        if (sampleData && studentRepository.count() == 0) {
            List<Student> students = List.of(
                    new Student("Ayesha", "Khan", "ayesha@example.org", LocalDate.of(2010, 3, 14), 9),
                    new Student("Rahim", "Uddin", "rahim@example.org", LocalDate.of(2009, 7, 2), 10),
                    new Student("Fatima", "Begum", "fatima@example.org", LocalDate.of(2011, 1, 23), 8),
                    new Student("Tanvir", "Hasan", "tanvir@example.org", LocalDate.of(2008, 11, 5), 11),
                    new Student("Nusrat", "Jahan", "nusrat@example.org", LocalDate.of(2012, 5, 30), 7),
                    new Student("Imran", "Ahmed", "imran@example.org", LocalDate.of(2007, 9, 18), 12),
                    new Student("Sadia", "Islam", "sadia@example.org", LocalDate.of(2010, 12, 1), 9),
                    new Student("Arif", "Chowdhury", "arif@example.org", LocalDate.of(2013, 4, 9), 6),
                    new Student("Mitu", "Akter", "mitu@example.org", LocalDate.of(2014, 8, 21), 5),
                    new Student("Kamal", "Hossain", "kamal@example.org", LocalDate.of(2009, 2, 11), 10),
                    new Student("Lina", "Rahman", "lina@example.org", LocalDate.of(2011, 6, 6), 8),
                    new Student("Omar", "Faruk", "omar@example.org", LocalDate.of(2008, 10, 27), 11));
            studentRepository.saveAll(students);
            log.info("Seeded {} sample students", students.size());
        }
    }

    private void createUserIfMissing(String username, String password, Role role) {
        if (!userRepository.existsByUsername(username)) {
            userRepository.save(new AppUser(username, passwordEncoder.encode(password), role));
            log.info("Seeded {} account '{}' (development only!)", role, username);
        }
    }
}
