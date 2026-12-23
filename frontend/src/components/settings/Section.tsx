import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

export function Section({ icon: Icon, title, description, children, id }: { icon: LucideIcon; title: string; description?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <Card className="min-w-0" id={id}>
      <div className="mb-4 flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-strong">
          <Icon className="size-4.5" aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
        </div>
      </div>
      {children}
    </Card>
  );
}

export function SettingRow({ label, hint, children, htmlFor }: { label: string; hint?: ReactNode; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="flex flex-col gap-2 border-t border-border py-4 first:border-t-0 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="min-w-0">
        {htmlFor ? (
          <label htmlFor={htmlFor} className="text-sm font-medium">
            {label}
          </label>
        ) : (
          <p className="text-sm font-medium">{label}</p>
        )}
        {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
      </div>
      <div className="min-w-0 shrink-0">{children}</div>
    </div>
  );
}

/** `title`/`text` are the English texts; render `t(titleKey)` / `t(textKey)` so they follow the language switch. */
export const MENTOR_MODES = [
  { value: "BEGINNER_TEACHER", title: "Beginner teacher", text: "Patient, simple words, small steps and analogies.", titleKey: "account.mentorMode.beginnerTeacher", textKey: "account.mentorMode.beginnerTeacherText" },
  { value: "SENIOR_DEVELOPER", title: "Senior developer", text: "Practical, direct advice the way a teammate would give it.", titleKey: "account.mentorMode.seniorDeveloper", textKey: "account.mentorMode.seniorDeveloperText" },
  { value: "DEBUGGING_MENTOR", title: "Debugging mentor", text: "Helps you read errors and form hypotheses instead of handing you fixes.", titleKey: "account.mentorMode.debuggingMentor", textKey: "account.mentorMode.debuggingMentorText" },
  { value: "CODE_REVIEWER", title: "Code reviewer", text: "Reviews your code for correctness, readability and style.", titleKey: "account.mentorMode.codeReviewer", textKey: "account.mentorMode.codeReviewerText" },
  { value: "INTERVIEWER", title: "Interviewer", text: "Asks interview-style questions and follow-ups.", titleKey: "account.mentorMode.interviewer", textKey: "account.mentorMode.interviewerText" },
  { value: "PROJECT_SUPERVISOR", title: "Project supervisor", text: "Keeps your project on track: scope, milestones, next steps.", titleKey: "account.mentorMode.projectSupervisor", textKey: "account.mentorMode.projectSupervisorText" },
  { value: "ARCHITECTURE_MENTOR", title: "Architecture mentor", text: "Design trade-offs, layers, data models and APIs.", titleKey: "account.mentorMode.architectureMentor", textKey: "account.mentorMode.architectureMentorText" },
  { value: "SOCRATIC_TUTOR", title: "Socratic tutor", text: "Answers with guiding questions so you discover it yourself.", titleKey: "account.mentorMode.socraticTutor", textKey: "account.mentorMode.socraticTutorText" },
] as const;
