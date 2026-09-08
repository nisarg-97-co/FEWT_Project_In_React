import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="footer">

      <div className="footer-container">

        <div className="footer-brand">

          <Link to="/" className="footer-logo">
            NT BOX
          </Link>

          <p>
            Your cinematic destination for discovering
            unforgettable movies and TV shows.
          </p>

        </div>

        <div className="footer-column">

          <h4>
            Explore
          </h4>

          <Link to="/">
            Home
          </Link>

          <Link to="/movies">
            Movies
          </Link>

          <Link to="/tv">
            TV Shows
          </Link>

        </div>

        <div className="footer-column">

          <h4>
            Company
          </h4>

          <Link to="/about">
            About
          </Link>

          <Link to="/contact">
            Contact
          </Link>

        </div>

        <div className="footer-column">

          <h4>
            Follow
          </h4>

          <a href="#instagram">
            Instagram
          </a>

          <a href="#youtube">
            YouTube
          </a>

          <a href="#twitter">
            Twitter
          </a>

        </div>

      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} N BOX. All rights reserved.
        </p>
        <p className="tmdb-attribution">This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
      </div>

    </footer>
  );
}

export default Footer;
