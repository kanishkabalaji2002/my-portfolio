import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LabMasonry from "@/components/LabMasonry";

export default function LabPage() {
  return (
    <main className="min-h-screen bg-white pt-14 sm:pt-16">
      <Navbar />
      <LabMasonry />
      <Footer />
    </main>
  );
}
