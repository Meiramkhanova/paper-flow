export interface Manuscript {
  id: number;
  title: string;
  abstract: string;
  keywords: string[];
  language: string;
  researcherId: number;
  researcher?: { fullName: string };
}

export interface ManuscriptInput {
  title: string;
  abstract: string;
  keywords: string[];
  language: string;
  researcherId?: number;
}
