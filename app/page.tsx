import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { TrustStrip } from "@/components/home/TrustStrip";
import { Destinations } from "@/components/home/Destinations";
import { RetreatDay } from "@/components/home/RetreatDay";
import { Interlude } from "@/components/home/Interlude";
import { UpcomingRetreats } from "@/components/home/UpcomingRetreats";
import { MeetHost } from "@/components/home/MeetHost";
import { LifeMosaic } from "@/components/home/LifeMosaic";
import { GuestVoices } from "@/components/home/GuestVoices";
import { Faq } from "@/components/home/Faq";
import { BookingBand } from "@/components/BookingBand";

export const metadata: Metadata = {
  title: { absolute: "Avadiya | Yoga in Ella & Spiritual Retreats in Sri Lanka" },
  description:
    "Daily yoga classes at 1 World Yoga in Ella from LKR 3,500, and all-inclusive off-grid retreats at Avadiya, Maligawila, from USD 250. Book on WhatsApp.",
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <Destinations />
      <RetreatDay />
      <Interlude />
      <UpcomingRetreats />
      <MeetHost />
      <LifeMosaic />
      <GuestVoices />
      <Faq />
      <BookingBand />
    </>
  );
}
