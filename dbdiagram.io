// ---------------------------------------------------------------------------
// ENUMS
// ---------------------------------------------------------------------------
Enum university_type {
  PUBLIC
  SEMI_PUBLIC
  PRIVATE
}

Enum diploma_recognition_type {
  RECOGNIZED
  EVALUATION_REQUIRED
  NOT_RECOGNIZED
}

Enum diploma_type {
  BAC
  DEUG
  DUT
  BTS
  LICENSE
  LICENSE_PRO
  MASTER
  MASTER_SPECIALISE
  INGENIEUR_DIPLOME
  DOCTORAT
}

Enum school_level_type {
  MIDDLE_SCHOOL
  HIGH_SCHOOL
}

Enum user_type {
  ADMIN
  USER
}

Enum auth_provider_type {
  LOCAL
  GOOGLE
}

Enum locale_type {
  EN
  FR
  AR
}

// ---------------------------------------------------------------------------
// LOOKUP TABLES (names moved to translations)
// ---------------------------------------------------------------------------
Table filieres {
  id UUID [pk, default: `gen_random_uuid()`]
  // name removed
  created_at timestamptz [not null, default: `now()`]
  updated_at timestamptz [not null, default: `now()`]
}

Table filiere_translations {
  id UUID [pk, default: `gen_random_uuid()`]
  filiere_id UUID [not null]
  locale locale_type [not null]
  name varchar [not null]

  Indexes {
    (filiere_id, locale) [unique]
  }
}

Table categories {
  id UUID [pk, default: `gen_random_uuid()`]
  // name removed
  created_at timestamptz [not null, default: `now()`]
  updated_at timestamptz [not null, default: `now()`]
}

Table category_translations {
  id UUID [pk, default: `gen_random_uuid()`]
  category_id UUID [not null]
  locale locale_type [not null]
  name varchar [not null]

  Indexes {
    (category_id, locale) [unique]
  }
}

Table cities {
  id UUID [pk, default: `gen_random_uuid()`]
  // name, region removed
  created_at timestamptz [not null, default: `now()`]
}

Table city_translations {
  id UUID [pk, default: `gen_random_uuid()`]
  city_id UUID [not null]
  locale locale_type [not null]
  name varchar [not null]
  region varchar   // nullable – region may be translated too

  Indexes {
    (city_id, locale) [unique]
  }
}

// ---------------------------------------------------------------------------
// UNIVERSITIES
// ---------------------------------------------------------------------------
Table universities {
  id UUID [pk, default: `gen_random_uuid()`]
  // name, description removed
  type university_type [not null]
  logo_url text
  is_approved boolean [not null, default: false]
  internat_available boolean [not null, default: false]
  bourse_available boolean [not null, default: false]
  abreviation text // ensa - university translation



  created_at timestamptz [not null, default: `now()`]
  updated_at timestamptz [not null, default: `now()`]

  Indexes {
    type
    is_approved
  }
}

Table uni_images {
  id UUID [pk, default: `gen_random_uuid()`]
  university_id UUID [not null]
  
  image_url text [not null]
  
  // Optional metadata
  alt_text varchar                    // for accessibility and SEO
  city text
  
  // Ordering (1 = main/hero image)
  display_order integer [default: 0]
  
  // Status
  is_approved boolean [not null, default: true]  // admin can approve/reject images
  
  // Audit
  uploaded_by UUID          // user who uploaded the image
  created_at timestamptz [not null, default: `now()`]
  updated_at timestamptz [not null, default: `now()`]
  
  Indexes {
    (university_id, display_order)     // for fetching images in order
    university_id
    is_approved
  }
}

// Foreign keys
Ref: uni_images.university_id > universities.id [delete: cascade]
Ref: uni_images.uploaded_by > users.id [delete: set null]

Table university_translations {
  id UUID [pk, default: `gen_random_uuid()`]
  university_id UUID [not null]
  locale locale_type [not null]
  name varchar [not null]
  description text

  Indexes {
    (university_id, locale) [unique]
  }
}

Table university_locations {
  id UUID [pk, default: `gen_random_uuid()`]
  university_id UUID [not null]
  city_id UUID [not null]
  address text                   // addresses are often kept as‑is, but could be translatable if needed
  website text
  longitude numeric(9,6)
  latitude numeric(9,6)
  created_at timestamptz [not null, default: `now()`]
  updated_at timestamptz [not null, default: `now()`]

  Indexes {
    university_id
    city_id
    (university_id, city_id) [unique]
  }
}

// ---------------------------------------------------------------------------
// PROGRAMS
// ---------------------------------------------------------------------------
Table programs {
  id UUID [pk, default: `gen_random_uuid()`]
  university_id UUID [not null]
  category_id UUID [not null]
  diploma_type diploma_type [not null]
  // name, concours_steps removed
  years_of_study smallint [not null]
  monthly_subscription decimal(10,2)
  max_age smallint
  bac_validity_years smallint [default: 0]
  entrance_grade decimal(4,2) [default: 10.00]
  has_concours boolean [not null, default: false]
  diploma_recognition_abroad_status diploma_recognition_type
  diploma_recognition_morocco_status diploma_recognition_type
  is_approved boolean [not null, default: false]
  registration_start_date date
  registration_end_date date
  created_at timestamptz [not null, default: `now()`]
  updated_at timestamptz [not null, default: `now()`]

  Indexes {
    university_id
    category_id
    diploma_type
    (registration_start_date, registration_end_date)
  }

  Note: 'CHECK (registration_end_date IS NULL OR registration_end_date > registration_start_date) -- add manually'
}

Table program_translations {
  id UUID [pk, default: `gen_random_uuid()`]
  program_id UUID [not null]
  locale locale_type [not null]
  name varchar [not null]
  concours_steps text            // multi‑step text that may be long and translatable

  Indexes {
    (program_id, locale) [unique]
  }
}

Table program_allowed_filieres {
  program_id UUID [not null]
  filiere_id UUID [not null]

  Indexes {
    (program_id, filiere_id) [pk]
  }
}

// ---------------------------------------------------------------------------
// USERS (unchanged logic)
// ---------------------------------------------------------------------------
Table users {
  id UUID [pk, default: `gen_random_uuid()`]
  first_name varchar [not null]
  last_name varchar [not null]
  role user_type [not null, default: 'USER']
  email varchar
  password_hash varchar
  auth_provider auth_provider_type [not null, default: 'LOCAL']
  google_id varchar
  age smallint

  school_level school_level_type
  filiere_id UUID
  degree diploma_type [default: 'BAC']
  bac_year smallint
  bac_grade decimal(4,2)
  regional_note decimal(4,2)
  national_note decimal(4,2)
  controle_continue_note decimal(4,2)
  is_dropout boolean [default: false]

  can_afford_private_school boolean [not null, default: false]
  max_private_school_budget integer [default: 0]
  profile_pic text // don't forget

  two_factor_secret varchar
  is_2fa_enabled boolean [not null, default: false]
  pending_2fa_code varchar
  pending_2fa_expires_at timestamptz

  created_at timestamptz [not null, default: `now()`]
  updated_at timestamptz [not null, default: `now()`]

  Indexes {
    filiere_id
    school_level
    (email) [unique, note: 'add as PARTIAL unique index WHERE email IS NOT NULL']
  }

  Note: '''
    CHECK (
      (auth_provider = 'LOCAL' AND password_hash IS NOT NULL AND google_id IS NULL) OR
      (auth_provider = 'GOOGLE' AND google_id IS NOT NULL AND password_hash IS NULL)
    ) -- add manually
  '''
}

Table user_interested_categories {
  user_id UUID [not null]
  category_id UUID [not null]

  Indexes {
    (user_id, category_id) [pk]
  }
}

Table user_devices {
  id UUID [pk, default: `gen_random_uuid()`]
  user_id UUID [not null]
  device_id varchar [not null]  // hashed fingerprint
  device_name varchar
  user_agent text
  ip_address inet
  last_used_at timestamptz [not null, default: `now()`]
  is_trusted boolean [not null, default: true]
  created_at timestamptz [not null, default: `now()`]
  
  Indexes {
    (user_id, device_id) [unique]
    user_id
    last_used_at
  }
}


ENUM notification_category {
  USER_ADD_UNIVERSITY
  USER_ADD_PROGRAM
  USER_REPORT_ISSUE
  ADMIN_APPROVE_UNIVERSITY
  ADMIN_DECLINE_UNIVERSITY
  ADMIN_APPROVE_PROGRAM
  ADMIN_DECLINE_PROGRAM
}

Table notifications {
  id UUID [pk, default: `gen_random_uuid()`]
  receiver_id UUID [not null]                // who gets the notification (user or admin)
  sender_id UUID                 // who triggered it (user who submitted, admin who acted)
  category notification_category [not null]
  
  // Content
  title varchar [not null]                   // short summary, e.g., "New University Pending"
  message text                               // main description
  admin_message text                         // optional message from admin when approving/declining
  
  // Status
  is_read boolean [not null, default: false]
  is_actioned boolean [not null, default: false]  // whether the action was taken (approve/decline)
  
  // Action link (URL to review/approve page)
  action_url text
  
  created_at timestamptz [not null, default: `now()`]
  
  Indexes {
    receiver_id                             // for "get all notifications for this user"
    (receiver_id, is_read)                  // for "get unread notifications for this user"
    // created_at [desc]                       // for "show newest first"
    category                                // for "filter by category"
  }
}

// Foreign keys
Ref: notifications.receiver_id > users.id [delete: cascade]
Ref: notifications.sender_id > users.id [delete: set null]

Table user_interested_cities {
  user_id UUID [not null]
  city_id UUID [not null]

  Indexes {
    (user_id, city_id) [pk]
  }
}

Table favoris {
  user_id UUID [not null]
  university_id UUID [not null]
  created_at timestamptz [not null, default: `now()`]

  Indexes {
    (user_id, university_id) [pk]
    user_id
    university_id
  }
}

// ---------------------------------------------------------------------------
// RELATIONSHIPS (added translation FKs)
// ---------------------------------------------------------------------------
Ref: filiere_translations.filiere_id > filieres.id [delete: cascade]
Ref: category_translations.category_id > categories.id [delete: cascade]
Ref: city_translations.city_id > cities.id [delete: cascade]

Ref: university_translations.university_id > universities.id [delete: cascade]
Ref: program_translations.program_id > programs.id [delete: cascade]

Ref: university_locations.university_id > universities.id [delete: cascade]
Ref: university_locations.city_id > cities.id [delete: restrict]

Ref: programs.university_id > universities.id [delete: cascade]
Ref: programs.category_id > categories.id [delete: restrict]

Ref: program_allowed_filieres.program_id > programs.id [delete: cascade]
Ref: program_allowed_filieres.filiere_id > filieres.id [delete: restrict]

Ref: users.filiere_id > filieres.id [delete: set null]
Ref: user_devices.user_id > users.id [delete: cascade]

Ref: user_interested_categories.user_id > users.id [delete: cascade]
Ref: user_interested_categories.category_id > categories.id [delete: cascade]

Ref: user_interested_cities.user_id > users.id [delete: cascade]
Ref: user_interested_cities.city_id > cities.id [delete: cascade]

Ref: favoris.user_id > users.id [delete: cascade]
Ref: favoris.university_id > universities.id [delete: cascade]

