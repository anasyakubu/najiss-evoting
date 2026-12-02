import { cookieOptions, clearCookieOptions } from '../utils/jwt';
import { createHash, randomBytes } from 'node:crypto';
import { Candidate } from '../models/Candidate';
import { Election } from '../models/Election';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/ApiError';
import { ok } from '../utils/respond';
import { computeResults } from '../services/results.service';

const digest = (code: string) => createHash('sha256').update(code).digest('hex');

export const issueProgressCode = asyncHandler(async (req, res) => {
  const code = randomBytes(24).toString('base64url');
  const candidate = await Candidate.findByIdAndUpdate(req.params.id, { progressHash: digest(code) });
  if (!candidate) throw ApiError.notFound('Candidate not found');
  res.setHeader('Cache-Control', 'no-store');
  ok(res, { code });
});

export const readProgress = asyncHandler(async (req, res) => {
  const code = req.method === 'POST' ? req.body.code : req.cookies?.najiss_candidate;
  if (!code && req.method === 'GET') return ok(res, null);
  if (typeof code !== 'string' || code.length !== 32) throw ApiError.unauthorized('Invalid candidate code');
  const candidate = await Candidate.findOne({ progressHash: digest(code), status: 'approved' });
  if (!candidate) throw ApiError.unauthorized('Invalid candidate code');
  const election = await Election.findById(candidate.electionId).orFail();
  const report = await computeResults(election, candidate.positionId);
  const position = report.positions.find(p => p.positionId === String(candidate.positionId));
  if (!position) throw ApiError.notFound('This office is inactive');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'POST') res.cookie('najiss_candidate', code, { ...cookieOptions(), path: '/api/auth/candidate' });
  ok(res, { name: candidate.fullName, election: election.title, position, generatedAt: report.generatedAt });
});


export const leaveProgress = asyncHandler(async (_req, res) => {
  res.clearCookie('najiss_candidate', { ...clearCookieOptions(), path: '/api/auth/candidate' });
  ok(res, { message: 'Signed out' });
});
