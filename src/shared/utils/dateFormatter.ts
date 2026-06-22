export function formatDate(value: string): string {
  const date = new Date(value);
  return date.toLocaleDateString("es-ES", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
