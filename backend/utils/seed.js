const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const User = require('../models/User.model');
const Job  = require('../models/Job.model');

const seed = async () => {
  console.log("MONGO URI:", process.env.MONGO_URI);
  await mongoose.connect(process.env.MONGO_URI);
  console.log('🌱 Seeding database...');

  await User.deleteMany({});
  await Job.deleteMany({});

  // Create employers
  const stripe = await User.create({
    name: 'Stripe Recruiting', email: 'hr@stripe.com', password: 'password123',
    role: 'employer', companyName: 'Stripe', industry: 'Fintech',
    companySize: '500+', companyWebsite: 'https://stripe.com',
    companyDesc: 'Global payments infrastructure for the internet.',
  });

  const notion = await User.create({
    name: 'Notion HR', email: 'hr@notion.so', password: 'password123',
    role: 'employer', companyName: 'Notion', industry: 'Productivity SaaS',
    companySize: '201-500', companyWebsite: 'https://notion.so',
  });

  // Create jobseeker
  await User.create({
    name: 'Alex Kim', email: 'alex@example.com', password: 'password123',
    role: 'jobseeker', headline: 'Full Stack Developer | React & Node.js',
    skills: ['React', 'Node.js', 'TypeScript', 'MongoDB', 'PostgreSQL'],
    location: 'San Francisco, CA',
  });

  // Create jobs
  await Job.insertMany([
    {
      title: 'Senior Frontend Engineer', employer: stripe._id, company: 'Stripe',
      description: 'Build the future of financial infrastructure. Work on React-based payment UIs.',
      location: 'San Francisco, CA', jobType: 'Full-time', experience: 'Senior',
      skills: ['React', 'TypeScript', 'CSS', 'GraphQL'], industry: 'Fintech',
      salaryMin: 140000, salaryMax: 180000, status: 'active', featured: true,
      responsibilities: ['Lead frontend architecture', 'Mentor junior engineers', 'Ship high-quality code'],
      qualifications: ['5+ years React experience', 'Strong TypeScript skills'],
    },
    {
      title: 'Product Designer', employer: notion._id, company: 'Notion',
      description: 'Design beautiful, intuitive experiences for millions of knowledge workers.',
      location: 'Remote', jobType: 'Remote', experience: 'Mid Level', isRemote: true,
      skills: ['Figma', 'UX Research', 'Design Systems', 'Prototyping'],
      salaryMin: 120000, salaryMax: 155000, status: 'active', featured: true,
      qualifications: ['3+ years product design experience', 'Portfolio required'],
    },
    {
      title: 'Backend Engineer (Go)', employer: stripe._id, company: 'Stripe',
      description: 'Scale our payments infrastructure to handle billions of transactions.',
      location: 'New York, NY', jobType: 'Full-time', experience: 'Senior',
      skills: ['Go', 'gRPC', 'PostgreSQL', 'Kubernetes', 'AWS'],
      salaryMin: 150000, salaryMax: 200000, status: 'active',
    },
    {
      title: 'ML Engineer', employer: notion._id, company: 'Notion',
      description: 'Build AI-powered features that make knowledge work smarter.',
      location: 'Remote', jobType: 'Remote', isRemote: true, experience: 'Mid Level',
      skills: ['Python', 'PyTorch', 'LLMs', 'Vector Databases'],
      salaryMin: 160000, salaryMax: 210000, status: 'active',
    },
  ]);

  console.log('✅ Seed complete!');
  console.log('👤 Jobseeker login: alex@example.com / password123');
  console.log('🏢 Employer login:  hr@stripe.com / password123');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
