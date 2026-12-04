export interface Doctor {
  id: string;
  name: string;
}

export interface ClinicDoctor extends Doctor {
  role: string;
}

export interface ClinicPhone {
  display: string;
  tel: string;
}

export interface ClinicContact {
  address: string[];
  mapUrl: string;
  phones: ClinicPhone[];
}

export interface ClinicConfig {
  doctors: ClinicDoctor[];
  defaultDoctorId: string;
  contact: ClinicContact;
}

export interface FaqEntry {
  question: string;
  answer: string;
}

export interface Appointment {
  id: string;
  startsAt: string;
  endsAt: string;
  status: string;
  doctorName: string;
}
