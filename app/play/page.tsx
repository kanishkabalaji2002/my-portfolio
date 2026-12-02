import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Lab3DScroll from "@/components/Lab3DScroll";

export default function LabPage() {
  return (
    <main className="min-h-screen bg-white pt-14 sm:pt-16">
      <Navbar />
      <Lab3DScroll />
      <Footer />
    </main>
  );
}
