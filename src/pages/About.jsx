import { Link } from 'react-router-dom';

function About() {
  return (
    <main className="simple-page">

      <section className="simple-hero">

        <span className="section-label">
          ABOUT N BOX
        </span>

        <h1>
          Cinema, reimagined.
        </h1>

        <p>
          N BOX is a cinematic movie discovery platform
          designed to make finding great movies feel as
          exciting as watching them.
        </p>

      </section>

      <section className="about-content">

        <div className="about-card">

          <h2>
            Our Mission
          </h2>

          <p>
            We bring together a visually immersive movie
            experience with powerful discovery tools.
            Search, filter, explore and discover movies
            through a modern cinematic interface.
          </p>

        </div>

        <div className="about-card">

          <h2>
            Built With React
          </h2>

          <p>
            The application uses reusable React components
            and React Router for page navigation, keeping
            each page simple and focused.
          </p>

        </div>

        <Link className="primary-button" to="/movies">
          Explore Movies
        </Link>

      </section>

    </main>
  );
}

export default About;
