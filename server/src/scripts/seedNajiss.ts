import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { Types } from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/db';
import { env } from '../config/env';
import { Admin } from '../models/Admin';
import { Candidate } from '../models/Candidate';
import { Election } from '../models/Election';
import { Position } from '../models/Position';
import { Student } from '../models/Student';
import { importStudents } from '../services/student.service';

function seedId(key: string) {
  return new Types.ObjectId(createHash('sha256').update('najiss-2025-26/' + key).digest('hex').slice(0, 24));
}

async function seed() {
  const data = path.resolve(__dirname, '../../data');
  const register = fs.readFileSync(path.join(data, 'jigawa-register.csv'));
  const slate: Record<string, string[]> = JSON.parse(fs.readFileSync(path.join(data, 'nominations.json'), 'utf8'));
  await connectDatabase();
  try {
    const admin = await Admin.findOne({ username: env.SUPER_ADMIN_USERNAME, role: 'super_admin', isActive: true }).orFail(new Error('Run seed:admin first.'));
    await Promise.all([Student.init(), Election.init(), Candidate.init(), Position.init()]);
    const report = await importStudents(register, admin.id, 'jigawa-register.csv', undefined, { activateImmediately: true, updateExisting: false });
    console.log('Register', { inserted: report.inserted, skipped: report.skipped, invalid: report.invalid });
    if (report.errors.some(e => e.reason !== 'Missing local government area')) throw new Error('Review voter import errors in the committee dashboard.');
    const electionId = seedId('election');
    const start = new Date(Date.now() + 7 * 86400000);
    await Election.updateOne({ _id: electionId }, { $setOnInsert: {
      title: 'NAJISS BUK General Election', slug: 'najiss-general-election', status: 'draft',
      createdBy: admin._id, startDateTime: start, endDateTime: new Date(+start + 86400000),
      eligibleDepartments: [], liveResultsEnabled: false
    } }, { upsert: true });
    let displayOrder = 0;
    for (const [title, names] of Object.entries(slate)) {
      const positionId = seedId('position/' + title);
      await Position.updateOne({ _id: positionId }, { $setOnInsert: { electionId, title, displayOrder: displayOrder++ } }, { upsert: true });
      for (const [order, fullName] of names.entries()) {
        await Candidate.updateOne({ _id: seedId(title + '/' + fullName) }, { $setOnInsert: {
          electionId, positionId, fullName, displayOrder: order, status: 'approved', createdBy: admin._id
        } }, { upsert: true });
      }
    }
    console.log('NAJISS roster seeded. Set the election dates before publishing.');
  } finally {
    await disconnectDatabase();
  }
}

seed().catch(error => { console.error(error.message); process.exitCode = 1; });

