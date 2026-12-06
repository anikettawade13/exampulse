import Navbar from "./Navbar";
import Footer from "./Footer";

export default function MainLayout({ children }) {
  return (
    <div className="tb-shell">
      <Navbar />
      <main className="tb-main">{children}</main>
      <Footer />
    </div>
  );
}
