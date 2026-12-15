import type { StaticImageData } from "next/image";
import christina from "@/public/images/home/christina.jpg";

/** Teachers shown on the Ella page (and later Our Story). Add one object per teacher. */
export type Teacher = {
  name: string;
  role: string;
  bio: string;
  styles?: string[];
  photo: StaticImageData;
  photoAlt: string;
};

export const teachers: Teacher[] = [
  {
    name: "Christina",
    role: "Lead Yoga Teacher & Facilitator",
    bio: "Christina leads the yoga and wellness programmes at 1 World Yoga and Avadiya, guiding daily classes, retreats and immersive experiences. Her classes meet every student where they are, with variations for each posture.",
    photo: christina,
    photoAlt: "Christina, lead yoga teacher at 1 World Yoga, Ella, in a triangle pose in the open-air shala",
  },
];
