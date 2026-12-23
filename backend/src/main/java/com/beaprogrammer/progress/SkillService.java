package com.beaprogrammer.progress;

import com.beaprogrammer.curriculum.CurriculumService;
import com.beaprogrammer.curriculum.CurriculumSnapshot;
import com.beaprogrammer.curriculum.Lang;
import com.beaprogrammer.curriculum.model.Curriculum.Challenge;
import com.beaprogrammer.curriculum.model.Curriculum.Lesson;
import com.beaprogrammer.curriculum.model.Curriculum.Module;
import com.beaprogrammer.curriculum.model.Curriculum.Stage;
import com.beaprogrammer.curriculum.model.Curriculum.Track;
import com.beaprogrammer.learning.ChallengeProgress;
import com.beaprogrammer.learning.ChallengeProgressRepository;
import com.beaprogrammer.learning.LessonProgress;
import com.beaprogrammer.learning.LessonProgressRepository;
import com.beaprogrammer.user.UserProfile;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Competency per skill (= module), computed from assessment evidence only. Opening a lesson never makes a skill
 * "mastered"; passing quizzes, solving exercises and challenges does.
 */
@Service
public class SkillService {

    /** Ordered competency scale. */
    public enum Competency { NOT_STARTED, LEARNING, PRACTICING, DEVELOPING, COMPETENT, ADVANCED }

    private final CurriculumService curriculum;
    private final LessonProgressRepository lessons;
    private final ChallengeProgressRepository challenges;

    public SkillService(CurriculumService curriculum, LessonProgressRepository lessons,
                        ChallengeProgressRepository challenges) {
        this.curriculum = curriculum;
        this.lessons = lessons;
        this.challenges = challenges;
    }

    public record SkillNode(String id, String title, String summary, int lessonCount, int lessonsCompleted,
                            int challengeCount, int challengesSolved, int averageQuiz, Competency competency,
                            boolean planned, String nextLessonId, String explanation) {
    }

    public record StageNode(String id, String title, String summary, List<SkillNode> skills) {
    }

    public record TrackSkills(String trackId, String title, int lessonCount, int lessonsCompleted, int percent,
                              int skillsTotal, int skillsCompetent, List<StageNode> stages) {
    }

    /** Snapshot of one learner's evidence, loaded once and reused for a whole page. */
    public record Evidence(Map<String, LessonProgress> lessons, Map<String, ChallengeProgress> challenges) {
        public boolean completed(String lessonId) {
            LessonProgress p = lessons.get(lessonId);
            return p != null && p.isCompleted();
        }

        public boolean solved(String challengeId) {
            ChallengeProgress p = challenges.get(challengeId);
            return p != null && p.isSolved();
        }
    }

    public Evidence evidence(Long userId) {
        return new Evidence(
                lessons.findByUserId(userId).stream().collect(Collectors.toMap(LessonProgress::getLessonId, Function.identity(), (a, b) -> a)),
                challenges.findByUserId(userId).stream().collect(Collectors.toMap(ChallengeProgress::getChallengeId, Function.identity(), (a, b) -> a)));
    }

    public TrackSkills trackSkills(Long userId, String trackId) {
        return trackSkills(evidence(userId), curriculum.track(trackId));
    }

    public TrackSkills trackSkills(Evidence ev, Track t) {
        CurriculumSnapshot snap = curriculum.get();
        List<StageNode> stages = new ArrayList<>();
        int total = 0;
        int done = 0;
        int competent = 0;
        int skills = 0;
        for (Stage s : t.stages()) {
            List<SkillNode> nodes = new ArrayList<>();
            for (Module m : s.modules()) {
                SkillNode n = skill(snap, ev, m);
                nodes.add(n);
                total += n.lessonCount();
                done += n.lessonsCompleted();
                if (!n.planned()) {
                    skills++;
                    if (n.competency().ordinal() >= Competency.COMPETENT.ordinal()) {
                        competent++;
                    }
                }
            }
            stages.add(new StageNode(s.id(), s.title(), s.summary(), nodes));
        }
        return new TrackSkills(t.id(), t.title(), total, done, total == 0 ? 0 : Math.round(100f * done / total),
                skills, competent, stages);
    }

    public SkillNode skill(CurriculumSnapshot snap, Evidence ev, Module m) {
        List<Lesson> ls = snap.lessonsOfModule(m.id());
        List<Challenge> cs = snap.challengesOfModule(m.id());
        if (ls.isEmpty() && cs.isEmpty()) {
            return new SkillNode(m.id(), m.title(), m.summary(), 0, 0, 0, 0, 0, Competency.NOT_STARTED, true, null,
                    Lang.pick("This module is planned - its lessons have not been written yet.",
                            "এই মডিউলটি পরিকল্পনায় আছে - এর লেসনগুলো এখনো লেখা হয়নি।"));
        }
        int completed = (int) ls.stream().filter(l -> ev.completed(l.id())).count();
        List<LessonProgress> lp = ls.stream().map(l -> ev.lessons().get(l.id())).filter(p -> p != null).toList();
        int avgQuiz = lp.isEmpty() ? 0 : (int) Math.round(lp.stream().mapToInt(LessonProgress::getQuizBestScore).average().orElse(0));
        List<Challenge> solved = cs.stream().filter(c -> ev.solved(c.id())).toList();
        boolean honestSolve = solved.stream().anyMatch(c -> !ev.challenges().get(c.id()).isSolutionRevealed());
        boolean hardSolved = solved.stream().anyMatch(c -> !"easy".equals(c.difficulty()));
        String next = ls.stream().filter(l -> !ev.completed(l.id())).map(Lesson::id).findFirst().orElse(null);
        Competency c = competency(ls.size(), completed, lp.size(), avgQuiz, cs.size(), solved.size(), honestSolve, hardSolved);
        return new SkillNode(m.id(), m.title(), m.summary(), ls.size(), completed, cs.size(), solved.size(), avgQuiz, c,
                false, next, explain(c, ls.size(), completed, cs.size(), solved.size()));
    }

    /** The competency rules, kept pure so they are easy to unit test and to explain on the UI. */
    static Competency competency(int lessonCount, int lessonsCompleted, int lessonsTouched, int avgQuiz,
                                 int challengeCount, int challengesSolved, boolean honestSolve, boolean hardSolved) {
        boolean allLessons = lessonsCompleted == lessonCount;
        if (lessonsTouched == 0 && challengesSolved == 0) {
            return Competency.NOT_STARTED;
        }
        int neededChallenges = challengeCount == 0 ? 0 : Math.max(1, (int) Math.ceil(challengeCount / 2.0));
        if (allLessons && challengeCount > 0 && challengesSolved == challengeCount && hardSolved && avgQuiz >= 90) {
            return Competency.ADVANCED;
        }
        if (allLessons && challengesSolved >= neededChallenges && (challengeCount == 0 || honestSolve)
                && (challengeCount > 0 || avgQuiz >= 85)) {
            return Competency.COMPETENT;
        }
        if ((lessonCount > 0 && allLessons) || challengesSolved > 0) {
            return Competency.DEVELOPING;
        }
        if (lessonsCompleted > 0) {
            return Competency.PRACTICING;
        }
        return Competency.LEARNING;
    }

    private static String explain(Competency c, int lessons, int done, int challenges, int solved) {
        return switch (c) {
            case NOT_STARTED -> Lang.pick("Not started yet.", "এখনো শুরু হয়নি।");
            case LEARNING -> Lang.pick("You have opened lessons here. Pass a lesson quiz and exercise to move on.",
                    "আপনি এখানকার লেসন খুলেছেন। এগিয়ে যেতে একটি লেসনের কুইজ ও এক্সারসাইজে পাস করুন।");
            case PRACTICING -> Lang.pick(done + " of " + lessons + " lessons completed. Finish them and solve a challenge.",
                    lessons + "টি লেসনের মধ্যে " + done + "টি শেষ হয়েছে। বাকিগুলো শেষ করুন এবং একটি চ্যালেঞ্জ সমাধান করুন।");
            case DEVELOPING -> Lang.pick("Solve at least half of the " + challenges + " challenge(s) on your own to become competent ("
                            + solved + " solved).",
                    "দক্ষ হতে " + challenges + "টি চ্যালেঞ্জের অন্তত অর্ধেক নিজে নিজে সমাধান করুন ("
                            + solved + "টি সমাধান হয়েছে)।");
            case COMPETENT -> Lang.pick("Competent: lessons passed and challenges solved without peeking at solutions.",
                    "দক্ষ: লেসনগুলো পাস করেছেন এবং সমাধান না দেখেই চ্যালেঞ্জ সমাধান করেছেন।");
            case ADVANCED -> Lang.pick("Advanced: every challenge solved, including harder ones, with excellent quiz scores.",
                    "অ্যাডভান্সড: কঠিনগুলোসহ সব চ্যালেঞ্জ সমাধান করেছেন, কুইজের স্কোরও চমৎকার।");
        };
    }

    /** First not-completed lesson of a track, in learning order. */
    public Optional<Lesson> nextLessonInTrack(Evidence ev, String trackId) {
        return curriculum.get().lessonsOfTrack(trackId).stream().filter(l -> !ev.completed(l.id())).findFirst();
    }

    /**
     * The single next step for a learner: absolute beginners finish Stage 0-2 of the foundations first; everyone else
     * continues their chosen career track.
     */
    public Optional<Lesson> recommendedLesson(Evidence ev, UserProfile profile) {
        String track = profile == null ? "fundamentals" : profile.getCareerTrack();
        if (profile != null && !"fundamentals".equals(track)
                && ("NONE".equals(profile.getExperienceLevel()) || "BEGINNER".equals(profile.getExperienceLevel()))) {
            Optional<Lesson> f = nextLessonInTrack(ev, "fundamentals");
            if (f.isPresent()) {
                return f;
            }
        }
        Optional<Lesson> main = nextLessonInTrack(ev, track);
        if (main.isPresent()) {
            return main;
        }
        if (profile != null) {
            for (String extra : profile.extraTrackList()) {
                Optional<Lesson> e = nextLessonInTrack(ev, extra);
                if (e.isPresent()) {
                    return e;
                }
            }
        }
        return Optional.empty();
    }
}
