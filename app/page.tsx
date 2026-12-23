import dynamic from "next/dynamic";
import { Intro } from "@/components/Intro";
import { Hero } from "@/components/Hero";
import { IntroSection } from "@/components/IntroSection";

const ProjectsSection = dynamic(
  () => import("@/components/ProjectsSection").then((m) => m.ProjectsSection)
);
const FreelancingSection = dynamic(
  () =>
    import("@/components/FreelancingSection").then((m) => m.FreelancingSection)
);
const SkillsSection = dynamic(
  () => import("@/components/SkillsSection").then((m) => m.SkillsSection)
);
const AchievementsSection = dynamic(
  () =>
    import("@/components/AchievementsSection").then(
      (m) => m.AchievementsSection
    )
);
const EducationSection = dynamic(
  () => import("@/components/EducationSection").then((m) => m.EducationSection)
);
const CertificationsSection = dynamic(
  () =>
    import("@/components/CertificationsSection").then(
      (m) => m.CertificationsSection
    )
);
const ContactFooter = dynamic(
  () => import("@/components/ContactFooter").then((m) => m.ContactFooter)
);

export default function Home() {
  return (
    <>
      <Intro />
      <Hero />
      <div className="relative z-10 bg-bg">
        <IntroSection />
        <ProjectsSection />
        <FreelancingSection />
        <SkillsSection />
        <AchievementsSection />
        <EducationSection />
        <CertificationsSection />
        <ContactFooter />
      </div>
    </>
  );
}
