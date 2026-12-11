
import tourData from "@/data/tours.json";

export type Tour = {
  slug: string;
  title: string;
  destination: string;
  duration: string;
  category: string;
  priceLabel: string;
  priceAmount?: number;
  image: string;
  description: string;
  featured?: boolean;
  published: boolean;
};

export const tours: Tour[] = tourData;
