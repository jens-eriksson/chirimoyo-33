# Chirimoyo 33 - Specification Requirements Guide

This guide clarifies what specification requirements are mandatory and how to write effective specs that align with the Chirimoyo 33 Constitution.

---

## What is a Specification?

A **specification** (spec) is a formal description of a feature or change that defines:
- **What** the feature does (user value)
- **How** users interact with it (acceptance scenarios)
- **What** components/services are involved (technical scope)
- **What** assumptions and constraints apply
- **How** success is measured (acceptance criteria)

A spec is **NOT**:
- A task breakdown (that's the plan)
- An implementation guide (that comes after spec approval)
- A documentation of existing code (that's code comments)

---

## Mandatory Spec Sections

Every specification MUST include these sections:

### 1. User Scenarios & Testing

**Purpose**: Define the feature from the user's perspective.

**Requirements**:
- List at least 3 prioritized user stories (P1, P2, P3)
- Each story MUST be **independently testable** - can be developed and shipped alone
- Each story MUST have **acceptance scenarios** in Gherkin format: Given-When-Then
- Include **edge cases** section (boundary conditions, error scenarios)

**Why**: Independently testable stories prevent scope creep and enable parallel development.

**Example** (Good):
```
### User Story 1 - Admin Can View Booking List (Priority: P1)

Admin opens the admin dashboard and sees all bookings in a table with:
- Guest name, email, check-in/out dates, price, payment status

Independent Test: Admin logs in → sees bookings table → confirms data displays correctly

Acceptance Scenarios:
1. Given admin is logged in, When they navigate to Bokningar tab, Then they see a list of all bookings
2. Given a booking exists, When admin views the list, Then payment status shows correctly
```

**Example** (Bad):
```
### User Story 1 - Admin Dashboard

The admin dashboard needs to be built with all features including bookings, users, images, etc.

Independent Test: Build everything and test it all together.
```

---

### 2. Functional Requirements

**Purpose**: Define exact behavior and data flow.

**Requirements**:
- List all features in the spec as bullet points
- Each requirement MUST reference which **component(s)** implement it
- Each requirement MUST specify **data inputs/outputs** with types
- Specify any **external integrations** (Firebase, Google Auth, etc.)
- List **state changes** (which service properties change and when)

**Why**: Functional clarity prevents implementation ambiguity. Type specifications align with Constitution principle IV (Type Safety).

**Example** (Good):
```
## Functional Requirements

- **FR1**: Admin BookingsComponent displays real-time list of bookings from BookingService.getBookings()
  - Input: None (component initializes subscription on init)
  - Output: Booking[] (interface from models.ts)
  - Service: BookingService.onBookingsChanged: Observable<Booking[]>
  
- **FR2**: Clicking a booking status button calls BookingService.updatePaymentStatus(bookingId, status)
  - Input: bookingId (string), status (boolean: true = paid, false = unpaid)
  - Output: void; triggers onBookingsChanged observable
  - Service: BookingService.updatePaymentStatus()
```

**Example** (Bad):
```
## Requirements

- The admin should be able to see bookings
- Bookings should update in real-time
- Users should pay for bookings
```

---

### 3. UI/UX Requirements

**Purpose**: Define how the feature looks and feels.

**Requirements**:
- Describe layout (desktop and mobile)
- Specify responsive breakpoints (mobile < 768px, desktop >= 768px)
- List all form fields, buttons, and labels
- Define error/success messages
- Specify color usage (reference CSS variables: `var(--primary-color)`, etc.)

**Why**: Aligns with Constitution principle III (Responsive Design First). Prevents ambiguity about what "mobile friendly" means.

**Example** (Good):
```
## UI/UX Requirements

### Desktop (≥ 768px)
- Horizontal tabs at top: [Bokningar] [Användare] [Bilder] [Priser] [Egenskaper] [Beskrivning]
- Tab content below

### Mobile (< 768px)
- Dropdown menu showing current tab with ▼ indicator
- Full-width button, taps to open menu
- Stacked menu items with active tab highlighted

### Color & Styling
- Active tab: `var(--primary-color)` text + underline
- Hover state: `var(--hover-bg)` background
- Buttons: `var(--primary-dark)` on hover
```

---

### 4. Data Model & Types

**Purpose**: Define all TypeScript interfaces and Firestore document structures.

**Requirements**:
- Define each interface/type with all fields and types
- Specify Firestore collection names and document structure
- Define relationships between models (e.g., Booking references User by userId)
- Note any computed fields (derived from other fields)
- Specify validation rules (required fields, format constraints)

**Why**: Aligns with Constitution principle IV (Type Safety - No `any`). Prevents data mismatches.

**Example** (Good):
```
## Data Model

### Booking (Firestore: `/bookings/{bookingId}`)
```typescript
interface Booking {
  id?: string;
  userId: string;              // Foreign key to User.uid
  userName: string;            // User's display name (cached)
  userEmail: string;
  checkInDate: Date;
  checkOutDate: Date;
  numberOfDays: number;        // Computed: days between check-in/out
  totalPrice: number;          // Computed: price × numberOfDays
  payed: boolean;              // Payment status
  message?: string;            // Optional booking message
  createdAt: Date;
}
```

### Validation Rules
- `checkOutDate` MUST be >= `checkInDate` + 1 day
- `totalPrice` MUST be > 0
- `userEmail` MUST match email regex
- `numberOfDays` MUST match actual date difference
```

---

### 5. Service Interfaces

**Purpose**: Define how components interact with services.

**Requirements**:
- List all service methods used by this feature
- Specify method signature (inputs, outputs, return type)
- Specify if method is synchronous or async (Promise/Observable)
- Note any side effects (e.g., "updates database and emits observable")
- Include error handling expectations

**Why**: Aligns with Constitution principle II (Service-Driven Data Flow). Clear contracts prevent implementation surprises.

**Example** (Good):
```
## Service Interfaces

### BookingService

#### getBookings(): Observable<Booking[]>
- Returns: Observable that emits current list and updates on any booking change
- Side Effects: Subscribes to Firestore `/bookings` collection with onSnapshot
- Error Handling: Emits error via observable if permission denied
- Cleanup: Listener MUST be unsubscribed in component's ngOnDestroy

#### updatePaymentStatus(bookingId: string, payed: boolean): Promise<void>
- Input: bookingId (doc ID), payed (true = paid, false = unpaid)
- Output: Promise resolves when Firestore write completes
- Side Effects: Updates Firestore document; triggers getBookings() observable
- Error: Throws error if booking not found or permission denied
```

---

### 6. Non-Functional Requirements

**Purpose**: Define performance, security, and quality constraints.

**Requirements**:
- **Performance**: Response times, load times
- **Scalability**: How many bookings/users can system handle
- **Security**: Authentication checks, data access rules
- **Accessibility**: WCAG 2.1 AA compliance, keyboard navigation
- **Reliability**: Error handling, data consistency

**Example** (Good):
```
## Non-Functional Requirements

### Security (NFR-SEC)
- NFR-SEC-1: Only admin users can access BookingsComponent (enforced by route guard)
- NFR-SEC-2: Firestore rules prevent non-admin users from reading /bookings collection
- NFR-SEC-3: Payment status updates require authentication

### Performance (NFR-PERF)
- NFR-PERF-1: Booking list renders in < 1 second on desktop
- NFR-PERF-2: Real-time updates reflect in UI within 500ms of database change

### Accessibility (NFR-A11Y)
- NFR-A11Y-1: All buttons have proper labels (linked via `for` and `id`)
- NFR-A11Y-1: Forms keyboard-navigable (Tab, Enter, Escape keys work)
- NFR-A11Y-3: Error messages visible and color-accessible (not red-only)
```

---

### 7. Assumptions & Constraints

**Purpose**: Document what you're NOT building and what limitations exist.

**Requirements**:
- List any pre-requisites (e.g., "assumes user is authenticated")
- Document scope boundaries (what's explicitly OUT OF SCOPE)
- Note technical constraints (tech stack, dependencies)
- List open questions for clarification

**Example** (Good):
```
## Assumptions & Constraints

### Assumptions
- User is authenticated via Google Sign-In (AuthService ensures this)
- Firebase Firestore is available and connected
- Admin user has read/write permissions to /bookings collection

### Out of Scope
- Email notifications when booking status changes (future feature)
- Bulk operations on multiple bookings (P2 feature)
- Booking cancellation/refunds (handled by separate feature)

### Technical Constraints
- Angular 20+ with standalone components (Constitution principle I)
- Real-time updates via Firestore onSnapshot (Constitution principle V)
- Must support mobile < 768px width (Constitution principle III)

### Open Questions
- Should admins see deleted bookings? (CLARIFY with product owner)
- What timezone for check-in dates? (CLARIFY with product owner)
```

---

## Spec Quality Checklist

Before submitting a spec for review, verify:

- [ ] **User Stories**: At least 3 stories, each independently testable, with clear priorities
- [ ] **Acceptance Scenarios**: Each story has Given-When-Then scenarios
- [ ] **Edge Cases**: Documented (boundary conditions, error states)
- [ ] **Functional Requirements**: Each references specific components/services
- [ ] **Data Models**: All interfaces defined with types, no `any` type
- [ ] **Service Interfaces**: All methods defined with signatures and side effects
- [ ] **UI/UX**: Responsive design described (desktop & mobile)
- [ ] **Non-Functional**: Security, performance, accessibility documented
- [ ] **Assumptions & Constraints**: Out-of-scope items and open questions listed
- [ ] **Alignment**: Spec follows Constitution principles (especially I, II, III, IV, V)

---

## Examples of Good Specs

- See `.specify/templates/spec-template.md` for structure
- Review any completed feature specs in `.specify/features/` directory

---

## Common Spec Mistakes to Avoid

❌ **Too Vague**: "Admin should be able to manage bookings"
✅ **Clear**: "Admin can mark booking as paid/unpaid via BookingService.updatePaymentStatus()"

❌ **No Types**: "Service accepts booking and returns data"
✅ **Typed**: "BookingService.getBookings(): Observable<Booking[]>"

❌ **Missing Mobile**: "Form should be responsive"
✅ **Specific**: "Form inputs stack vertically on mobile (< 768px), buttons full-width"

❌ **Untestable Stories**: "Build the entire admin dashboard"
✅ **Independently Testable**: "Admin can view booking list" (testable alone)

❌ **No Edge Cases**: "User can book a room"
✅ **With Edge Cases**: "User can book; error if check-out date ≤ check-in date"

---

## Spec Lifecycle

1. **Clarification Phase** (.specify/scripts/clarify)
   - Resolve ambiguities
   - Get answers to open questions
   - Refine acceptance criteria

2. **Spec Writing Phase**
   - Write using this guide
   - Include all 7 mandatory sections
   - Use the spec template

3. **Review Phase**
   - Team reviews spec against this checklist
   - Verify alignment with Constitution
   - Request clarifications if needed

4. **Approval Phase**
   - Product owner approves user stories
   - Tech lead approves technical feasibility
   - Mark status as "Approved"

5. **Planning Phase** (.specify/scripts/plan)
   - Break spec into tasks
   - Estimate effort per task
   - Assign priorities

6. **Implementation Phase**
   - Developers follow spec exactly
   - Tests verify acceptance scenarios
   - Spec becomes acceptance criteria

---

**Version**: 1.0.0 | **Created**: 2025-12-14 | **Last Updated**: 2025-12-14
