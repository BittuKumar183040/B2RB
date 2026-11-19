export const createEmptyResume = () => ({
  header: {
    fullname: { label: "Full Name", className: "text-3xl font-semibold tracking-wide uppercase", value: "" },
    contacts: { label: "Phone / Location", className: "font-medium", value: "", icon: "PhoneOutlined" },
    links: { label: "Links", className: "flex gap-4 text-sm", items: [
      { key: "mail", label: "Email", className: "flex gap-1.5 items-center", value: "", url: "", icon: "MailFilled" },
      { key: "linkedin", label: "LinkedIn", className: "flex gap-1.5 items-center", value: "", url: "", icon: "LinkedinFilled" },
      { key: "portfolio", label: "Portfolio", className: "flex gap-1.5 items-center", value: "", url: "", icon: "PortfolioOutlined" },
      { key: "github", label: "GitHub", className: "flex gap-1.5 items-center", value: "", url: "", icon: "GithubOutlined" },
    ] },
  },
  experiences: [], projects: [], skills: [], education: [], certifications: [],
});
