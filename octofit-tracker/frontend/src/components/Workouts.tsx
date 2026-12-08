import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Workout = { title: string; reason: string; minutes?: number; difficulty?: string };

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<Workout[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ suggestions: Workout[] }>('/api/workouts/suggestions/mona%40example.com')
      .then((data) => setSuggestions(data.suggestions))
      .catch((cause: Error) => setError(cause.message));
  }, []);

  return <section><h2>Workout suggestions</h2>{error ? <div role="alert">Unable to load workout suggestions: {error}</div> : suggestions === null ? <p role="status">Loading workout suggestions...</p> : suggestions.length === 0 ? <p>No workout suggestions</p> : <ul className="list-group">{suggestions.map((workout, index) => <li className="list-group-item" key={index}><strong>{workout.title}</strong><br />{workout.reason}</li>)}</ul>}</section>;
}
