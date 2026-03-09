const asyncHandler = require('express-async-handler');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const User = require('../models/User.model');
const Job  = require('../models/Job.model');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ─── Helper: call Gemini ──────────────────────────────────────────────────────
const chat = async (systemPrompt, userMessage, jsonMode = false) => {
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash',   // free tier model
    systemInstruction: systemPrompt,
    ...(jsonMode && { generationConfig: { responseMimeType: 'application/json' } }),
  });

  const result = await model.generateContent(userMessage);
  return result.response.text();
};

// ─── Helper: multi-turn chat for chatbot ─────────────────────────────────────
const chatWithHistory = async (systemPrompt, history, newMessage) => {
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash',
    systemInstruction: systemPrompt,
  });

  // Convert history to Gemini format (role: user/model)
  const geminiHistory = history.map(msg => ({
    role:  msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }));

  const chatSession = model.startChat({ history: geminiHistory });
  const result = await chatSession.sendMessage(newMessage);
  return result.response.text();
};

// ─── @route  POST /api/ai/parse-resume ───────────────────────────────────────
const parseResume = asyncHandler(async (req, res) => {
  const { resumeText } = req.body;
  if (!resumeText) { res.status(400); throw new Error('Resume text required'); }

  const result = await chat(
    `You are a resume parser. Extract structured data and return ONLY valid JSON with keys:
    skills (array of strings), experience (array of {title, company, duration, description}),
    education (array of {degree, institution, year}), summary (string, 2-3 sentences about the candidate).
    Return nothing else — just the JSON object.`,
    resumeText,
    true
  );

  const parsed = JSON.parse(result);
  res.json({ success: true, parsed });
});

// ─── Background: parse resume and save to user ───────────────────────────────
const parseResumeWithAI = async (userId, resumeUrl) => {
  try {
    const user = await User.findById(userId);
    user.parsedResume = {
      skills:     user.skills || [],
      experience: [],
      education:  [],
      summary:    'Resume uploaded. AI parsing will extract details shortly.',
      parsedAt:   new Date(),
    };
    await user.save();
  } catch (err) {
    console.error('Resume parse error:', err.message);
  }
};

// ─── @route  POST /api/ai/match-jobs ─────────────────────────────────────────
const matchJobs = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const jobs = await Job.find({ status: 'active' }).limit(50).lean();

  const userProfile = {
    skills:     user.skills,
    headline:   user.headline,
    jobType:    user.jobType,
    location:   user.location,
    experience: user.experience?.map(e => e.title),
  };

  const result = await chat(
    `You are a job matching AI. Given a candidate profile and job list, return ONLY a JSON object with key "matches":
    an array of { jobId, score (0-100), reason (one sentence) } for the top 5 best matching jobs.
    Only include jobs where score > 50. Return nothing else — just the JSON.`,
    JSON.stringify({
      profile: userProfile,
      jobs: jobs.map(j => ({ id: j._id, title: j.title, skills: j.skills, jobType: j.jobType, location: j.location })),
    }),
    true
  );

  const { matches } = JSON.parse(result);
  const matchedJobIds = matches.map(m => m.jobId);

  const matchedJobs = await Job.find({ _id: { $in: matchedJobIds } })
    .populate('employer', 'companyName companyLogo')
    .lean();

  const enriched = matchedJobs.map(job => ({
    ...job,
    aiScore:  matches.find(m => m.jobId === job._id.toString())?.score,
    aiReason: matches.find(m => m.jobId === job._id.toString())?.reason,
  })).sort((a, b) => b.aiScore - a.aiScore);

  res.json({ success: true, matches: enriched });
});

// ─── @route  POST /api/ai/cover-letter ───────────────────────────────────────
const generateCoverLetter = asyncHandler(async (req, res) => {
  const { jobTitle, companyName, jobDescription, userProfile } = req.body;

  const letter = await chat(
    `You are a professional cover letter writer. Write compelling, personalized cover letters 
    that are 3 paragraphs long. Be specific, confident, and authentic. Avoid generic phrases.`,
    `Write a cover letter for:
    Position: ${jobTitle} at ${companyName}
    Job Description: ${jobDescription?.substring(0, 500)}
    Candidate: ${JSON.stringify(userProfile)}`
  );

  res.json({ success: true, coverLetter: letter });
});

// ─── @route  POST /api/ai/score-resume ───────────────────────────────────────
const scoreResume = asyncHandler(async (req, res) => {
  const { resumeText, jobDescription } = req.body;

  const result = await chat(
    `You are an ATS and resume expert. Evaluate a resume against a job description.
    Return ONLY valid JSON with this exact shape:
    { overallScore: number, atsScore: number,
      sections: { skills: { score: number, feedback: string }, experience: { score: number, feedback: string },
                  education: { score: number, feedback: string }, formatting: { score: number, feedback: string } },
      strengths: [string], improvements: [string], keywordsFound: [string], keywordsMissing: [string] }`,
    `Resume: ${resumeText?.substring(0, 1000)}\n\nJob Description: ${jobDescription?.substring(0, 500)}`,
    true
  );

  res.json({ success: true, analysis: JSON.parse(result) });
});

// ─── @route  POST /api/ai/chatbot ────────────────────────────────────────────
const chatbot = asyncHandler(async (req, res) => {
  const { message, history = [] } = req.body;

  const systemPrompt = `You are Hiro, a friendly and knowledgeable AI career assistant on Hireloop job portal.
  Help users with: job search tips, resume writing, interview prep, career advice, and salary negotiation.
  Be concise, practical, and encouraging. Keep responses under 150 words unless detailed explanation is needed.
  If asked about specific jobs on the platform, suggest they use the search feature.`;

  const reply = await chatWithHistory(systemPrompt, history.slice(-10), message);
  res.json({ success: true, reply });
});

module.exports = {
  parseResume, parseResumeWithAI, matchJobs,
  generateCoverLetter, scoreResume, chatbot,
};