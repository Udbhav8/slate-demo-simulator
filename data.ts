import crypto from "node:crypto";

export interface AtsJob {
  job_id: string;
  title: string;
  specialty: string;
  hospital: string;
  city: string;
  state: string;
  shift: string;
  weekly_gross: number;
  hourly_taxable: number;
  weekly_stipend: number;
  bill_rate: number;
  start_date: string;
  duration_weeks: number;
  open_slots: number;
  status: "open" | "filled";
  certifications: string;
  notes: string;
}

export interface AtsSubmission {
  submission_id: string;
  job_id: string;
  job_title: string;
  hospital: string;
  nurse_name: string;
  nurse_phone: string;
  notes: string;
  status: "submitted";
  created_at: string;
}

export interface ZoomSmsMessage {
  id: string;
  direction: "inbound" | "outbound_agent" | "outbound_human";
  sender_label: string;
  sender_phone: string;
  recipient_phone: string;
  message: string;
  date_time: string;
  zoom_event: "phone.sms_received" | "phone.sms_sent";
  derive_sync?: { status: number; eventId?: string; duplicate?: boolean; error?: string };
}

export interface ZoomThread {
  phone: string;
  nurse_name: string;
  specialty: string;
  pod: string;
  messages: ZoomSmsMessage[];
}

export interface WebhookLog {
  id: string;
  source: "vivian" | "zoom";
  summary: string;
  idempotency_key: string;
  status: number;
  event_id?: string;
  duplicate?: boolean;
  error?: string;
  latency_ms: number;
  at: string;
}

export interface VivianLead {
  id: string;
  key: string;
  nurse_name: string;
  phone: string;
  email: string;
  specialty: string;
  years_experience: number;
  licenses: string;
  certifications: string;
  job_id: string;
  applied_role: string;
  preferred_shift: string;
  preferred_location: string;
  target_weekly_pay: number;
  pod: "Pod A" | "Pod B" | "Pod C";
}

export const SLATE_ZOOM_NUMBER = "+15125550100";

export function initialJobs(): AtsJob[] {
  return [
    {
      job_id: "SLATE-ICU-101",
      title: "Travel ICU RN — Cardiac & Medical ICU",
      specialty: "ICU",
      hospital: "St. David's Medical Center",
      city: "Austin",
      state: "TX",
      shift: "Day 3x12 (7a–7p)",
      weekly_gross: 2780,
      hourly_taxable: 42,
      weekly_stipend: 1268,
      bill_rate: 118,
      start_date: "2027-01-05",
      duration_weeks: 13,
      open_slots: 2,
      status: "open",
      certifications: "RN (TX or Compact), BLS, ACLS, 2+ yrs ICU",
      notes: "High-priority direct-hire manager; 48hr interview turnaround.",
    },
    {
      job_id: "SLATE-ICU-102",
      title: "Travel ICU RN — Trauma ICU Nights",
      specialty: "ICU",
      hospital: "Ascension Seton Medical Center",
      city: "Austin",
      state: "TX",
      shift: "Night 3x12 (7p–7a)",
      weekly_gross: 2920,
      hourly_taxable: 45,
      weekly_stipend: 1300,
      bill_rate: 124,
      start_date: "2027-01-12",
      duration_weeks: 13,
      open_slots: 1,
      status: "open",
      certifications: "RN (TX or Compact), BLS, ACLS, NIHSS",
      notes: "Level I trauma; Epic charting; guaranteed 36 hrs.",
    },
    {
      job_id: "SLATE-ICU-104",
      title: "Travel ICU RN — CVICU",
      specialty: "ICU",
      hospital: "Baylor University Medical Center",
      city: "Dallas",
      state: "TX",
      shift: "Day 3x12 (7a–7p)",
      weekly_gross: 2850,
      hourly_taxable: 44,
      weekly_stipend: 1266,
      bill_rate: 121,
      start_date: "2027-01-05",
      duration_weeks: 13,
      open_slots: 3,
      status: "open",
      certifications: "RN (TX or Compact), BLS, ACLS, CCRN preferred",
      notes: "Open-heart recovery; auto-offer for strong CVICU resumes.",
    },
    {
      job_id: "SLATE-ICU-109",
      title: "Travel ICU RN — Neuro ICU",
      specialty: "ICU",
      hospital: "Cedars-Sinai Medical Center",
      city: "Los Angeles",
      state: "CA",
      shift: "Day 3x12 (7a–7p)",
      weekly_gross: 3380,
      hourly_taxable: 54,
      weekly_stipend: 1436,
      bill_rate: 142,
      start_date: "2027-01-19",
      duration_weeks: 13,
      open_slots: 2,
      status: "open",
      certifications: "CA RN, BLS, ACLS, NIHSS",
      notes: "Magnet facility; strict CA license in hand required.",
    },
    {
      job_id: "SLATE-ER-201",
      title: "Travel ER RN — Level II Trauma",
      specialty: "ER",
      hospital: "Tampa General Hospital",
      city: "Tampa",
      state: "FL",
      shift: "Mid 3x12 (11a–11p)",
      weekly_gross: 2620,
      hourly_taxable: 40,
      weekly_stipend: 1180,
      bill_rate: 112,
      start_date: "2027-01-05",
      duration_weeks: 13,
      open_slots: 3,
      status: "open",
      certifications: "RN (FL or Compact), BLS, ACLS, PALS, TNCC",
      notes: "Fast-track panel interviews Tuesdays & Thursdays.",
    },
    {
      job_id: "SLATE-ER-205",
      title: "Travel ER RN — Acute Emergency",
      specialty: "ER",
      hospital: "Swedish First Hill Medical Center",
      city: "Seattle",
      state: "WA",
      shift: "Night 3x12 (7p–7a)",
      weekly_gross: 3120,
      hourly_taxable: 49,
      weekly_stipend: 1356,
      bill_rate: 132,
      start_date: "2027-01-12",
      duration_weeks: 13,
      open_slots: 2,
      status: "open",
      certifications: "WA RN, BLS, ACLS, PALS",
      notes: "No floating outside ED; strong extension rate.",
    },
    {
      job_id: "SLATE-ER-208",
      title: "Travel ER RN — Pediatric & Adult ED",
      specialty: "ER",
      hospital: "Banner University Medical Center",
      city: "Phoenix",
      state: "AZ",
      shift: "Day 3x12 (7a–7p)",
      weekly_gross: 2540,
      hourly_taxable: 38,
      weekly_stipend: 1172,
      bill_rate: 109,
      start_date: "2027-01-19",
      duration_weeks: 13,
      open_slots: 2,
      status: "open",
      certifications: "RN (AZ or Compact), BLS, ACLS, PALS",
      notes: "Winter season surge; quick 24hr compliance clearance.",
    },
    {
      job_id: "SLATE-MS-301",
      title: "Travel Med-Surg / Tele RN",
      specialty: "Med-Surg",
      hospital: "Houston Methodist Hospital",
      city: "Houston",
      state: "TX",
      shift: "Day 3x12 (7a–7p)",
      weekly_gross: 2380,
      hourly_taxable: 35,
      weekly_stipend: 1120,
      bill_rate: 102,
      start_date: "2027-01-05",
      duration_weeks: 13,
      open_slots: 4,
      status: "open",
      certifications: "RN (TX or Compact), BLS, Telemetry exam",
      notes: "1:5 ratio; Epic charting; friendly unit culture.",
    },
    {
      job_id: "SLATE-MS-304",
      title: "Travel Med-Surg RN — Ortho & Spine",
      specialty: "Med-Surg",
      hospital: "Northwestern Memorial Hospital",
      city: "Chicago",
      state: "IL",
      shift: "Night 3x12 (7p–7a)",
      weekly_gross: 2560,
      hourly_taxable: 39,
      weekly_stipend: 1156,
      bill_rate: 110,
      start_date: "2027-01-12",
      duration_weeks: 13,
      open_slots: 2,
      status: "open",
      certifications: "IL RN, BLS",
      notes: "Downtown Chicago; public transit reimbursement available.",
    },
    {
      job_id: "SLATE-TELE-401",
      title: "Travel Stepdown / Telemetry RN",
      specialty: "Telemetry",
      hospital: "Emory University Hospital",
      city: "Atlanta",
      state: "GA",
      shift: "Day 3x12 (7a–7p)",
      weekly_gross: 2490,
      hourly_taxable: 37,
      weekly_stipend: 1158,
      bill_rate: 106,
      start_date: "2027-01-12",
      duration_weeks: 13,
      open_slots: 3,
      status: "open",
      certifications: "RN (GA or Compact), BLS, ACLS",
      notes: "Cardiac telemetry unit; 1:4 ratio.",
    },
    {
      job_id: "SLATE-TELE-403",
      title: "Travel PCU / Progressive Care RN",
      specialty: "Telemetry",
      hospital: "UF Health Shands Hospital",
      city: "Gainesville",
      state: "FL",
      shift: "Night 3x12 (7p–7a)",
      weekly_gross: 2440,
      hourly_taxable: 36,
      weekly_stipend: 1144,
      bill_rate: 104,
      start_date: "2027-01-19",
      duration_weeks: 13,
      open_slots: 2,
      status: "open",
      certifications: "RN (FL or Compact), BLS, ACLS",
      notes: "High extension likelihood; academic center.",
    },
    {
      job_id: "SLATE-LD-501",
      title: "Travel Labor & Delivery (L&D) RN",
      specialty: "L&D",
      hospital: "Mount Sinai West",
      city: "New York",
      state: "NY",
      shift: "Day 3x12 (7a–7p)",
      weekly_gross: 3290,
      hourly_taxable: 52,
      weekly_stipend: 1418,
      bill_rate: 139,
      start_date: "2027-01-12",
      duration_weeks: 13,
      open_slots: 2,
      status: "open",
      certifications: "NY RN, BLS, NRP, Intermediate/Advanced Fetal Monitoring",
      notes: "High-volume L&D; 400+ deliveries/month.",
    },
    {
      job_id: "SLATE-LD-504",
      title: "Travel L&D RN — High-Risk Obstetrics",
      specialty: "L&D",
      hospital: "UCSF Medical Center Mission Bay",
      city: "San Francisco",
      state: "CA",
      shift: "Night 3x12 (7p–7a)",
      weekly_gross: 3520,
      hourly_taxable: 58,
      weekly_stipend: 1432,
      bill_rate: 148,
      start_date: "2027-01-19",
      duration_weeks: 13,
      open_slots: 1,
      status: "open",
      certifications: "CA RN, BLS, ACLS, NRP, AWHONN",
      notes: "Top-paying L&D contract in Slate's ATS.",
    },
    {
      job_id: "SLATE-OR-601",
      title: "Travel Operating Room (OR) Circulator RN",
      specialty: "OR",
      hospital: "Vanderbilt University Medical Center",
      city: "Nashville",
      state: "TN",
      shift: "Day 4x10 (6:30a–5p)",
      weekly_gross: 2940,
      hourly_taxable: 45,
      weekly_stipend: 1140,
      bill_rate: 125,
      start_date: "2027-01-05",
      duration_weeks: 13,
      open_slots: 2,
      status: "open",
      certifications: "RN (TN or Compact), BLS, CNOR preferred",
      notes: "Ortho, neuro, and general cases; minimal call.",
    },
    {
      job_id: "SLATE-NICU-701",
      title: "Travel Level III/IV NICU RN",
      specialty: "NICU",
      hospital: "Texas Children's Hospital",
      city: "Houston",
      state: "TX",
      shift: "Night 3x12 (7p–7a)",
      weekly_gross: 2890,
      hourly_taxable: 44,
      weekly_stipend: 1306,
      bill_rate: 123,
      start_date: "2027-01-12",
      duration_weeks: 13,
      open_slots: 2,
      status: "open",
      certifications: "RN (TX or Compact), BLS, NRP, S.T.A.B.L.E.",
      notes: "Premier pediatric center; quick interviews.",
    },
    {
      job_id: "SLATE-ICU-112",
      title: "Travel ICU RN — Medical ICU (Recently Filled Example)",
      specialty: "ICU",
      hospital: "UT Southwestern Clements",
      city: "Dallas",
      state: "TX",
      shift: "Day 3x12 (7a–7p)",
      weekly_gross: 2710,
      hourly_taxable: 41,
      weekly_stipend: 1234,
      bill_rate: 115,
      start_date: "2027-01-05",
      duration_weeks: 13,
      open_slots: 0,
      status: "filled",
      certifications: "RN (TX or Compact), BLS, ACLS",
      notes: "Filled this morning — agents must NOT pitch this job unless reopened.",
    },
  ];
}

export const SCENARIO_LEADS: Record<string, VivianLead> = {
  sarah_first: {
    id: "viv_app_sarah_001",
    key: "viv_sarah_icu_austin_001",
    nurse_name: "Sarah Chen, RN",
    phone: "+15125550191",
    email: "sarah.chen.rn@example.com",
    specialty: "ICU",
    years_experience: 5,
    licenses: "TX Compact RN (Active)",
    certifications: "BLS, ACLS, CCRN",
    job_id: "SLATE-ICU-101",
    applied_role: "ICU RN — St. David's (Austin, TX) $2,780/wk",
    preferred_shift: "Day 3x12",
    preferred_location: "Austin, TX",
    target_weekly_pay: 2700,
    pod: "Pod A",
  },
  sarah_second: {
    id: "viv_app_sarah_002",
    key: "viv_sarah_icu_dallas_002",
    nurse_name: "Sarah Chen, RN",
    phone: "+15125550191",
    email: "sarah.chen.rn@example.com",
    specialty: "ICU",
    years_experience: 5,
    licenses: "TX Compact RN (Active)",
    certifications: "BLS, ACLS, CCRN",
    job_id: "SLATE-ICU-104",
    applied_role: "CVICU RN — Baylor (Dallas, TX) $2,850/wk",
    preferred_shift: "Day 3x12",
    preferred_location: "Austin or Dallas, TX",
    target_weekly_pay: 2750,
    pod: "Pod A",
  },
};

export const MORNING_RUSH_LEADS: VivianLead[] = [
  {
    id: "viv_app_rush_01",
    key: "viv_rush_devon_er",
    nurse_name: "Devon Brooks, RN",
    phone: "+18135550144",
    email: "devon.brooks.rn@example.com",
    specialty: "ER",
    years_experience: 6,
    licenses: "FL Compact RN",
    certifications: "BLS, ACLS, PALS, TNCC",
    job_id: "SLATE-ER-201",
    applied_role: "ER RN — Tampa General (Tampa, FL) $2,620/wk",
    preferred_shift: "Mid 3x12",
    preferred_location: "Tampa, FL",
    target_weekly_pay: 2600,
    pod: "Pod B",
  },
  {
    id: "viv_app_rush_02",
    key: "viv_rush_maya_ld",
    nurse_name: "Maya Patel, RN",
    phone: "+19175550188",
    email: "maya.patel.rn@example.com",
    specialty: "L&D",
    years_experience: 7,
    licenses: "NY RN, CA RN",
    certifications: "BLS, NRP, AWHONN",
    job_id: "SLATE-LD-501",
    applied_role: "L&D RN — Mount Sinai West (New York, NY) $3,290/wk",
    preferred_shift: "Day 3x12",
    preferred_location: "New York, NY",
    target_weekly_pay: 3250,
    pod: "Pod C",
  },
  {
    id: "viv_app_rush_03",
    key: "viv_rush_carlos_tele",
    nurse_name: "Carlos Mendez, RN",
    phone: "+14045550162",
    email: "carlos.mendez.rn@example.com",
    specialty: "Telemetry",
    years_experience: 4,
    licenses: "GA Compact RN",
    certifications: "BLS, ACLS",
    job_id: "SLATE-TELE-401",
    applied_role: "Telemetry RN — Emory (Atlanta, GA) $2,490/wk",
    preferred_shift: "Day 3x12",
    preferred_location: "Atlanta, GA",
    target_weekly_pay: 2450,
    pod: "Pod B",
  },
  {
    id: "viv_app_rush_04",
    key: "viv_rush_hannah_or",
    nurse_name: "Hannah Kim, RN",
    phone: "+16155550129",
    email: "hannah.kim.rn@example.com",
    specialty: "OR",
    years_experience: 8,
    licenses: "TN Compact RN",
    certifications: "BLS, CNOR",
    job_id: "SLATE-OR-601",
    applied_role: "OR RN — Vanderbilt (Nashville, TN) $2,940/wk",
    preferred_shift: "Day 4x10",
    preferred_location: "Nashville, TN",
    target_weekly_pay: 2900,
    pod: "Pod A",
  },
  {
    id: "viv_app_rush_05",
    key: "viv_rush_tyler_ms",
    nurse_name: "Tyler Washington, RN",
    phone: "+13125550175",
    email: "tyler.washington.rn@example.com",
    specialty: "Med-Surg",
    years_experience: 3,
    licenses: "IL RN, TX Compact",
    certifications: "BLS",
    job_id: "SLATE-MS-304",
    applied_role: "Med-Surg RN — Northwestern (Chicago, IL) $2,560/wk",
    preferred_shift: "Night 3x12",
    preferred_location: "Chicago, IL",
    target_weekly_pay: 2500,
    pod: "Pod C",
  },
];

export function initialThreads(): ZoomThread[] {
  const now = Date.now();
  return [
    {
      phone: "+12065550133",
      nurse_name: "Rachel Morales, RN",
      specialty: "ER",
      pod: "Pod A",
      messages: [
        {
          id: "sms_seed_001",
          direction: "outbound_agent",
          sender_label: "Slate Recruiting Agent (AI)",
          sender_phone: SLATE_ZOOM_NUMBER,
          recipient_phone: "+12065550133",
          message:
            "Hi Rachel! Saw your Vivian application for the Swedish First Hill ER Nights role in Seattle ($3,120/wk, 3x12s, Jan 12 start). Are you still targeting Seattle nights?",
          date_time: new Date(now - 3600_000 * 3).toISOString(),
          zoom_event: "phone.sms_sent",
        },
        {
          id: "sms_seed_002",
          direction: "inbound",
          sender_label: "Rachel Morales, RN",
          sender_phone: "+12065550133",
          recipient_phone: SLATE_ZOOM_NUMBER,
          message: "Yes! Active WA license in hand, PALS/ACLS current. Can start Jan 12.",
          date_time: new Date(now - 3600_000 * 2).toISOString(),
          zoom_event: "phone.sms_received",
        },
      ],
    },
    {
      phone: "+13105550177",
      nurse_name: "Elena Rostova, RN",
      specialty: "ICU",
      pod: "Pod A",
      messages: [
        {
          id: "sms_seed_003",
          direction: "outbound_agent",
          sender_label: "Slate Recruiting Agent (AI)",
          sender_phone: SLATE_ZOOM_NUMBER,
          recipient_phone: "+13105550177",
          message:
            "Hi Elena! We have 2 open Neuro ICU Day slots at Cedars-Sinai in LA ($3,380/wk, Jan 19 start). Do you hold an active CA RN license?",
          date_time: new Date(now - 3600_000 * 5).toISOString(),
          zoom_event: "phone.sms_sent",
        },
        {
          id: "sms_seed_004",
          direction: "outbound_human",
          sender_label: "Marcus Vance (Zoom Takeover)",
          sender_phone: SLATE_ZOOM_NUMBER,
          recipient_phone: "+13105550177",
          message:
            "Hey Elena, Marcus here (Pod A Lead) jumping in directly — I can fast-track your Cedars submission today. Free for a quick 5 min call?",
          date_time: new Date(now - 3600_000 * 4).toISOString(),
          zoom_event: "phone.sms_sent",
        },
      ],
    },
  ];
}

export class DemoStore {
  jobs: AtsJob[] = initialJobs();
  submissions: AtsSubmission[] = [];
  threads: ZoomThread[] = initialThreads();
  webhookLogs: WebhookLog[] = [];

  reset() {
    this.jobs = initialJobs();
    this.submissions = [];
    this.threads = initialThreads();
    this.webhookLogs = [];
  }

  ensureThread(phone: string, nurse_name: string, specialty = "RN", pod = "Pod A"): ZoomThread {
    let t = this.threads.find((x) => x.phone === phone);
    if (!t) {
      t = { phone, nurse_name, specialty, pod, messages: [] };
      this.threads.unshift(t);
    } else if (nurse_name && t.nurse_name === phone) {
      t.nurse_name = nurse_name;
    }
    return t;
  }

  searchJobs(query: string): AtsJob[] {
    const q = query.trim().toLowerCase();
    const open = this.jobs.filter((j) => j.status === "open");
    if (!q || q === "all" || q === "*" || q === "open") return open;
    const tokens = q.split(/[\s,/|]+/).filter(Boolean);
    const scored = open
      .map((job) => {
        const hay = `${job.job_id} ${job.title} ${job.specialty} ${job.hospital} ${job.city} ${job.state} ${job.shift} ${job.certifications}`.toLowerCase();
        const hits = tokens.filter((t) => hay.includes(t)).length;
        return { job, hits };
      })
      .filter((x) => x.hits > 0)
      .sort((a, b) => b.hits - a.hits || b.job.weekly_gross - a.job.weekly_gross);
    return scored.length > 0 ? scored.map((x) => x.job) : open.slice(0, 6);
  }

  addSubmission(jobId: string, nurseName: string, nursePhone: string, notes: string): AtsSubmission {
    const job = this.jobs.find((j) => j.job_id.toLowerCase() === jobId.toLowerCase());
    const sub: AtsSubmission = {
      submission_id: `sub_${crypto.randomBytes(4).toString("hex")}`,
      job_id: job?.job_id ?? jobId,
      job_title: job?.title ?? jobId,
      hospital: job?.hospital ?? "Slate Partner Facility",
      nurse_name: nurseName,
      nurse_phone: nursePhone,
      notes,
      status: "submitted",
      created_at: new Date().toISOString(),
    };
    this.submissions.unshift(sub);
    return sub;
  }
}
