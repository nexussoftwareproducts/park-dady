# Park Dady - Folder & Domain Architecture

This project is organized into two primary domain spaces: **User (Driver)** and **Host (Parking Space Provider)**.

---

## 📁 Directory Structure Breakdown

```
src/
├── app/
│   ├── (user)/                   # 👤 USER ROUTE GROUP (Driver / Parking Seeker)
│   │   ├── layout.tsx            # User App Shell (Bottom Tab Bar, User Header)
│   │   ├── explore/              # Search & Interactive Parking Map
│   │   ├── spot/[id]/            # Spot details & booking drawer
│   │   ├── bookings/             # Active & past ticket history
│   │   ├── active-ticket/        # Live countdown timer & QR entry pass
│   │   ├── garage/               # Vehicle manager (license plates)
│   │   └── profile/              # User payment methods & preferences
│   │
│   └── (host)/                   # 🏢 HOST ROUTE GROUP (Parking Owner / Provider)
│       ├── layout.tsx            # Host App Shell (Host Header & Earnings summary)
│       ├── dashboard/            # Host revenue & spot status dashboard
│       ├── my-spots/             # List of owned parking spaces & live toggle
│       ├── add-spot/             # Multi-step space registration wizard
│       ├── scanner/              # Ticket QR validator for entry gates
│       └── analytics/            # Peak occupancy & payout statistics
│
└── features/                     # 🧩 FEATURE LOGIC & DOMAIN MODULES
    ├── user/                     # User-specific components, hooks, services, types
    ├── host/                     # Host-specific components, hooks, services, types
    └── shared/                   # Cross-domain components, hooks, types, utilities
```

---

## 🔄 Domain Isolation Rule
- **User components & hooks** live in `@/features/user/*`
- **Host components & hooks** live in `@/features/host/*`
- Shared elements (Map Engine, PWA status, UI primitives) live in `@/features/shared/*`
