import { useEffect, useState } from 'react';
import { checkTmdbConnection, getTmdbCredentialStatus } from '../api/tmdb';

function TmdbStatus() {
  const [status, setStatus] = useState({ state: 'checking' });
  const credentials = getTmdbCredentialStatus();

  const runCheck = async () => {
    setStatus({ state: 'checking' });
    try {
      const result = await checkTmdbConnection(true);
      setStatus({ state: result.ok ? 'ok' : 'error', ...result });
    } catch (error) {
      setStatus({ state: 'error', message: error.message });
    }
  };

  useEffect(() => {
    let mounted = true;
    checkTmdbConnection().then((result) => {
      if (mounted) setStatus({ state: result.ok ? 'ok' : 'error', ...result });
    });
    return () => { mounted = false; };
  }, []);

  if (status.state === 'checking') {
    return <div className="tmdb-status tmdb-status-checking">TMDB • Checking connection…</div>;
  }

  if (status.state === 'ok') {
    const method = status.method === 'bearer' ? 'Read Access Token' : 'API key fallback';
    return (
      <div className="tmdb-status tmdb-status-ok" role="status">
        <span>● TMDB Connected</span>
        <small>{method}{status.warning ? ` • ${status.warning}` : ''}</small>
        <button type="button" onClick={runCheck}>Test again</button>
      </div>
    );
  }

  return (
    <div className="tmdb-status tmdb-status-error" role="alert">
      <div>
        <strong>TMDB connection problem</strong>
        <small>{status.message || 'Unable to authenticate with TMDB.'}</small>
        <small>Credentials detected: {credentials.hasReadToken ? 'Read Token' : 'no Read Token'}{credentials.hasApiKey ? ' + API key' : ''}.</small>
      </div>
      <button type="button" onClick={runCheck}>Retry connection</button>
    </div>
  );
}

export default TmdbStatus;
