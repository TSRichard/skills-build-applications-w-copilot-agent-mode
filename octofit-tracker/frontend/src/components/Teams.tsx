import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Team = { name: string; mascot?: string; members: string[] };

export default function Teams() {
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => setTeams(data.teams))
      .catch((cause: Error) => setError(cause.message));
  }, []);

  return <section><h2>Teams</h2>{error ? <div role="alert">Unable to load teams: {error}</div> : teams === null ? <p role="status">Loading teams...</p> : teams.length === 0 ? <p>No teams</p> : <ul className="list-group">{teams.map((team, index) => <li className="list-group-item" key={index}><strong>{team.name}</strong>{team.mascot ? ` - ${team.mascot}` : ''}{team.members?.length ? ` (${team.members.length} members)` : ' (0 members)'}</li>)}</ul>}</section>;
}
