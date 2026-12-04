export interface Project {
  id: number;
  task: string;
  operations: string;
  customer: string;
  duration: string;
  technics: string;
}

/** A project that has not been saved yet; the server assigns the id. */
export type NewProject = Omit<Project, 'id'> & { id: null };
