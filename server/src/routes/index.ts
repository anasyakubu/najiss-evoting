import { Candidate } from '../models/Candidate';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/ApiError';
import { getPresignedGetUrl } from '../services/s3.service';
import { Router } from 'express';
import authRoutes from './auth.routes';
import adminRoutes from './admin.routes';
import electionRoutes from './election.routes';
import adminResultsRoutes from './adminResults.routes';
import { positionsRouter, candidatesRouter } from './resource.routes';

const api = Router();

api.get('/health', (_req, res) =>
  res.json({ success: true, data: { status: 'ok', service: 'najiss-buk-evoting', time: new Date().toISOString() } }),
);

api.get('/candidate-images/:id([a-fA-F0-9]{24})', asyncHandler(async (req, res) => {
  const candidate = await Candidate.findById(req.params.id).select('s3Key');
  if (!candidate?.s3Key?.startsWith('najiss/elections/')) throw ApiError.notFound('Photo not found');
  res.setHeader('Cache-Control', 'no-store');
  res.redirect(await getPresignedGetUrl(candidate.s3Key));
}));

api.use('/auth', authRoutes);
api.use('/admin', adminRoutes); // dashboard, admins, students, audit
api.use('/admin/elections', adminResultsRoutes); // admin single-election reads + results/export
api.use('/elections', electionRoutes); // public + student + admin election management
api.use('/positions', positionsRouter);
api.use('/candidates', candidatesRouter);

export default api;
