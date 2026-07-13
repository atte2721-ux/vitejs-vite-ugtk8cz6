export type Article = { id: string; title: string; category: string; icon: string; excerpt: string; readTime: string; content: string; };

export const ARTICLES: Article[] = [
  { id: "resume-tips", title: "10 Resume Writing Tips That Get You Hired", category: "Resume Writing", icon: "📄", excerpt: "Learn the key principles of writing a resume that stands out to recruiters and passes ATS systems.", readTime: "5 min read",
    content: `## 1. Start with a Strong Summary
Your professional summary is the first thing recruiters read. In 2-3 sentences, highlight your experience, key skills, and what you bring to the table.

## 2. Use Action Verbs
Begin each bullet point with a strong action verb: "Spearheaded," "Architected," "Optimized," "Delivered."

## 3. Quantify Your Achievements
Instead of "Improved sales," write "Increased sales by 35% in six months, generating $500K in additional revenue."

## 4. Tailor for Each Job
Customize your resume for each position. Mirror the language from the job description.

## 5. Keep It ATS-Friendly
Use standard section headings, avoid images/graphics, and include relevant keywords.

## 6. Use a Clean Format
Stick to a single font, consistent spacing, and clear section headers.

## 7. Limit to 1-2 Pages
For most professionals, one page is ideal. Be concise — every word should earn its place.

## 8. Include Relevant Skills
List both hard skills (technical tools) and soft skills (leadership, communication).

## 9. Proofread Carefully
A single typo can land your resume in the reject pile.

## 10. Save as PDF
Always submit your resume as a PDF to preserve formatting.` },
  { id: "cover-letter-guide", title: "How to Write a Cover Letter That Stands Out", category: "Cover Letters", icon: "✉️", excerpt: "A step-by-step guide to crafting compelling cover letters that complement your resume.", readTime: "4 min read",
    content: `## The Purpose of a Cover Letter
Your cover letter tells a story your resume can't. It explains why you're interested and how your experience makes you ideal.

## Structure That Works
1. **Opening**: Address the hiring manager by name. State the position and your enthusiasm.
2. **Body**: Highlight 1-2 relevant achievements. Connect them to the company's needs.
3. **Closing**: Reiterate interest, mention your resume, and include a call to action.

## Key Tips
- **Personalize it**: Mention the company by name.
- **Don't repeat your resume**: Expand on achievements.
- **Show personality**: Let your voice come through.
- **Keep it to one page**: 250-400 words is the sweet spot.` },
  { id: "interview-guide", title: "Complete Interview Preparation Guide", category: "Interview Prep", icon: "🎤", excerpt: "Everything you need to know to ace your next interview — from preparation to follow-up.", readTime: "6 min read",
    content: `## Before the Interview
### Research the Company
- Visit their website, read their mission and values
- Check their recent news and social media
- Understand their products and target market

### Prepare Your Answers
Practice using the **STAR method**:
- **S**ituation: Set the scene
- **T**ask: What was your responsibility
- **A**ction: What you did
- **R**esult: The outcome (with numbers!)

## During the Interview
- Dress appropriately for the company culture
- Arrive 10 minutes early
- Maintain eye contact and positive body language
- Take a moment to think before answering
- Be specific — use real examples

## After the Interview
- Send a thank-you email within 24 hours
- Reference something specific from your conversation
- Follow up if you haven't heard back` },
  { id: "career-advice", title: "Career Growth Strategies for 2026", category: "Career Advice", icon: "🚀", excerpt: "Actionable strategies to advance your career, whether you're just starting or aiming for leadership.", readTime: "5 min read",
    content: `## Set Clear Goals
Define what success looks like for you in 1, 3, and 5 years. Break these into quarterly milestones.

## Keep Learning
- Take online courses in your field
- Read industry publications
- Attend conferences and webinars
- Use Skill Tests to identify knowledge gaps

## Build Your Network
- Connect with colleagues on LinkedIn
- Attend industry meetups
- Help others without expecting anything in return

## Develop Soft Skills
- **Communication**: Practice clear, concise writing and speaking
- **Leadership**: Take initiative on projects
- **Problem-solving**: Approach challenges with a solutions mindset` },
  { id: "workplace-communication", title: "Effective Workplace Communication", category: "Workplace Skills", icon: "💬", excerpt: "Master the communication skills that make you indispensable at work.", readTime: "4 min read",
    content: `## The Foundation: Active Listening
- Give your full attention
- Ask clarifying questions
- Summarize what you heard to confirm understanding

## Written Communication
- **Be clear and concise**: Get to the point quickly
- **Use structure**: Bullet points, short paragraphs
- **Proofread**: Typos undermine credibility

## Meetings
- Come prepared with an agenda
- Contribute actively but don't dominate
- Take notes and follow up on action items

## Difficult Conversations
- Use "I" statements
- Focus on the issue, not the person
- Aim for a solution, not a win` },
  { id: "free-resources", title: "Free Learning Resources for Career Growth", category: "Resources", icon: "📚", excerpt: "A curated list of free resources to help you learn new skills and advance your career.", readTime: "3 min read",
    content: `## Free Courses
- **freeCodeCamp**: Full-stack web development, completely free with certifications
- **Coursera (audit mode)**: Access courses from top universities for free
- **Khan Academy**: Math, science, and economics fundamentals

## Coding Resources
- **MDN Web Docs**: Comprehensive web development reference
- **LeetCode (free tier)**: Practice coding interview questions
- **GitHub Learning Lab**: Learn Git and GitHub through projects

## Career Resources
- **LinkedIn Learning (free trial)**: Professional development courses
- **Glassdoor**: Company reviews and salary data
- **Indeed Career Guide**: Job search and interview tips

## Pro Tip
Set aside 30 minutes each day for learning. Consistency beats intensity.` },
];
