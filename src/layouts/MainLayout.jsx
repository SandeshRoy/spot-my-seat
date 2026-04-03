import Navbar from "../components/Navbar";

export default function MainLayout({ children }) {
  return (
    <>
      <Navbar />
      <main className="pt-28 min-h-screen bg-gray-50">
        {children}
      </main>
    </>
  );
}