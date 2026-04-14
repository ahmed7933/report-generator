export interface Objective {
  id: string;
  title: string;
  spend: number;
  leads: number;
  screenshots: string[];
}

export interface ReportState {
  marketerName: string;
  reportDate: string;
  objectives: Objective[];
}
