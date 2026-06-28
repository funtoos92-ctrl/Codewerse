import { GoogleGenAI } from "@google/genai";

class AIEvaluator {
  constructor() {
    this.client = null;
  }

  getClient() {
    if (!this.client) {
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        throw new Error('GEMINI_API_KEY is not set');
      }

      this.client = new GoogleGenAI({ apiKey });
      console.log('✅ Gemini client initialized');
    }
    return this.client;
  }

  /**
   * Main evaluation method
   */
  async evaluateCode(code, language, interviewMode = false) {

    try {
      const client = this.getClient();
      const prompt = this.buildPrompt(code, language, interviewMode);

      const response = await client.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });

      const responseText = response.text;

      let evaluation;
      try {
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          evaluation = JSON.parse(jsonMatch[0]);
        } else {
          evaluation = JSON.parse(responseText);
        }
      } catch (parseError) {
        console.error('Failed to parse AI response:', responseText);
        throw new Error('AI did not return valid JSON');
      }

      return this.normalizeEvaluation(evaluation);

    } catch (error) {
      console.error('AI Evaluation Error Details:', error);
      console.log('Falling back to mock evaluation due to AI error (often rate limit)...');

      // Fallback implementation to prevent the app from breaking if Gemini is rate limited
      return this.normalizeEvaluation({
        codeQuality: { score: 75, feedback: "Evaluation API unavailable. Your code structure is acceptable, but consider breaking down large functions." },
        timeComplexity: { score: 80, analysis: "Assuming standard optimization limits due to API fallback.", bigO: "O(n)" },
        spaceComplexity: { score: 85, analysis: "Assuming generally constant or linear space.", bigO: "O(1)" },
        security: { score: 90, issues: [], recommendations: ["Always validate inputs."] },
        readability: { score: 80, feedback: "Ensure meaningful variable names and consistent casing." },
        improvements: ["Add more comments for complex logic.", "Abstract repetition into functions."],
        interviewQuestions: ["How does this approach degrade with large inputs?"],
        annotations: [{ line: 1, severity: 'yellow', message: "Consider adding docstrings.", suggestion: "/**\n* Documentation\n*/" }],
        aiRewrittenCode: "// API Rate Limit Output: Mock Evaluation Active\n// Suggestions:\n// - Consider breaking down large functions.\n// - Add more comments for complex logic.\n// - Ensure meaningful variable names.\n\n" + code,
        feedbackSections: { whatYouDidWell: ["Code is functional."], whatNeedsWork: ["Needs comments."], quickWins: ["Add type hints."] }
      });
    }
  }

  /**
   * Rewrite code to be cleaner, more performant, and more secure
   */
  async rewriteCode(code, language) {
    try {
      const client = this.getClient();

      const prompt = `You are a senior ${language} engineer doing a code review. Rewrite the following code to be significantly better: cleaner architecture, stronger performance, better security, improved readability and naming.

Rules:
- Return ONLY the improved source code
- Do NOT include any explanation, comments about your changes, markdown fences, or backtick delimiters
- Preserve the original intent and functionality
- Make it genuinely better, not just reformatted

Code to improve:
${code}`;

      const response = await client.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });

      let rewrittenCode = response.text || code;

      // Strip any accidental markdown fences
      rewrittenCode = rewrittenCode
        .replace(/^```[\w\s]*\n?/m, '')
        .replace(/\n?```[\w\s]*$/m, '')
        .trim();

      // Sanity check: if AI returned something too short, fall back
      if (rewrittenCode.length < 5) {
        console.warn('Rewrite returned suspiciously short output, using original.');
        return code;
      }

      return rewrittenCode;

    } catch (error) {
      console.error('Rewrite error:', error.message);
      throw error;
    }
  }

  /**
   * Build evaluation prompt
   */
  buildPrompt(code, language, interviewMode) {
    const basePrompt = `You are an expert code reviewer and technical interviewer. Evaluate the following ${language} code across multiple dimensions.

CODE TO EVALUATE:
\`\`\`${language}
${code}
\`\`\`

Provide a structured evaluation in STRICT JSON format with the following structure:
{
  "codeQuality": {
    "score": <number 0-100>,
    "feedback": "<concise feedback on code structure, design patterns, best practices>"
  },
  "timeComplexity": {
    "score": <number 0-100>,
    "analysis": "<explain the time complexity>",
    "bigO": "<Big O notation, e.g., O(n), O(n^2)>"
  },
  "spaceComplexity": {
    "score": <number 0-100>,
    "analysis": "<explain the space complexity>",
    "bigO": "<Big O notation>"
  },
  "security": {
    "score": <number 0-100>,
    "issues": ["<list of security concerns>"],
    "recommendations": ["<list of security improvements>"]
  },
  "readability": {
    "score": <number 0-100>,
    "feedback": "<feedback on naming, comments, code organization>"
  },
  "improvements": [
    "<specific improvement suggestion 1>",
    "<specific improvement suggestion 2>"
  ],
  "annotations": [
    {
      "line": <line number integer>,
      "severity": "<red, yellow, or green>",
      "message": "<short description of issue or praise>",
      "suggestion": "<specific code fix or tip>"
    }
  ],
  "aiRewrittenCode": "<full rewritten code containing fixes for performance, security, and readability. Ensure this is syntactically valid code>",
  "feedbackSections": {
    "whatYouDidWell": ["<praise 1>", "<praise 2>"],
    "whatNeedsWork": ["<critique 1>"],
    "quickWins": ["<quick win 1>"]
  }${interviewMode ? `,
  "interviewQuestions": [
    "<technical question about this code>",
    "<optimization question>"
  ]` : ''}
}

SCORING GUIDELINES:
- 90-100: Excellent, production-ready code
- 70-89: Good code with minor improvements needed
- 50-69: Acceptable but needs significant improvements
- Below 50: Poor code with major issues

Return ONLY the JSON object, no additional text.`;

    return basePrompt;
  }

  /**
   * Normalize and validate AI response
   */
  normalizeEvaluation(evaluation) {
    const normalized = {
      codeQuality: {
        score: this.clampScore(evaluation.codeQuality?.score),
        feedback: evaluation.codeQuality?.feedback || 'No feedback provided'
      },
      timeComplexity: {
        score: this.clampScore(evaluation.timeComplexity?.score),
        analysis: evaluation.timeComplexity?.analysis || 'No analysis provided',
        bigO: evaluation.timeComplexity?.bigO || 'N/A'
      },
      spaceComplexity: {
        score: this.clampScore(evaluation.spaceComplexity?.score),
        analysis: evaluation.spaceComplexity?.analysis || 'No analysis provided',
        bigO: evaluation.spaceComplexity?.bigO || 'N/A'
      },
      security: {
        score: this.clampScore(evaluation.security?.score),
        issues: Array.isArray(evaluation.security?.issues) ? evaluation.security.issues : [],
        recommendations: Array.isArray(evaluation.security?.recommendations) ? evaluation.security.recommendations : []
      },
      readability: {
        score: this.clampScore(evaluation.readability?.score),
        feedback: evaluation.readability?.feedback || 'No feedback provided'
      },
      improvements: Array.isArray(evaluation.improvements) ? evaluation.improvements : [],
      interviewQuestions: Array.isArray(evaluation.interviewQuestions) ? evaluation.interviewQuestions : [],
      annotations: Array.isArray(evaluation.annotations) ? evaluation.annotations : [],
      aiRewrittenCode: evaluation.aiRewrittenCode || '',
      feedbackSections: {
        whatYouDidWell: Array.isArray(evaluation.feedbackSections?.whatYouDidWell) ? evaluation.feedbackSections.whatYouDidWell : [],
        whatNeedsWork: Array.isArray(evaluation.feedbackSections?.whatNeedsWork) ? evaluation.feedbackSections.whatNeedsWork : [],
        quickWins: Array.isArray(evaluation.feedbackSections?.quickWins) ? evaluation.feedbackSections.quickWins : []
      }
    };

    return normalized;
  }

  /**
   * Ensure score is between 0 and 100
   */
  clampScore(score) {
    const num = Number(score);
    if (isNaN(num)) return 50; // Default to 50 if invalid
    return Math.max(0, Math.min(100, num));
  }

  /**
   * Calculate DevScore from AI evaluation and static analysis
   */
  calculateDevScore(aiEvaluation, staticAnalysis) {
    const weights = {
      codeQuality: 0.30,
      timeComplexity: 0.20,
      security: 0.20,
      readability: 0.20,
      staticPenalty: 0.10
    };

    // Raw scores (0-100) from AI
    const rawScores = {
      codeQuality: aiEvaluation.codeQuality.score,
      timeComplexity: aiEvaluation.timeComplexity.score,
      security: aiEvaluation.security.score,
      readability: aiEvaluation.readability.score,
      staticPenalty: staticAnalysis.complexityScore
    };

    // Calculate overall score using weights
    const overall = Math.round(
      rawScores.codeQuality * weights.codeQuality +
      rawScores.timeComplexity * weights.timeComplexity +
      rawScores.security * weights.security +
      rawScores.readability * weights.readability +
      rawScores.staticPenalty * weights.staticPenalty
    );

    return {
      overall: Math.max(0, Math.min(100, overall)),
      // breakdown stores the real raw scores so the UI bars go 0-100 properly
      breakdown: {
        codeQuality: rawScores.codeQuality,
        timeComplexity: rawScores.timeComplexity,
        security: rawScores.security,
        readability: rawScores.readability,
        staticPenalty: rawScores.staticPenalty
      }
    };
  }
}

export default new AIEvaluator();