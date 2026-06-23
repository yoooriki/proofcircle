export type MatchUser = {
  address: string;
  name: string;
  skills: string[];
  reputation: number;
  completedTasks: number;
};

export type MatchTask = {
  requiredSkills: string[];
};

export function recommendCollaborators(
  users: MatchUser[],
  task: MatchTask,
) {
  return users
    .map((user) => {
      const matchedSkills = user.skills.filter((skill) =>
        task.requiredSkills.includes(skill),
      );
      const matchScore =
        matchedSkills.length * 10 +
        user.completedTasks * 5 +
        user.reputation * 0.02;

      return {
        ...user,
        matchedSkills,
        matchScore,
        reason: `${matchedSkills.length} skill matches, ${user.completedTasks} completed tasks, ${user.reputation} REP`,
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 3);
}
