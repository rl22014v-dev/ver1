
export enum Status {
  Initializing = 'Initializing',
  Ready = 'Ready',
  VideoSelected = 'VideoSelected',
  Processing = 'Processing',
  ProcessingDone = 'ProcessingDone',
  Analyzing = 'Analyzing',
  Analyzed = 'Analyzed',
  Error = 'Error',
}

export interface MovementDataPoint {
  time: number; // time in milliseconds
  x: number; // Horizontal movement
  y: number; // Vertical movement
}
