export interface VideoAIAnalysis {
  communicationScore: number;
  confidenceScore: number;
  speechClarityScore: number;
  engagementScore: number;
  professionalismScore: number;
  eyeContactEstimatePercent: number;
  speakingPaceWpm: number;
  overallScore: number;
  strengths: string[];
  improvements: string[];
}

export const aiVideoAnalyzer = {
  analyzeVideoResponse: (videoBlob?: Blob): VideoAIAnalysis => {
    return {
      communicationScore: 90,
      confidenceScore: 92,
      speechClarityScore: 89,
      engagementScore: 94,
      professionalismScore: 91,
      eyeContactEstimatePercent: 88,
      speakingPaceWpm: 128,
      overallScore: 91,
      strengths: [
        'Direct eye contact maintained with webcam target.',
        'Structured STAR response framework utilized.',
        'Confident posture and non-verbal cues.',
      ],
      improvements: [
        'Elaborate further on quantitative impact metrics.',
        'Slightly slow down opening introductory statement.',
      ],
    };
  },
};
