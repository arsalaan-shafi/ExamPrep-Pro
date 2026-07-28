import { PrismaClient, UserRole, SectionType, NumQuestionType, SpokenTaskType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting ExamPrep Pro Database Seeding...');

  // 1. Password hashes
  const adminPassword = await bcrypt.hash('AdminPass123!', 12);
  const candidatePassword = await bcrypt.hash('CandidatePass123!', 12);

  // 2. Admin User
  const admin = await prisma.user.upsert({
    where: { email: 'admin@examprep.pro' },
    update: {
      passwordHash: adminPassword,
    },
    create: {
      email: 'admin@examprep.pro',
      name: 'System Administrator',
      passwordHash: adminPassword,
      role: UserRole.ADMIN,
    },
  });
  console.log(`Seeded Admin User: ${admin.email}`);

  // 3. Candidate Users
  const candidate1 = await prisma.user.upsert({
    where: { email: 'candidate@examprep.pro' },
    update: {
      passwordHash: candidatePassword,
    },
    create: {
      email: 'candidate@examprep.pro',
      name: 'Default Candidate',
      passwordHash: candidatePassword,
      role: UserRole.CANDIDATE,
    },
  });
  console.log(`Seeded Default Candidate: ${candidate1.email}`);

  const candidate2 = await prisma.user.upsert({
    where: { email: 'jane.candidate@examprep.pro' },
    update: {
      passwordHash: candidatePassword,
    },
    create: {
      email: 'jane.candidate@examprep.pro',
      name: 'Jane Candidate',
      passwordHash: candidatePassword,
      role: UserRole.CANDIDATE,
    },
  });
  console.log(`Seeded Second Candidate: ${candidate2.email}`);

  // 4. Clean existing exams if any to prevent duplicate constraint issues
  await prisma.exam.deleteMany({ where: { title: 'Professional Candidate Assessment 2026' } });

  // 5. Create Complete Multi-Module Exam (ALL 6 SECTIONS)
  const exam = await prisma.exam.create({
    data: {
      title: 'Professional Candidate Assessment 2026',
      description: 'Comprehensive SHL / AMCAT multi-module pre-employment talent assessment suite covering Video, SJT, Numerical, Reading, Typing, and Spoken English.',
      isPublished: true,
      sections: {
        create: [
          // Module 1: Video Interview
          {
            type: SectionType.VIDEO,
            title: 'Module 1: Video Interview',
            order: 1,
            timeLimitSeconds: 600,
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
          // Module 2: Situational Judgement (SJT)
          {
            type: SectionType.SJT,
            title: 'Module 2: Situational Judgement Test',
            order: 2,
            timeLimitSeconds: 300,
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
          // Module 3: Numerical Reasoning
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
                {
                  text: 'If a project budget is $50,000 and 65% has been spent on development, how much budget remains for testing and deployment?',
                  type: NumQuestionType.MCQ,
                  order: 2,
                  options: {
                    create: [
                      { text: '$17,500', isCorrect: true, order: 1 },
                      { text: '$15,000', isCorrect: false, order: 2 },
                      { text: '$20,000', isCorrect: false, order: 3 },
                    ],
                  },
                },
              ],
            },
          },
          // Module 4: Reading Comprehension
          {
            type: SectionType.READING,
            title: 'Module 4: Reading Comprehension',
            order: 4,
            timeLimitSeconds: 600,
            readingPassages: {
              create: [
                {
                  title: 'Distributed Systems and Eventual Consistency',
                  category: 'Technical',
                  difficulty: 'Medium',
                  estimatedReadingTime: 3,
                  body: 'In modern distributed computing architecture, achieving high availability often requires sacrificing strict real-time consistency, a principle formalized by the CAP theorem. Eventual consistency guarantees that, given no new updates, all replicas will eventually return the last updated value. This paradigm relies heavily on conflict-free replicated data types (CRDTs) and vector clocks to resolve concurrent state mutations across geographically distributed data centers without requiring heavy locks or blocking consensus protocols.',
                  isPublished: true,
                  questions: {
                    create: [
                      {
                        questionType: 'main_idea',
                        prompt: 'What is the central theme of the passage?',
                        order: 1,
                        options: {
                          create: [
                            { text: 'Trade-offs between availability and consistency in distributed data systems', isCorrect: true, order: 1 },
                            { text: 'Hardware limits of vector clocks in single-node databases', isCorrect: false, order: 2 },
                            { text: 'Replacing cloud networks with monolithic architectures', isCorrect: false, order: 3 },
                          ],
                        },
                      },
                      {
                        questionType: 'inference',
                        prompt: 'What can be inferred about consensus protocols with heavy locking?',
                        order: 2,
                        options: {
                          create: [
                            { text: 'They prioritize immediate consistency over high availability', isCorrect: true, order: 1 },
                            { text: 'They eliminate all network latency in cross-region replication', isCorrect: false, order: 2 },
                            { text: 'They run faster than CRDT mutations', isCorrect: false, order: 3 },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
          // Module 5: Typing Assessment
          {
            type: SectionType.TYPING,
            title: 'Module 5: Typing & Written Assessment',
            order: 5,
            timeLimitSeconds: 600,
            typingPrompts: {
              create: [
                {
                  title: 'Artificial Intelligence in Software Engineering',
                  category: 'Technology',
                  text: 'Artificial intelligence is fundamentally transforming software engineering by automating routine code generation, accelerating test case creation, and optimizing system architectures. Developers who master collaborative AI tools will significantly enhance productivity while ensuring software robustness and architectural elegance.',
                  timeLimit: 600,
                  isPublished: true,
                },
              ],
            },
          },
          // Module 6: Spoken English
          {
            type: SectionType.SPOKEN,
            title: 'Module 6: Spoken English AI',
            order: 6,
            timeLimitSeconds: 300,
            spokenQuestions: {
              create: [
                {
                  type: SpokenTaskType.READ_ALOUD,
                  prompt: 'Effective software engineering requires clear communication, rapid adaptation to change, and robust problem-solving skills.',
                  prepSeconds: 30,
                  recordSeconds: 60,
                  order: 1,
                },
              ],
            },
          },
        ],
      },
    },
  });

  console.log(`Seeded Comprehensive Exam: "${exam.title}" (ID: ${exam.id})`);
  console.log('Database Seeding Completed Successfully!');
}

main()
  .catch((e) => {
    console.error('Seeding Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
