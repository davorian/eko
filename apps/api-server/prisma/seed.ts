import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create test user
  const user = await prisma.user.upsert({
    where: { email: 'student@test.com' },
    update: {},
    create: {
      email: 'student@test.com',
      name: 'Test Student',
      role: 'STUDENT',
    },
  });

  console.log('✅ Created test user:', user.id);

  // Create student model for tracking
  const studentModel = await prisma.studentModel.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      knowledgeState: {
        algebra: 0.5,
        geometry: 0.3,
        calculus: 0.1,
      },
      errorPatterns: {},
      learningVelocity: 0.0,
    },
  });

  console.log('✅ Created student model:', studentModel.id);

  // Create sample math problems
  const problems = await Promise.all([
    prisma.problem.create({
      data: {
        title: 'Solving Linear Equations',
        description: 'Solve for x: 2x + 5 = 13',
        difficulty: 'beginner',
        topic: 'algebra',
        subtopic: 'linear_equations',
        problemData: {
          question: '2x + 5 = 13',
          answer: 'x = 4',
        },
        solution: {
          steps: [
            'Subtract 5 from both sides: 2x = 8',
            'Divide both sides by 2: x = 4',
          ],
        },
        hints: [
          'What operation can you do to both sides to isolate the term with x?',
          'Once you have 2x = 8, how do you solve for x?',
        ],
        tags: ['algebra', 'linear-equations', 'beginner'],
      },
    }),
    prisma.problem.create({
      data: {
        title: 'Quadratic Equations',
        description: 'Solve for x: x² - 5x + 6 = 0',
        difficulty: 'intermediate',
        topic: 'algebra',
        subtopic: 'quadratic_equations',
        problemData: {
          question: 'x² - 5x + 6 = 0',
          answer: 'x = 2 or x = 3',
        },
        solution: {
          steps: [
            'Factor: (x - 2)(x - 3) = 0',
            'Set each factor to zero: x - 2 = 0 or x - 3 = 0',
            'Solve: x = 2 or x = 3',
          ],
        },
        hints: [
          'Can you factor this quadratic expression?',
          'What two numbers multiply to 6 and add to -5?',
        ],
        tags: ['algebra', 'quadratic-equations', 'intermediate'],
      },
    }),
  ]);

  console.log('✅ Created', problems.length, 'sample problems');

  console.log('\n🎉 Seeding complete!');
  console.log('\nTest User:');
  console.log('  ID:', user.id);
  console.log('  Email:', user.email);
  console.log('  Name:', user.name);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('Error seeding database:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
