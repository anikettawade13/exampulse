import MainLayout from "../components/layout/MainLayout";
import HeroSection from "../components/sections/HeroSection";
import ExamCategoriesSection from "../components/sections/ExamCategoriesSection";
import FeaturedTestsSection from "../components/sections/FeaturedTestsSection";
import WhyChooseUsSection from "../components/sections/WhyChooseUsSection";

export default function HomePage() {
  return (
    <MainLayout>
      <HeroSection />
      <ExamCategoriesSection />
      <FeaturedTestsSection />
      <WhyChooseUsSection />
    </MainLayout>
  );
}