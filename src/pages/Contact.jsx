import { useState } from 'react';

function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    setSubmitted(true);

    setFormData({
      name: '',
      email: '',
      message: '',
    });
  };

  return (
    <main className="simple-page">

      <section className="simple-hero">

        <span className="section-label">
          CONTACT
        </span>

        <h1>
          Get in touch.
        </h1>

        <p>
          Have feedback, suggestions or questions?
          We'd love to hear from you.
        </p>

      </section>

      <section className="contact-section">

        {submitted && (
          <div className="success-message">
            Thanks! Your message has been submitted.
          </div>
        )}

        <form
          className="contact-form"
          onSubmit={handleSubmit}
        >

          <div className="form-group">

            <label htmlFor="name">
              Name
            </label>

            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Your name"
            />

          </div>

          <div className="form-group">

            <label htmlFor="email">
              Email
            </label>

            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="you@example.com"
            />

          </div>

          <div className="form-group">

            <label htmlFor="message">
              Message
            </label>

            <textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              required
              rows="6"
              placeholder="Write your message..."
            />

          </div>

          <button
            className="primary-button"
            type="submit"
          >
            Send Message
          </button>

        </form>

      </section>

    </main>
  );
}

export default Contact;