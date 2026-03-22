import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import UpcomingEvents from '@/components/UpcomingEvents';

const Home = () => {
  return (
    <div className="h-screen bg-white flex flex-col overflow-hidden">
      <Navbar />
      <main className="flex-1 bg-[#F8F9FB] overflow-y-auto">
        <UpcomingEvents />
      </main>
      <Footer />
    </div>
  );
};

export default Home;
