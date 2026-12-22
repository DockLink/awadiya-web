/** Booking statuses, for the website and the CMS dashboard. Client-safe. */

export const BOOKING_STATUSES = ["awaiting_payment", "new", "confirmed", "paid", "cancelled"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const STATUS_LABEL: Record<BookingStatus, string> = {
  awaiting_payment: "Payment not finished",
  new: "New request",
  confirmed: "Confirmed",
  paid: "Paid",
  cancelled: "Cancelled",
};

/** Bookings that take a place in the class: counted in the headcount. */
export const COUNTED: readonly BookingStatus[] = ["new", "confirmed", "paid"];

/** What the team can change a booking to, from each status. "paid" by hand means cash or bank transfer. */
export const NEXT_STATUSES: Record<BookingStatus, readonly BookingStatus[]> = {
  awaiting_payment: ["cancelled"],
  new: ["confirmed", "paid", "cancelled"],
  confirmed: ["paid", "new", "cancelled"],
  paid: ["cancelled"],
  cancelled: ["new"],
};

export const ACTION_LABEL: Record<BookingStatus, string> = {
  awaiting_payment: "Awaiting payment",
  new: "Reopen",
  confirmed: "Confirm",
  paid: "Mark paid",
  cancelled: "Cancel",
};
