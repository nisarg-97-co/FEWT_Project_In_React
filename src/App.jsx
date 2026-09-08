import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Movies from './pages/Movies';
import TV from './pages/TV';
import Search from './pages/Search';
import TitleDetails from './pages/TitleDetails';
import Watchlist from './pages/Watchlist';
import Profile from './pages/Profile';
import About from './pages/About';
import Contact from './pages/Contact';
import { AppProvider } from './context/AppContext';

function App() {
  return (
    <AppProvider>
      <div className="app">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/movies" element={<Movies />} />
          <Route path="/movies/:id" element={<TitleDetails />} />
          <Route path="/tv" element={<TV />} />
          <Route path="/tv/:id" element={<TitleDetails />} />
          <Route path="/search" element={<Search />} />
          <Route path="/watchlist" element={<Watchlist />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<Search />} />
        </Routes>
        <Footer />
      </div>
    </AppProvider>
  );
}

export default App;
