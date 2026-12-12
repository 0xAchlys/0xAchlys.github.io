import Header from "@/components/chrome/Header";
import AboutSection from "@/components/sections/AboutSection";
import ContactSection from "@/components/sections/ContactSection";
import ExperienceSection from "@/components/sections/ExperienceSection";
import Hero from "@/components/sections/Hero";
import WorkSection from "@/components/sections/WorkSection";

export default function Home() {
  return (
    <main className="min-h-svh bg-taupe p-[10px] sm:p-[14px]">
      <div className="relative flex min-h-[calc(100svh-20px)] flex-1 flex-col overflow-clip rounded-lg bg-obsidian sm:min-h-[calc(100svh-28px)] sm:rounded-xl">
        {/* Shared subtle background grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35 will-change-transform"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(94,80,63,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(73,17,28,0.25) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
        <Header />
        <Hero />
        <AboutSection />
        <ExperienceSection />
        <WorkSection />
        <ContactSection />
      </div>
    </main>
  );
}
