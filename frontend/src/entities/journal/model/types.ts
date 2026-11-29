export interface Journal {
  id: number;
  name: string;
  publisher: string;
  website: string;
  subjectArea: string;
}

export interface JournalRequirement {
  id: number;
  title: string;
  description: string;
  isMandatory: boolean;
}
