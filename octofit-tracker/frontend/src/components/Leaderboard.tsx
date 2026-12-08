import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Entry = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<Entry[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ leaderboard: Entry[] }>('/api/leaderboard')
      .then((data) => setLeaderboard(data.leaderboard))
      .catch((cause: Error) => setError(cause.message));
  }, []);

  return <section><h2>Leaderboard</h2>{error ? <div role="alert">Unable to load leaderboard: {error}</div> : leaderboard === null ? <p role="status">Loading leaderboard...</p> : leaderboard.length === 0 ? <p>No rankings or scores</p> : <ol className="list-group list-group-numbered">{leaderboard.map((entry) => <li className="list-group-item" key={entry.rank}><strong>{entry.teamName}</strong> - {entry.totalPoints} points</li>)}</ol>}</section>;
}
