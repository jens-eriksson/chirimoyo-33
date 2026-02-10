# Chirimoyo 33 Constitution

## Core Principles

### I. Component-Based Architecture
Every feature is implemented as a reusable, self-contained Angular standalone component with clear inputs (via `@Input`) and outputs (via `@Output`). Components have single responsibility: presentation logic only. All business logic is encapsulated in services.

**Rationale**: Standalone components ensure modularity, testability, and maintainability. Clear component boundaries prevent tight coupling and enable parallel development.

### II. Service-Driven Data Flow
All data access and business logic MUST be encapsulated in services (AuthService, BookingService, PricingService, etc.). Components MUST NOT directly interact with Firebase. All Firestore calls, authentication, and data transformations happen in services. Components consume services via dependency injection.

**Rationale**: Centralized data flow simplifies testing, enables consistent error handling, and makes it easy to swap implementations for testing.

### III. Responsive Design First
All UI components MUST support mobile, tablet, and desktop viewports. Mobile styles use `@media (max-width: 768px)` breakpoints. Admin components provide both dropdown menus (mobile) and horizontal tabs (desktop). Buttons on mobile MUST stack vertically and be full-width for touch accessibility.

**Rationale**: Vacation rental sites serve significant mobile traffic. Responsive design is non-negotiable.

### IV. Type Safety - No `any` Type
TypeScript interfaces MUST be defined for all data models (Booking, User, Availability, etc.). Use of `any` type is forbidden unless explicitly justified in a comment. All component inputs/outputs and service methods MUST have explicit type annotations.

**Rationale**: Type safety catches errors at compile time, reduces runtime bugs, and improves IDE tooling.

### V. Real-Time Data Binding
Firestore real-time listeners (via `onSnapshot`) are used for live updates. All listeners MUST be properly unsubscribed in `ngOnDestroy` to prevent memory leaks. RxJS observables manage subscription lifecycle.

**Rationale**: Vacation rentals require up-to-the-second accuracy. Real-time sync prevents double-bookings and keeps availability current.

### VI. Authentication and Authorization
Google Sign-In is the ONLY authentication method. User role (admin vs. customer) determines access levels. Firebase Security Rules enforce authorization at the database level.

**Rationale**: Single sign-on improves security and user experience. Role-based control prevents unauthorized data access.

### VII. Accessibility and Spanish Localization
All forms and interactive elements have proper labels (linked via `for` and `id`). Error messages are clear and descriptive. UI text is in Spanish. Keyboard navigation works on all interactive elements.

**Rationale**: Accessible design ensures all customers can book successfully. Spanish reflects the property's target market.

## Development Standards

### Code Style and Organization
- SCSS is the stylesheet language. Use CSS variables for colors, shadows, borders.
- Component-level styles use Angular's view encapsulation.
- Follow Angular style guide: property decorators first, then lifecycle hooks, then methods.
- Keep methods focused and short (<20 lines when possible).

**File Structure**:
```
src/app/
├── components/      # UI components (standalone)
│   ├── booking/
│   ├── admin/       # Admin sub-components
│   └── ...
├── services/        # Data and business logic
├── models/          # TypeScript interfaces
└── environments/    # Firebase config
```

### Testing Requirements
- Unit tests REQUIRED for all services and component logic.
- Integration tests REQUIRED for booking flow, authentication, and data sync.
- E2E tests for critical user journeys.
- Test files co-located: `component.spec.ts` next to `component.ts`.

### Firebase Security
- Firestore rules enforce customers see only their own bookings.
- Admins have read/write access to all bookings and user data.
- Users can only modify their own profile fields.
- Storage rules restrict image uploads to admin role.

**Version**: 1.0.0 | **Ratified**: 2025-12-14 | **Last Amended**: 2025-12-14
