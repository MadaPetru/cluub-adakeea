/** Prisma include for menus with courses + items. */
export const menuDetailInclude = {
  courses: {
    orderBy: { sortOrder: "asc" as const },
    include: {
      items: { orderBy: { sortOrder: "asc" as const } },
    },
  },
  items: {
    orderBy: { sortOrder: "asc" as const },
    include: { course: true },
  },
};
