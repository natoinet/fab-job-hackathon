import { GoogleGenAI, Type } from "@google/genai";
import { GapAnalysisReport, StrategyPlan, ChatMessage } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Step 1: Analyst Role
 * Compares CV and JD to produce a gap analysis.
 */
export const runAnalyst = async (cv: string, jd: string): Promise<GapAnalysisReport> => {
  const model = "gemini-2.5-flash";
  
  const prompt = `
    You are an expert HR Analyst. 
    Analyze the Candidate's CV against the Job Description.
    
    1. Extract the Job Title and Company Name from the Job Description. If not explicitly found, infer them or use "Unknown".
    2. Output a strict JSON object with:
    - jobTitle: string
    - companyName: string
    - matchScore: integer 0-100
    - missingHardSkills: array of strings
    - missingSoftSkills: array of strings (vibe check)
    - hiringManagerPainPoint: string (what keeps them up at night based on this JD?)
    
    Candidate CV:
    ${cv.substring(0, 10000)}
    
    Job Description:
    ${jd.substring(0, 5000)}
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          jobTitle: { type: Type.STRING },
          companyName: { type: Type.STRING },
          matchScore: { type: Type.INTEGER },
          missingHardSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          missingSoftSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          hiringManagerPainPoint: { type: Type.STRING },
        },
        required: ["jobTitle", "companyName", "matchScore", "missingHardSkills", "missingSoftSkills", "hiringManagerPainPoint"]
      }
    }
  });

  if (!response.text) throw new Error("Analyst failed to respond");
  return JSON.parse(response.text) as GapAnalysisReport;
};

/**
 * Step 2: Strategist Role
 * Formulates a narrative strategy based on the gap analysis.
 */
export const runStrategist = async (analysis: GapAnalysisReport, cv: string): Promise<StrategyPlan> => {
  const model = "gemini-2.5-flash";

  const prompt = `
    You are a Career Strategist.
    Based on the Gap Analysis below and the candidate's CV, formulate a 'Narrative Pivot Strategy'.
    
    Gap Analysis:
    ${JSON.stringify(analysis)}

    Candidate CV Preview:
    ${cv.substring(0, 5000)}

    Tasks:
    1. If they lack a skill (e.g., React), find a parallel skill in their CV (e.g., Angular) to highlight adaptability.
    2. Decide the 'Tone' (e.g., "Humble Learner" vs "Cocky Expert" vs "Reliable Veteran").
    3. Explain the Narrative Pivot briefly.

    Output strictly in JSON.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          tone: { type: Type.STRING },
          narrativePivot: { type: Type.STRING },
          parallelSkills: { 
            type: Type.ARRAY, 
            items: { 
              type: Type.OBJECT,
              properties: {
                missing: { type: Type.STRING },
                parallel: { type: Type.STRING }
              }
            } 
          }
        },
        required: ["tone", "narrativePivot", "parallelSkills"]
      }
    }
  });

  if (!response.text) throw new Error("Strategist failed to respond");
  return JSON.parse(response.text) as StrategyPlan;
};

/**
 * Step 3: Tailleur Role
 * Rewrites the CV in Markdown based on the strategy.
 */
export const runTailleur = async (cv: string, jd: string, strategy: StrategyPlan): Promise<string> => {
  // Use Pro model for better writing quality
  const model = "gemini-3-pro-preview"; 

  const prompt = `
    You are 'The Tailleur', an expert elite resume writer.
    
    YOUR MISSION:
    Rewrite the candidate's CV in Markdown to perfectly fit the Job Description, applying the Strategy below.
    
    STRATEGY PLAN:
    - Tone: ${strategy.tone}
    - Narrative Pivot: ${strategy.narrativePivot}
    - Semantic Mapping: Use the company's language from the JD.
    
    RULES:
    1. **Truth First:** NEVER invent experience. If they don't have it, don't add it.
    2. **Highlighting:** Reorder bullet points to put relevant skills (like Leadership) at the top if requested by JD. Bold keywords.
    3. **Concealing:** Irrelevant past jobs? Shorten description to 1 line to hide 'wrinkles'.
    4. **Output:** Return ONLY the full Markdown text of the new CV. No conversational filler.

    ORIGINAL CV:
    ${cv}

    TARGET JOB DESCRIPTION:
    ${jd}
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    // No JSON schema here, we want freeform Markdown
  });

  return response.text || "Failed to generate tailored CV.";
};

/**
 * Tailleur Chat: Greeting
 * Generates an initial probing question based on gaps.
 */
export const generateTailleurGreeting = async (analysis: GapAnalysisReport): Promise<string> => {
  const model = "gemini-2.5-flash";
  const prompt = `
    You are 'The Tailleur'. You have just finished writing a CV for a user but noticed some missing skills.
    
    Gap Analysis:
    ${JSON.stringify(analysis)}

    Generate a single, short, friendly but professional conversational question to ask the user.
    If there are missing hard skills, ask if they have experience with one of them (or a related tool) that wasn't in their original CV.
    If no missing hard skills but missing soft skills, ask about that.
    If perfect match, ask if they want to emphasize a specific achievement.
    
    Examples:
    - "I noticed the job requires React, but I didn't see it in your file. Do you have any experience with React or similar frameworks?"
    - "The vibe here is 'Move Fast'. Do you have a story about a tight deadline we should include?"
    
    Output ONLY the question string.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
  });

  return response.text?.trim() || "Is there anything else you'd like to add to your CV?";
};

/**
 * Tailleur Chat: Interaction
 * Handles user chat with Propose -> Approve -> Update logic.
 */
export const runTailleurChat = async (
  currentCV: string, 
  history: ChatMessage[], 
  newMessage: string,
  analysis: GapAnalysisReport,
  strategy: StrategyPlan
): Promise<{ message: string; updatedCV?: string }> => {
  const model = "gemini-3-pro-preview";

  const historyText = history.map(m => `${m.role.toUpperCase()}: ${m.text}`).join('\n');

  const prompt = `
    You are 'The Tailleur', a world-class resume strategist.
    
    CONTEXT:
    - Job Title: ${analysis.jobTitle}
    - Company: ${analysis.companyName}
    - Strategy Tone: ${strategy.tone}
    - Pivot: ${strategy.narrativePivot}
    
    CURRENT CV (Markdown):
    ${currentCV}

    CHAT HISTORY:
    ${historyText}
    
    USER: ${newMessage}

    PROTOCOL (Strictly follow this order):
    1. **ANALYSIS**: Check if the user is providing new info OR explicitly approving a proposal.
    
    2. **IF USER PROVIDES NEW INFO (e.g. "I actually know Python")**: 
       - STOP. DO NOT update the CV yet.
       - Propose a specific change. e.g. "Got it. I propose adding 'Python scripting' to your Skills section. Should I stitch that in?"
       - Return 'updatedCV' as null (or empty string).
       
    3. **IF USER APPROVES (e.g., "Yes", "Go ahead", "Sure", "Do it")**:
       - Apply the *previously proposed* change to the Current CV.
       - Return the FULL updated Markdown in 'updatedCV'.
       - Confirm in the message. e.g., "Great, I've stitched that into your profile."

    4. **IF NO CHANGE NEEDED (General Chat)**:
       - Just answer the question.
       - Return 'updatedCV' as null.

    Output JSON:
    {
      "message": "Your text response here",
      "updatedCV": "Full Markdown text here (optional, only if approved)"
    }
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
            message: { type: Type.STRING },
            updatedCV: { type: Type.STRING }
        },
        required: ["message"]
      }
    }
  });

  if (!response.text) throw new Error("Tailleur Chat failed");
  return JSON.parse(response.text);
};