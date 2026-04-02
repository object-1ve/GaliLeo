export interface MatchResult {
  overall_score: number;
  skill_score: number;
  experience_score: number;
  education_score: number;
  match_details: {
    job_keywords: string[];
    match_summary: string;
  };
  error?: string;
  cached?: boolean;
}

export interface ParseResult {
  message: string;
  cached?: boolean;
  data: {
    filename: string;
    pages: number;
    raw_text_length: number;
    cleaned_text_length: number;
    cleaned_text: string;
    structured: {
      paragraphs: string[];
      sections: Record<string, string>;
    };
    key_info?: {
      basic_info: {
        name: string;
        phone: string;
        email: string;
        address: string;
      };
      job_info: {
        intention: string;
        expected_salary: string;
      };
      background_info: {
        years_of_experience: string;
        education: string;
        projects: string;
      };
      error?: string;
    };
  };
}
