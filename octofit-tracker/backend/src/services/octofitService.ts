import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object') throw new HttpError(400, 'Invalid activity');
  const { userId, teamId, type, minutes } = input as Record<string, unknown>;
  if (typeof userId !== 'string' || typeof teamId !== 'string' ||
      typeof type !== 'string' || !type.trim() ||
      typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes <= 0) {
    throw new HttpError(400, 'Activity requires userId, teamId, type, and positive minutes');
  }
  if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(teamId)) {
    throw new HttpError(400, 'Activity references must be valid IDs');
  }
  const [user, team] = await Promise.all([User.findById(userId), Team.findById(teamId)]);
  if (!user || !team) throw new HttpError(404, 'Activity references a missing user or team');
  return Activity.create({ user: user._id, team: team._id, type: type.trim(), minutes, points: minutes, occurredAt: new Date() });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!input || typeof input !== 'object') throw new HttpError(400, 'Invalid team');
  const { name, mascot, members } = input as Record<string, unknown>;
  if (typeof name !== 'string' || !name.trim()) throw new HttpError(400, 'Team name is required');
  if (typeof mascot !== 'string' || !mascot.trim()) throw new HttpError(400, 'Team mascot is required');
  let memberIds: mongoose.Types.ObjectId[] = [];
  if (members !== undefined) {
    if (!Array.isArray(members) || members.some((member) => typeof member !== 'string' || !mongoose.isValidObjectId(member))) {
      throw new HttpError(400, 'Team members must be valid user IDs');
    }
    const foundMembers = await Promise.all(members.map((member) => User.findById(member as string)));
    if (foundMembers.some((member) => !member)) throw new HttpError(404, 'Team contains a missing member');
    memberIds = foundMembers.map((member) => member!._id);
  }
  return Team.create({ name: name.trim(), mascot: mascot.trim(), members: memberIds.map((member) => member?._id) });
}

export async function getLeaderboard() {
  const entries = await Activity.aggregate([
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    { $sort: { totalPoints: -1 } },
  ]);
  const teams = await Team.find({ _id: { $in: entries.map((entry) => entry._id) } }).lean();
  const names = new Map(teams.map((team) => [team._id.toString(), team.name]));
  return entries
    .filter((entry) => names.has(entry._id.toString()))
    .map((entry, index) => ({ teamName: names.get(entry._id.toString()), totalPoints: entry.totalPoints, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail.toLowerCase().trim() }).lean();
  if (!user) throw new HttpError(404, 'User not found');
  const recent = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const recentFocus = recent?.type === 'run' ? 'endurance' : recent?.type === 'strength' ? 'strength' : recent?.type === 'cycle' ? 'endurance' : undefined;
  const focus = recentFocus ?? user.fitnessGoal;
  const matching = await Workout.find({ focus }).lean();
  const fallback = matching.length ? matching : await Workout.find().lean();
  return fallback.slice(0, 3).map((workout) => ({
    ...workout,
    reason: `This ${workout.focus} workout matches ${recent?.type ? `your recent ${recent.type} activity` : `your ${focus} goal`}.`,
  }));
}

export { User };
