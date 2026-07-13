export type CourseOption = {
  id: string;
  label: string;
  subtitle: string;
  checkoutName: string;
  checkoutDescription: string;
  price: number;
  originalPrice: number;
};

export const COURSE_OPTIONS: CourseOption[] = [
  {
    id: "python-bootcamp",
    label: "Python Bootcamp",
    subtitle: "Python foundations",
    checkoutName: "Python Bootcamp",
    checkoutDescription: "Bootcamp registration fee",
    price: 1999,
    originalPrice: 3999,
  },
  {
    id: "ai-masterclass",
    label: "AI Masterclass",
    subtitle: "AI tools and workflows",
    checkoutName: "AI Masterclass",
    checkoutDescription: "Masterclass registration fee",
    price: 299,
    originalPrice: 499,
  },
  {
    id: "linux-for-beginners",
    label: "Linux for Beginners",
    subtitle: "1 day course",
    checkoutName: "Linux for Beginners",
    checkoutDescription: "1-day course registration fee",
    price: 199,
    originalPrice: 499,
  },
  {
    id: "trial",
    label: "Trial",
    subtitle: "One-rupee test payment",
    checkoutName: "Trial",
    checkoutDescription: "Trial registration fee",
    price: 1,
    originalPrice: 1,
  },
];

export const COURSE_OPTIONS_BY_ID = Object.fromEntries(
  COURSE_OPTIONS.map((course) => [course.id, course]),
) as Record<string, CourseOption>;
