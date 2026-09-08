function TrailerModal({
  movie,
  onClose,
}) {
  if (!movie) {
    return null;
  }

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
    >

      <div
        className="trailer-modal"
        onClick={(event) => event.stopPropagation()}
      >

        <button
          className="modal-close"
          onClick={onClose}
          aria-label="Close trailer"
        >
          ×
        </button>

        <div className="trailer-header">
          <h2>{movie.title}</h2>
        </div>

        <div className="trailer-video">

          <iframe
            src={`https://www.youtube.com/embed/${movie.trailerYoutubeId}`}
            title={`${movie.title} trailer`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />

        </div>

      </div>

    </div>
  );
}

export default TrailerModal;