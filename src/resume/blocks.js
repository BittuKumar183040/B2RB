export const labels = {
  name: "Full name", contact: "Contact links", section: "Section", summary: "Summary",
  skill: "Skills", role: "Employer / role", location: "Location / title", intro: "Introduction",
  topic: "Specialty", bullet: "Bullet", project: "Project", degree: "Degree",
  school: "School", certificate: "Certification", break: "Page break",
};

export function startingBlocks(template) {
  const common = [["name"], ["contact"]];
  const skills = [["section", "Technical skills"], ["skill"]];
  const experience = [["role"], ["location"], ["bullet"]];
  const projects = [["section", "Projects"], ["project"], ["bullet"]];
  const education = [["section", "Education"], ["degree"], ["school"]];
  const order = template === "folio"
    ? [...experience, ...projects, ...skills]
    : [["section", "Professional summary"], ["summary"], ...skills, ["section", "Experience"], ...experience, ...projects];
  return [...common, ...order, ...education].map(([kind, text = ""]) => ({ kind, text, date: "" }));
}

export function paginate(blocks, heights, limit) {
  const pages = [[]];
  let used = 0;
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    if (block.kind === "break") {
      if (used) pages.push([]);
      used = 0;
      continue;
    }
    let group = heights[i];
    for (let j = i; j + 1 < blocks.length && ["name", "section", "role", "location", "topic", "project", "degree"].includes(blocks[j].kind); j++) {
      if (blocks[j + 1].kind === "break") break;
      group += heights[j + 1];
    }
    if (used && used + (group <= limit ? group : heights[i]) > limit) {
      pages.push([]);
      used = 0;
    }
    pages.at(-1).push(i);
    used += heights[i];
  }
  if (pages.length > 1 && !pages.at(-1).length) pages.pop();
  return pages;
}
