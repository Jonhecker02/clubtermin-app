export type UserRole = "owner" | "trainer" | "captain" | "member";
export type UserStatus = "pending" | "approved" | "rejected";
export type TerminType = "training" | "event" | "spieltag" | "turnier";
export type Gender = "m" | "w";
export type SessionFormat = "training_spiel" | "nur_spiel" | "nur_training";
export type RegistrationStatus = "angemeldet" | "warteliste" | "ausstehend";

// Plain `type` aliases (not `interface`) so these structurally satisfy the
// Record<string, unknown>-based Row/Insert/Update constraints supabase-js's
// generic PostgrestClient checks against — interfaces don't.
export type Profile = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  group_id: string | null;
  status: UserStatus | null;
  rotation_excluded: boolean;
  // Einspringer: a profile without a real login (see 0027_guests_and_digest).
  is_guest: boolean;
  created_at: string;
};

export type Group = {
  id: string;
  name: string;
  code: string;
  short_code: string | null;
  fair_rotation_enabled: boolean;
  created_at: string;
};

export type Termin = {
  id: string;
  type: TerminType;
  title: string;
  trainer: string;
  trainer_id: string | null;
  location: string;
  courts: string;
  date: string; // YYYY-MM-DD
  start_time: string; // HH:MM:SS
  end_time: string; // HH:MM:SS
  description: string;
  max_tn: number;
  price: number | null;
  visible_groups: string[];
  register_groups: string[];
  notify_create: boolean;
  reminder_enabled: boolean;
  registration_opens_date: string | null;
  registration_opens_time: string | null;
  registration_opens_hidden: boolean;
  registration_closes_date: string | null;
  registration_closes_time: string | null;
  court_groups_published_at: string | null;
  court_groups_switch_time: string | null;
  session_format: SessionFormat;
  court_groups_show_members: boolean;
  // Turniere: registration happens outside the app, via this link + hint.
  external_url: string | null;
  external_hint: string | null;
  allocation_proposed_at: string | null;
  allocation_run_at: string | null;
  created_by: string | null;
  created_at: string;
};

export type Registration = {
  id: string;
  termin_id: string;
  user_id: string;
  status: RegistrationStatus;
  created_at: string;
};

export type RegistrationAllocation = {
  id: string;
  termin_id: string;
  user_id: string;
  quote: number | null;
  included: boolean;
  excluded_from_rotation: boolean;
  decided_at: string;
  rank_order: number | null;
  applicant_count: number | null;
  last_participation: string | null;
  never_participated: boolean;
};

export type PlayerNote = {
  id: string;
  user_id: string;
  author_id: string | null;
  note: string;
  created_at: string;
};

// One Begegnung of a Spieltag (one opponent team) ...
export type DescriptionTemplate = {
  id: string;
  title: string;
  body: string;
  created_by: string | null;
  created_at: string;
};

export type SpieltagMatch = {
  id: string;
  termin_id: string;
  opponent: string;
  position: number;
  created_at: string;
};

// ... and one Spiel (e.g. a doubles) within it. sets = [[ours, theirs], ...].
export type SpieltagGame = {
  id: string;
  match_id: string;
  position: number;
  our_player_1: string | null;
  our_player_2: string | null;
  opp_player_1: string;
  opp_player_2: string;
  sets: [number, number][];
  created_at: string;
};

export type TerminCourtGroup = {
  id: string;
  termin_id: string;
  label: string;
  trainer_name: string;
  trains_in_round: 1 | 2;
  created_at: string;
};

export type TrainerGroup = {
  user_id: string;
  group_id: string;
};

export type TerminCourtGroupMember = {
  group_id: string;
  user_id: string;
};

export type RoundQuote = {
  user_id: string;
  quote: number;
};

export type RecentPartner = {
  user_id: string;
  partner_id: string;
  times_together: number;
};

export type WaitlistRank = {
  user_id: string;
  rank_order: number;
};

export type PlayerAttendanceStat = {
  user_id: string;
  total_trainings: number;
  registered_count: number;
  confirmed_count: number;
};

export type AllocationDecision = {
  user_id: string;
  termin_id: string;
  title: string;
  date: string;
  start_time: string;
  location: string;
  register_groups: string[];
  final_status: RegistrationStatus;
  quote: number | null;
  endpoint: string | null;
  p256dh: string | null;
  auth: string | null;
};

export type SkillLevel = {
  user_id: string;
  skill_level: number | null;
};

export type PlayerTrainerStat = {
  user_id: string;
  trainer_id: string;
  trainer_name: string;
  session_count: number;
};

export type Message = {
  id: string;
  group_id: string;
  user_id: string;
  content: string;
  created_at: string;
};

type MessageInsert = Pick<Message, "group_id" | "user_id" | "content">;

export type Announcement = {
  id: string;
  content: string;
  visible_groups: string[];
  created_by: string | null;
  created_at: string;
};

type AnnouncementInsert = Pick<Announcement, "content" | "visible_groups" | "created_by">;

export type PushSubscriptionRow = {
  id: string;
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  created_at: string;
};

type PushSubscriptionInsert = Pick<PushSubscriptionRow, "user_id" | "endpoint" | "p256dh" | "auth">;

export type ApnsTokenRow = {
  id: string;
  user_id: string;
  device_token: string;
  created_at: string;
};

export type ApnsTokenTarget = { device_token: string };

export type ConfirmedApnsTarget = { user_id: string; device_token: string };

export type ApnsTokenForUser = { user_id: string; device_token: string };

export type PushSubscriptionTarget = {
  endpoint: string;
  p256dh: string;
  auth: string;
};

export type WaitlistPromotionPush = {
  user_id: string;
  termin_id: string;
  title: string;
  date: string;
  start_time: string;
  location: string;
  register_groups: string[];
  endpoint: string | null;
  p256dh: string | null;
  auth: string | null;
};

export type DueTrainingReminder = {
  termin_id: string;
  title: string;
  date: string;
  start_time: string;
  register_groups: string[];
};

export type ConfirmedPushTarget = {
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
};

export type OpenedRegistrationPush = {
  termin_id: string;
  title: string;
  date: string;
  start_time: string;
  register_groups: string[];
  user_id: string;
  endpoint: string | null;
  p256dh: string | null;
  auth: string | null;
};

export type IcalEvent = {
  id: string;
  title: string;
  description: string;
  location: string;
  date: string;
  start_time: string;
  end_time: string;
};

type TerminInsert = Pick<
  Termin,
  | "type"
  | "title"
  | "trainer"
  | "trainer_id"
  | "location"
  | "courts"
  | "date"
  | "start_time"
  | "end_time"
  | "description"
  | "max_tn"
  | "price"
  | "visible_groups"
  | "register_groups"
  | "notify_create"
  | "reminder_enabled"
  | "registration_opens_date"
  | "registration_opens_time"
  | "registration_opens_hidden"
  | "registration_closes_date"
  | "registration_closes_time"
> &
  // Optional — only ever set later, via the Trainingsgruppen editor, never
  // at creation, so it can't be a required field here like the rest.
  Partial<Pick<Termin, "court_groups_switch_time" | "session_format" | "court_groups_show_members" | "external_url" | "external_hint">>;

export interface Database {
  __InternalSupabase: {
    PostgrestVersion: "13";
  };
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Profile;
        // birth_date / gender are deliberately not part of Profile (not readable through
        // ordinary queries); it can still be written by the server routes.
        Update: Partial<Profile> & { birth_date?: string | null; gender?: Gender | null; terms_accepted_at?: string | null };
        Relationships: [];
      };
      groups: {
        Row: Group;
        Insert: Group;
        Update: Partial<Group>;
        Relationships: [];
      };
      termine: {
        Row: Termin;
        Insert: TerminInsert;
        Update: Partial<TerminInsert>;
        Relationships: [];
      };
      registrations: {
        Row: Registration;
        Insert: Registration;
        Update: Partial<Registration>;
        Relationships: [
          {
            foreignKeyName: "registrations_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      messages: {
        Row: Message;
        Insert: MessageInsert;
        Update: never;
        Relationships: [];
      };
      announcements: {
        Row: Announcement;
        Insert: AnnouncementInsert;
        Update: never;
        Relationships: [];
      };
      push_subscriptions: {
        Row: PushSubscriptionRow;
        Insert: PushSubscriptionInsert;
        Update: never;
        Relationships: [];
      };
      apns_tokens: {
        Row: ApnsTokenRow;
        Insert: never;
        Update: never;
        Relationships: [];
      };
      registration_allocations: {
        Row: RegistrationAllocation;
        Insert: never;
        Update: never;
        Relationships: [];
      };
      player_notes: {
        Row: PlayerNote;
        Insert: never;
        Update: never;
        Relationships: [];
      };
      description_templates: {
        Row: DescriptionTemplate;
        Insert: Pick<DescriptionTemplate, "title" | "body"> & Partial<Pick<DescriptionTemplate, "created_by">>;
        Update: Partial<Pick<DescriptionTemplate, "title" | "body">>;
        Relationships: [];
      };
      spieltag_matches: {
        Row: SpieltagMatch;
        Insert: Pick<SpieltagMatch, "termin_id" | "opponent"> & Partial<Pick<SpieltagMatch, "position">>;
        Update: Partial<Pick<SpieltagMatch, "opponent" | "position">>;
        Relationships: [];
      };
      spieltag_games: {
        Row: SpieltagGame;
        Insert: Pick<SpieltagGame, "match_id"> &
          Partial<Pick<SpieltagGame, "position" | "our_player_1" | "our_player_2" | "opp_player_1" | "opp_player_2" | "sets">>;
        Update: Partial<Pick<SpieltagGame, "position" | "our_player_1" | "our_player_2" | "opp_player_1" | "opp_player_2" | "sets">>;
        Relationships: [];
      };
      trainer_groups: {
        Row: TrainerGroup;
        Insert: TrainerGroup;
        Update: never;
        Relationships: [];
      };
      termin_court_groups: {
        Row: TerminCourtGroup;
        Insert: never;
        Update: never;
        Relationships: [];
      };
      termin_court_group_members: {
        Row: TerminCourtGroupMember;
        Insert: TerminCourtGroupMember;
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      submit_teamcode: { Args: { p_code: string }; Returns: UserStatus };
      retry_code: { Args: Record<string, never>; Returns: void };
      approve_request: { Args: { p_user_id: string; p_group_id: string }; Returns: void };
      reject_request: { Args: { p_user_id: string }; Returns: void };
      resubmit_request: { Args: Record<string, never>; Returns: void };
      register_for_termin: { Args: { p_termin_id: string }; Returns: RegistrationStatus };
      cancel_registration: { Args: { p_termin_id: string }; Returns: void };
      admin_remove_participant: { Args: { p_termin_id: string; p_user_id: string }; Returns: void };
      admin_add_participant: { Args: { p_termin_id: string; p_user_id: string }; Returns: RegistrationStatus };
      create_group: { Args: { p_name: string; p_short_code?: string | null }; Returns: Group };
      rename_group: { Args: { p_group_id: string; p_name: string; p_short_code?: string | null }; Returns: void };
      remove_group_member: { Args: { p_user_id: string }; Returns: void };
      delete_group: { Args: { p_group_id: string }; Returns: void };
      merge_guest_into_member: { Args: { p_guest_id: string; p_member_id: string }; Returns: { registrations: number; court_seats: number; notes: number } };
      get_personal_details: { Args: Record<string, never>; Returns: { user_id: string; birth_date: string | null; gender: Gender | null }[] };
      set_my_personal_details: { Args: { p_birth_date: string; p_gender: Gender }; Returns: void };
      admin_set_personal_details: { Args: { p_user_id: string; p_birth_date: string | null; p_gender: Gender | null }; Returns: void };
      get_my_personal_details: { Args: Record<string, never>; Returns: { birth_date: string | null; gender: Gender | null }[] };
      rate_limit_blocked: { Args: { p_key: string; p_limit: number; p_window_seconds: number }; Returns: boolean };
      rate_limit_record: { Args: { p_key: string }; Returns: void };
      set_trainer_groups: { Args: { p_user_id: string; p_group_ids: string[] }; Returns: void };
      set_user_role: { Args: { p_user_id: string; p_role: "member" | "trainer" | "captain" }; Returns: void };
      admin_update_profile: { Args: { p_user_id: string; p_name: string; p_group_id: string | null }; Returns: void };
      delete_message: { Args: { p_message_id: string }; Returns: void };
      delete_announcement: { Args: { p_id: string }; Returns: void };
      get_announcement_push_subscriptions: { Args: { p_announcement_id: string }; Returns: PushSubscriptionTarget[] };
      get_my_ical_token: { Args: Record<string, never>; Returns: string };
      get_ical_events: { Args: { p_token: string }; Returns: IcalEvent[] };
      get_termin_push_subscriptions: { Args: { p_termin_id: string }; Returns: PushSubscriptionTarget[] };
      admin_delete_push_subscription: { Args: { p_endpoint: string }; Returns: void };
      claim_waitlist_promotions: { Args: Record<string, never>; Returns: WaitlistPromotionPush[] };
      claim_due_training_reminders: { Args: Record<string, never>; Returns: DueTrainingReminder[] };
      get_confirmed_push_subscriptions: { Args: { p_termin_id: string }; Returns: ConfirmedPushTarget[] };
      claim_opened_registrations: { Args: Record<string, never>; Returns: OpenedRegistrationPush[] };
      register_apns_token: { Args: { p_device_token: string }; Returns: void };
      get_termin_apns_tokens: { Args: { p_termin_id: string }; Returns: ApnsTokenTarget[] };
      get_announcement_apns_tokens: { Args: { p_announcement_id: string }; Returns: ApnsTokenTarget[] };
      admin_delete_apns_token: { Args: { p_device_token: string }; Returns: void };
      get_confirmed_apns_tokens: { Args: { p_termin_id: string }; Returns: ConfirmedApnsTarget[] };
      get_apns_tokens_for_users: { Args: { p_user_ids: string[] }; Returns: ApnsTokenForUser[] };
      claim_due_allocations: { Args: Record<string, never>; Returns: void };
      toggle_allocation_inclusion: { Args: { p_allocation_id: string; p_included: boolean }; Returns: void };
      confirm_termin_allocation: { Args: { p_termin_id: string }; Returns: AllocationDecision[] };
      set_group_rotation: { Args: { p_group_id: string; p_enabled: boolean }; Returns: void };
      admin_set_rotation_excluded: { Args: { p_user_id: string; p_excluded: boolean }; Returns: void };
      add_player_note: { Args: { p_user_id: string; p_note: string }; Returns: void };
      save_termin_court_groups: { Args: { p_termin_id: string; p_groups: unknown }; Returns: void };
      get_round1_quotes: { Args: { p_club_group_id: string; p_user_ids: string[] }; Returns: RoundQuote[] };
      get_recent_partners: { Args: { p_club_group_id: string; p_user_ids: string[] }; Returns: RecentPartner[] };
      get_waitlist_rank: { Args: { p_termin_id: string }; Returns: WaitlistRank[] };
      get_player_attendance_stats: { Args: Record<string, never>; Returns: PlayerAttendanceStat[] };
      get_skill_levels: { Args: Record<string, never>; Returns: SkillLevel[] };
      set_skill_level: { Args: { p_user_id: string; p_skill_level: number | null }; Returns: void };
      get_player_trainer_stats: { Args: Record<string, never>; Returns: PlayerTrainerStat[] };
      set_court_groups_published: { Args: { p_termin_id: string; p_published: boolean }; Returns: void };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
