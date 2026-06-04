export type ExtinguisherType = "Water" | "CO2" | "Foam" | "Dry Chemical";
export type ExtinguisherSize = "1.5 lb" | "5 lb" | "9 lb" | "12 lb";
export type ExtinguisherStatus =
  | "Active"
  | "Pending Inspection"
  | "Under Maintenance"
  | "Expired"
  | "Decommissioned";

export interface FireExtinguisher {
  id: string;
  serialNumber: string;
  location: string;
  type: ExtinguisherType;
  size: ExtinguisherSize;
  installationDate: string;
  expiryDate: string;
  status: ExtinguisherStatus;
}

export interface Inspection {
  id: string;
  extinguisherId: string;
  serialNumber?: string;
  location?: string;
  scheduledDate: string;
  scheduledTime: string;
  status: "Pending" | "Completed" | "Overdue" | "Cancelled";
  resultNotes?: string;
}

export interface MaintenanceLog {
  id: string;
  extinguisherId: string;
  serialNumber?: string;
  location?: string;
  actionTaken: string;
  maintenanceDate: string;
  issuesIdentified?: string;
  notes?: string;
}

export const EXTINGUISHER_TYPES: ExtinguisherType[] = ["Water", "CO2", "Foam", "Dry Chemical"];
export const EXTINGUISHER_SIZES: ExtinguisherSize[] = ["1.5 lb", "5 lb", "9 lb", "12 lb"];
export const EXTINGUISHER_STATUSES: ExtinguisherStatus[] = [
  "Active",
  "Pending Inspection",
  "Under Maintenance",
  "Expired",
  "Decommissioned",
];
