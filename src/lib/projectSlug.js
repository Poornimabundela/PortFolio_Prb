export function projectSlug(project) {
  const titleSlug = project.title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${titleSlug || "project"}-${project._id}`;
}

export function projectIdFromSlug(slug = "") {
  return slug.match(/([a-f\d]{24})$/i)?.[1] || "";
}
