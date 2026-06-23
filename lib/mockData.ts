export const mockUsers = [
  {
    address: "0xA100000000000000000000000000000000000001",
    name: "Alice",
    skills: ["frontend", "nextjs", "wagmi", "design"],
    reputation: 860,
    completedTasks: 7,
  },
  {
    address: "0xB200000000000000000000000000000000000002",
    name: "Bob",
    skills: ["solidity", "hardhat", "security"],
    reputation: 1020,
    completedTasks: 9,
  },
  {
    address: "0xC300000000000000000000000000000000000003",
    name: "Carol",
    skills: ["research", "defi", "writing"],
    reputation: 640,
    completedTasks: 5,
  },
];

export const mockTasks = [
  {
    id: "1",
    title: "Build the task detail page",
    requiredSkills: ["frontend", "nextjs", "wagmi"],
  },
  {
    id: "2",
    title: "Review treasury contract safety",
    requiredSkills: ["solidity", "hardhat", "security"],
  },
];
