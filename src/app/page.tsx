import { HeroSection } from "@/components/HeroSection";
import { StatsStrip } from "@/components/StatsStrip";
import { SchoolsShowcase } from "@/components/SchoolsShowcase";
import { OrefiProceduresSection } from "@/components/OrefiProceduresSection";
import { SchedulePlannerPreviewSection } from "@/components/SchedulePlannerPreviewSection";
import { NewsSection } from "@/components/NewsSection";
import { CampusLifeSection } from "@/components/CampusLifeSection";
import { getScopeContent } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const { posts: facultyPosts } = getScopeContent("facultad");

  return (
    <>
      <HeroSection />
      <StatsStrip />
      <SchoolsShowcase />
      <OrefiProceduresSection />
      <SchedulePlannerPreviewSection />
      <NewsSection dynamicPosts={facultyPosts} />
      <CampusLifeSection />
    </>
  );
}
