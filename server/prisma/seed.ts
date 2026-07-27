import { PrismaClient, UserRole, SectionType, NumQuestionType, SpokenTaskType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Password hashes
  const adminPassword = await bcrypt.hash('AdminPass123!', 12);
  const candidatePassword = await bcrypt.hash('CandidatePass123!', 12);

  // 2. Admin User
  const admin = await prisma.user.upsert({
    where: { email: 'admin@examprep.pro' },
    update: {},
    create: {
      email: 'admin@examprep.pro',
      name: 'System Administrator',
      passwordHash: adminPassword,
      role: UserRole.ADMIN,
    },
  });

  // 3. Candidates
  const candidate1 = await prisma.user.upsert({
    where: { email: 'candidate@examprep.pro' },
    update: {},
    create: {
      email: 'candidate@examprep.pro',
      name: 'Default Candidate',
      passwordHash: candidatePassword,
      role: UserRole.CANDIDATE,
    },
  });

  const candidate2 = await prisma.user.upsert({
    where: { email: 'jane.candidate@examprep.pro' },
    update: {},
    create: {
      email: 'jane.candidate@examprep.pro',
      name: 'Jane Candidate',
      passwordHash: candidatePassword,
      role: UserRole.CANDIDATE,
    },
  });

  // 4. Sample Exam
  const exam = await prisma.exam.create({
    data: {
      title: 'Professional Candidate Assessment 2026',
      description: 'Comprehensive multi-module pre-employment assessment.',
      isPublished: true,
      sections: {
        create: [
          {
            type: SectionType.VIDEO,
            title: 'Module 1: Video Interview',
            order: 1,
            timeLimitSeconds: null,
            videoQuestions: {
              create: [
                {
                  text: 'Describe a situation where you had to solve a complex technical problem under strict deadlines.',
                  prepSeconds: 30,
                  recordSeconds: 180,
                  order: 1,
                },
                {
                  text: 'How do you handle constructive criticism and conflicting feedback from team members?',
                  prepSeconds: 30,
                  recordSeconds: 180,
                  order: 2,
                },
              ],
            },
          },
          {
            type: SectionType.SJT,
            title: 'Module 2: Situational Judgement Test',
            order: 2,
            timeLimitSeconds: null,
            sjtQuestions: {
              create: [
                {
                  scenario: 'A major customer bug is discovered right before a planned release deadline. The fix requires extending the deadline by 2 days.',
                  order: 1,
                  options: {
                    create: [
                      { label: 'Option A', text: 'Inform stakeholders immediately, explain risk, and push release back 2 days.', order: 1 },
                      { label: 'Option B', text: 'Deploy as scheduled and patch the bug silently later.', order: 2 },
                      { label: 'Option C', text: 'Work overnight without testing to ship on time.', order: 3 },
                    ],
                  },
                },
              ],
            },
          },
          {
            type: SectionType.NUMERICAL,
            title: 'Module 3: Numerical Reasoning',
            order: 3,
            timeLimitSeconds: 600,
            numQuestions: {
              create: [
                {
                  text: 'Company revenue grew by 15% in Q1 ($1.15M) and 20% in Q2. What is the total Q2 revenue?',
                  type: NumQuestionType.MCQ,
                  order: 1,
                  options: {
                    create: [
                      { text: '$1.38M', isCorrect: true, order: 1 },
                      { text: '$1.35M', isCorrect: false, order: 2 },
                      { text: '$1.40M', isCorrect: false, order: 3 },
                    ],
                  },
                },
              ],
            },
          },
          {
            type: SectionType.SPOKEN,
            title: 'Module 4: Spoken English',
            order: 4,
            timeLimitSeconds: null,
            spokenQuestions: {
              create: [
                {
                  type: SpokenTaskType.READ_ALOUD,
                  prompt: 'Effective software engineering requires clear communication, rapid adaptation to change, and robust problem-solving skills.',
                  order: 1,
                },
              ],
            },
          },
        ],
      },
    },
  });

  console.log(`Seeded Exam: ${exam.title} (${exam.id})`);
  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
