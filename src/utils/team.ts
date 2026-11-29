import { TeamMember } from '../types';

export function getAssignedTeam(project: { owner: string; team?: TeamMember[] }): TeamMember[] {
  if (project.team && project.team.length > 0) {
    return project.team;
  }
  if (project.owner && project.owner.trim()) {
    return [{ name: project.owner.trim(), role: 'Project Lead' }];
  }
  return [];
}

export function getMemberInitials(name: string): string {
  const cleaned = name
    .replace(/^(Dr\.|Mr\.|Ms\.|Mrs\.)\s+/i, '')
    .trim();
  if (!cleaned) return 'TL';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
