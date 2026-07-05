export type RoomDTO = {
  id: number;
  name: string;
  location: string;
  capacity: number;
  facilities: string[];
  color: string;
  isActive: boolean;
  createdAt: string;
};

export type UserDTO = {
  id: number;
  name: string;
  email: string;
  department: string;
};

export type BookingDTO = {
  id: number;
  roomId: number;
  userId: number;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  status: "confirmed" | "cancelled";
  cancelReason: string;
  cancelledAt: string | null;
  roomName: string | null;
  roomColor: string | null;
  userName: string | null;
};

/* ----------------------------- Report ----------------------------- */

/** Ringkasan agregat untuk Report Booking. */
export type BookingReportSummary = {
  total: number;
  confirmed: number;
  cancelled: number;
  totalMinutes: number;
};

export type BookingReport = {
  summary: BookingReportSummary;
  rows: BookingDTO[];
};

/** Satu baris pemakaian ruangan untuk Report Ruangan. */
export type RoomReportRow = {
  roomId: number;
  roomName: string;
  roomColor: string;
  bookingCount: number;
  confirmedCount: number;
  cancelledCount: number;
  totalMinutes: number;
};
