import { AboutPreview, ContactCTA, Experiments, FeaturedWork, FocusAreas, Hero, Spine, Stack, WritingPreview } from "@/components/home/HomeSections";
import { resumeAvailable } from "@/lib/assets";

export default function HomePage() {
  const resume = resumeAvailable();
  return (
    <>
      <Hero resumeAvailable={resume} />
      <Stack />
      <Spine>
        <FeaturedWork />
        <FocusAreas />
        <Experiments />
        <AboutPreview />
        <WritingPreview />
        <ContactCTA resumeAvailable={resume} />
      </Spine>
    </>
  );
}
