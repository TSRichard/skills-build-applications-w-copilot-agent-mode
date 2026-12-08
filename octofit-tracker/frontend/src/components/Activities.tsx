import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Activity = { type: string; minutes: number; points: number };

export default function Activities() {
  const [activities, setActivities] = useState<Activity[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => setActivities(data.activities))
      .catch((cause: Error) => setError(cause.message));
  }, []);

  return <section><h2>Activities</h2>{error ? <div role="alert">Unable to load activities: {error}</div> : activities === null ? <p role="status">Loading activities...</p> : activities.length === 0 ? <p>No activities</p> : <ul className="list-group">{activities.map((activity, index) => <li className="list-group-item" key={index}>{activity.type} - {activity.minutes} minutes - {activity.points} points</li>)}</ul>}</section>;
}
