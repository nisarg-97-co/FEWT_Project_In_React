import { useEffect, useState } from 'react';
import { mediaKey, useApp } from '../context/AppContext';

function ReviewSection({ movie }) {
  const { reviews, ratings, saveReview } = useApp();
  const key = mediaKey(movie);
  const [draft, setDraft] = useState(reviews[key] || '');
  const [submitted, setSubmitted] = useState(Boolean(reviews[key]));

  useEffect(() => {
    setDraft(reviews[key] || '');
    setSubmitted(Boolean(reviews[key]));
  }, [key, reviews]);

  const submitReview = (event) => {
    event.preventDefault();
    if (!draft.trim()) return;
    saveReview(movie, draft);
    setSubmitted(true);
  };

  return (
    <section className="details-section reviews-section">
      <div className="section-heading"><div><span className="section-label">YOUR REVIEW</span><h2>Review this {movie.mediaType === 'tv' ? 'series' : 'movie'}</h2></div><span className="review-count">{reviews[key] ? '1 review' : 'No reviews yet'}</span></div>
      <form className="review-composer" onSubmit={submitReview}>
        <div><strong>Write your review</strong><p>Your review is saved locally in this browser until you connect a backend.</p></div>
        <textarea value={draft} onChange={(e) => { setDraft(e.target.value); setSubmitted(false); }} placeholder={`What did you think about ${movie.title}?`} rows="5" />
        <div className="review-composer-footer"><span>{ratings[key] ? `Your score: ${ratings[key]}/10` : 'Rate the title above to add a score.'}</span><button className="primary-button" type="submit" disabled={!draft.trim()}>{submitted ? 'Update Review' : 'Post Review'}</button></div>
      </form>
      {reviews[key] && <article className="review-card own-review"><div className="review-avatar">N</div><div className="review-body"><div className="review-topline"><strong>You</strong><span>★ {ratings[key] || '—'}/10</span></div><p>{reviews[key]}</p></div></article>}
    </section>
  );
}

export default ReviewSection;
