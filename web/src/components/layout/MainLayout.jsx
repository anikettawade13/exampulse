import Navbar from "./Navbar";
import Footer from "./Footer";

export default function MainLayout({ children, bgClass = "bg-slate-50" }) {
  return (
    <div className={`min-h-screen flex flex-col ${bgClass}`}>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
