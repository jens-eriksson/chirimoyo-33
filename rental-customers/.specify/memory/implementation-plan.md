# Implementation Plan: Chirimoyo 33 - Vacation Rental Website

**Branch**: `main` | **Date**: 2025-12-14 | **Constitution**: v1.0.0

## Summary

Chirimoyo 33 is an Angular 20 + Firebase vacation rental website with public booking functionality and admin dashboard. This plan organizes ongoing development and improvements into actionable tasks aligned with the project Constitution.

## Technical Context

**Language/Version**: TypeScript 5.x, Angular 20.3.0  
**Primary Dependencies**: Firebase (Auth, Firestore, Storage), Angular Fire, RxJS, SCSS  
**Storage**: Firestore (NoSQL document database)  
**Testing**: Angular Testing Library, Jasmine, Karma  
**Target Platform**: Web (desktop, tablet, mobile)  
**Project Type**: Single web application (frontend + backend services via Firebase)  
**Performance Goals**: 
- Page load: < 3 seconds on 4G
- Booking form response: < 500ms
- Real-time updates: < 1 second  

**Constraints**: 
- Mobile-first responsive design (< 768px)
- Spanish UI language
- WCAG 2.1 AA accessibility compliance
- Zero double-booking race conditions

**Scale/Scope**: 
- 1 property, unlimited guests
- Unlimited bookings
- Admin + customer roles

## Constitution Check ✅

All features MUST comply with these core principles:

- ✅ **I. Component-Based Architecture**: Standalone components, single responsibility
- ✅ **II. Service-Driven Data Flow**: All Firebase logic in services, no direct component DB access
- ✅ **III. Responsive Design First**: Mobile < 768px, desktop >= 768px
- ✅ **IV. Type Safety**: No `any` type, all interfaces defined
- ✅ **V. Real-Time Data Binding**: Firestore listeners with cleanup in ngOnDestroy
- ✅ **VI. Authentication & Authorization**: Google Sign-In, role-based access
- ✅ **VII. Accessibility & Spanish**: Proper labels, Spanish text, keyboard navigation

## Project Structure

### Documentation

```text
.specify/
├── memory/
│   ├── constitution.md                    # Core principles
│   ├── specification-requirements.md      # Spec writing guide
│   └── implementation-plan.md            # This file
├── templates/
│   ├── spec-template.md                  # Feature spec template
│   ├── plan-template.md                  # Plan template
│   └── tasks-template.md                 # Tasks template
└── features/
    └── [feature-name]/
        ├── spec.md                       # Feature specification
        ├── plan.md                       # Implementation plan
        └── tasks.md                      # Task breakdown
```

### Source Code

```text
src/app/
├── components/
│   ├── admin/                            # Admin dashboard
│   │   ├── admin.ts|html|scss           # Main admin component
│   │   ├── admin-bookings/              # Booking management
│   │   ├── admin-images/                # Image management
│   │   ├── admin-pricing/               # Pricing management
│   │   ├── admin-features/              # Property features
│   │   ├── admin-description/           # Description editor
│   │   └── admin-users/                 # User management
│   ├── booking/                          # Booking form
│   ├── calendar/                         # Availability calendar
│   ├── navbar/                           # Navigation header
│   ├── footer/                           # Footer
│   └── [other components]/
├── services/
│   ├── auth.ts                          # Authentication
│   ├── booking.ts                       # Booking management
│   ├── pricing.ts                       # Price calculations
│   ├── availability.ts                  # Calendar availability
│   └── description.ts|features.ts|etc.
├── models/
│   └── models.ts                        # TypeScript interfaces
└── environments/
    ├── environment.ts                   # Development config
    └── environment.prod.ts              # Production config

tests/
├── unit/                                # Service tests
├── integration/                         # Feature tests
└── e2e/                                 # User journey tests
```

## Development Workflow

### Code Review Checklist

Before merging ANY code:

- [ ] Constitution compliance verified (type safety, service layer, responsive design)
- [ ] Unit tests pass (services, component logic)
- [ ] Integration tests pass (booking flow, auth, data sync)
- [ ] No TypeScript errors (`npm run build`)
- [ ] Responsive design tested on mobile < 768px
- [ ] Firestore listeners cleanup verified in ngOnDestroy
- [ ] Spanish UI text verified
- [ ] Accessibility check (labels, keyboard nav, color contrast)

### Git Workflow

1. Create feature branch: `feature/short-description`
2. Work on task-level commits: `feat: [task-id] description`
3. Open PR with link to task/spec
4. Pass code review checklist
5. Merge to `main`

---

# Tasks: Chirimoyo 33

## Phase 1: Setup & Configuration

**Purpose**: Project structure and build configuration

- [ ] **T001** Initialize Angular 20 project with standalone components
- [ ] **T002** [P] Configure Firebase (Auth, Firestore, Storage, Hosting)
- [ ] **T003** [P] Setup TypeScript strict mode and ESLint rules
- [ ] **T004** [P] Configure SCSS global styles with CSS variables (colors, shadows, spacing)
- [ ] **T005** Setup environment files for dev/prod Firebase configs
- [ ] **T006** [P] Create base models interface (User, Booking, Availability) in `src/app/models/models.ts`

---

## Phase 2: Foundational Services & Infrastructure

**Purpose**: Core data layer - MUST complete before any feature development

**⚠️ CRITICAL**: No component work begins until Phase 2 is complete

- [ ] **T007** [P] Create AuthService in `src/app/services/auth.ts`
  - Methods: `login()`, `logout()`, `getCurrentUser()`, `isAdmin()`
  - Observable: `authState$` for real-time auth changes
  
- [ ] **T008** [P] Create BookingService in `src/app/services/booking.ts`
  - Methods: `getBookings()`, `createBooking()`, `updatePaymentStatus()`, `deleteBooking()`
  - Observable: `onBookingsChanged$` for real-time updates with Firestore listener
  - Cleanup: Unsubscribe listener in service destroy

- [ ] **T009** [P] Create PricingService in `src/app/services/pricing.ts`
  - Methods: `getPriceRules()`, `calculatePrice()`, `getNights()`
  - Observable: `priceRules$` for real-time price changes

- [ ] **T010** [P] Create AvailabilityService in `src/app/services/availability.ts`
  - Methods: `getAvailability()`, `updateAvailability()`
  - Real-time listener for calendar data

- [ ] **T011** [P] Create DescriptionService, FeaturesService, ImagesService in `src/app/services/`
  - Each service manages Firestore collection for respective data
  - All Observable-based, no direct component Firestore access

- [ ] **T012** Setup Firebase Security Rules in `firestore.rules`
  - Rule: Users see only own bookings
  - Rule: Admins read/write all bookings
  - Rule: Non-admins can't access admin collections
  
- [ ] **T013** [P] Create AuthGuard in `src/app/` to protect admin routes
  - Verify `isAdmin()` before allowing access to `/admin`

- [ ] **T014** [P] Create RxJS operators for common patterns
  - Retry logic, error handling, subscription cleanup helpers

**Checkpoint**: All services working with Firestore, listeners properly managed ✅

---

## Phase 3: Public Booking Feature (P1 - MVP)

**Goal**: Customers can book the property through the website

**Independent Test**: User can fill booking form → submit → see confirmation

### Tests for Booking Feature (if requested)

- [ ] **T015** [P] Contract test: BookingService methods return correct types
- [ ] **T016** [P] Integration test: Full booking flow (form → submit → Firestore → confirmation)
- [ ] **T017** [P] Unit test: Price calculation edge cases (boundary dates, special rates)

### Implementation for Booking Feature

- [ ] **T018** [P] Create BookingComponent in `src/app/components/booking/`
  - Form fields: name, email, check-in, check-out, message
  - Form validation: dates, email format
  - Responsive design: mobile stacked, desktop 2-column

- [ ] **T019** [P] Create form template `booking.html` with Reactive Forms
  - ngModel bindings to BookingComponent properties
  - Error messages under each field
  - Submit button (disabled if form invalid)

- [ ] **T020** [P] Create booking styles `booking.scss`
  - Form group styling
  - Mobile responsive: full-width inputs on mobile < 768px
  - Button full-width on mobile, side-by-side on desktop

- [ ] **T021** Implement BookingComponent.submitBooking() method
  - Call BookingService.createBooking() with validated data
  - Handle errors (display error message)
  - Show success confirmation
  - Reset form on success

- [ ] **T022** [P] Add real-time price preview to BookingComponent
  - Subscribe to PricingService.priceRules$
  - Call PricingService.calculatePrice() on date changes
  - Display calculated price with currency

- [ ] **T023** Add validation to prevent double-booking
  - Check AvailabilityService before allowing submission
  - Show error if dates unavailable
  - Update availability after successful booking (in BookingService)

- [ ] **T024** [P] Create email verification (optional customer notification)
  - Firestore trigger to send confirmation email

- [ ] **T025** Add accessibility: proper form labels, keyboard navigation, error announcements
  - Link all labels with `for` and `id` attributes
  - Test keyboard-only navigation (Tab, Enter, Escape)

**Checkpoint**: Customers can book through working form, data persists in Firestore ✅

---

## Phase 4: Admin Dashboard - Bookings (P1 - Core Admin)

**Goal**: Admin can view, manage, and track all bookings

**Independent Test**: Admin logs in → sees all bookings → can mark paid/unpaid

### Tests for Admin Bookings (if requested)

- [ ] **T026** [P] Contract test: Admin API endpoints return booking data
- [ ] **T027** [P] Integration test: Admin sees real-time booking updates
- [ ] **T028** [P] Unit test: Booking stats calculations (total, revenue, pending)

### Implementation for Admin Bookings

- [ ] **T029** [P] Create AdminBookingsComponent in `src/app/components/admin/admin-bookings/`
  - Displays: Booking list, stats (total bookings, total revenue, pending)
  - Real-time updates via BookingService.onBookingsChanged$

- [ ] **T030** [P] Create booking list template with responsive cards
  - Desktop: Table view with columns (name, dates, price, status)
  - Mobile: Card view stacked, all fields visible
  - Breakpoint: < 768px = card, >= 768px = table

- [ ] **T031** [P] Create booking card/row styles `admin-bookings.scss`
  - Status badge styling (paid = green, unpaid = yellow)
  - Hover effects on desktop
  - Touch-friendly button sizes on mobile

- [ ] **T032** Implement mark-paid/unpaid functionality
  - Button on each booking: "Mark Paid" / "Mark Unpaid"
  - Calls BookingService.updatePaymentStatus()
  - Reflects in UI immediately (real-time binding)

- [ ] **T033** [P] Add booking form to admin (create manual bookings)
  - Modal form (not inline) with close button
  - Fields: customer name, email, dates, message
  - Submit creates booking in Firestore

- [ ] **T034** [P] Create modal styling (overlay, header, footer)
  - Desktop: Centered 600px-wide modal
  - Mobile: Bottom sheet style (full-width, slides up from bottom)
  - Backdrop click closes modal

- [ ] **T035** Implement delete booking functionality
  - Confirm dialog before deletion
  - Calls BookingService.deleteBooking()
  - Update availability after deletion

- [ ] **T036** [P] Add filtering/sorting to booking list
  - Sort by date, name, status
  - Filter by paid/unpaid
  - Search by guest name/email

- [ ] **T037** Add accessibility to booking management
  - All buttons have labels
  - Modal keyboard-navigable (Tab, Enter, Escape to close)
  - Status updates announced via ARIA live region

**Checkpoint**: Admin can fully manage bookings with real-time updates ✅

---

## Phase 5: Admin Dashboard - Availability Calendar (P1)

**Goal**: Admin can view and manage property availability

**Independent Test**: Admin logs in → sees calendar → can block/unblock dates

### Implementation for Admin Calendar

- [ ] **T038** [P] Create CalendarComponent in `src/app/components/admin/admin-pricing/` or separate
  - Shows monthly calendar with availability status
  - Green = available, Red = booked, Gray = blocked

- [ ] **T039** [P] Create calendar grid template and styling
  - Monthly view with week rows
  - Mobile: Single-column day view, horizontal scroll
  - Desktop: Full month grid

- [ ] **T040** Implement click-to-block-dates functionality
  - Admin clicks date → toggles availability
  - Calls AvailabilityService.updateAvailability()
  - Real-time updates across all views

- [ ] **T041** [P] Add price override per date (seasonal pricing)
  - Admin can set custom price for specific dates
  - Booking form uses custom price if available
  - Falls back to default price rules

**Checkpoint**: Admin can manage property availability and pricing ✅

---

## Phase 6: Admin Dashboard - Settings (P2)

**Goal**: Admin can manage property info, images, features, pricing tiers

**Independent Test**: Admin changes property description → appears on public site

### Implementation for Admin Settings

- [ ] **T042** [P] Create AdminImagesComponent in `src/app/components/admin/admin-images/`
  - Upload images to Firebase Storage
  - Display gallery of current images
  - Delete images (admin only)
  - Drag-to-reorder image sequence

- [ ] **T043** [P] Create AdminDescriptionComponent
  - Rich text editor for property description
  - Save to Firestore DescriptionService
  - Real-time preview on public site

- [ ] **T044** [P] Create AdminFeaturesComponent
  - Checkbox list of features (WiFi, Kitchen, AC, etc.)
  - Add custom features
  - Save to Firestore FeaturesService

- [ ] **T045** [P] Create AdminPricingComponent
  - Set base price
  - Set seasonal rates (dates + price)
  - Preview pricing on booking form
  - Save to Firestore PricingService

- [ ] **T046** [P] Create AdminUsersComponent
  - List of customers who have booked
  - View customer details
  - Search/filter by name/email

**Checkpoint**: Admin can manage all property information ✅

---

## Phase 7: Public Site Components (P2)

**Goal**: Display property info, images, and features to customers

**Independent Test**: Visitor sees property gallery → reads description → views features

### Implementation for Public Site

- [ ] **T047** [P] Create HomeComponent with hero image + CTA
  - Featured image from ImagesService
  - "Book Now" button links to booking form
  - Responsive: Full-height hero on desktop, smaller on mobile

- [ ] **T048** [P] Create DescriptionComponent
  - Display property description from DescriptionService
  - Real-time updates (admin edits → public sees immediately)
  - Styled typography for readability

- [ ] **T049** [P] Create FeaturesComponent
  - Grid of feature icons + names
  - Fetch from FeaturesService
  - Responsive: 3-column desktop, 1-column mobile

- [ ] **T050** [P] Create GalleryComponent (photos/images)
  - Photo grid from ImagesService
  - Lightbox/modal view for full-size images
  - Lazy loading for performance
  - Mobile: 1-column, desktop: 3-column grid

- [ ] **T051** [P] Create CalendarComponent (public view)
  - Display availability (booked = disabled, available = bookable)
  - Integration with booking form
  - Mobile: Vertical scroll, desktop: monthly grid

- [ ] **T052** [P] Create navbar with navigation
  - Links: Home, Gallery, Description, Features, Pricing, Book Now
  - Mobile: Hamburger menu
  - Desktop: Horizontal links
  - Admin link (if logged in as admin)

- [ ] **T053** [P] Create footer with contact info, links, social
  - Property address, phone, email
  - Social media links
  - Copyright

**Checkpoint**: Public site displays all property information and booking form ✅

---

## Phase 8: Polish & Cross-Cutting Concerns (P3)

**Goal**: Refine UX, optimize performance, ensure quality

### Testing & Quality

- [ ] **T054** [P] Write unit tests for all services (auth, booking, pricing, availability)
  - Test happy paths and error cases
  - Mock Firebase for services
  - Achieve > 80% code coverage

- [ ] **T055** [P] Write integration tests for critical flows
  - Booking flow: form → validation → submit → confirmation
  - Admin login → view bookings → update status
  - Real-time updates sync across clients

- [ ] **T056** [P] Write E2E tests for user journeys
  - Customer booking: browse → fill form → book → confirm
  - Admin management: login → view bookings → manage → logout

- [ ] **T057** Run accessibility audit
  - WCAG 2.1 AA compliance check
  - Color contrast check (use tools like WebAIM)
  - Keyboard navigation test (Tab through entire site)
  - Screen reader testing (NVDA, JAWS)

### Performance

- [ ] **T058** Optimize Firebase queries
  - Add indexes for common filters (date range, status)
  - Limit data fetched (pagination for large datasets)
  - Batch operations where appropriate

- [ ] **T059** [P] Optimize bundle size
  - Tree-shake unused imports
  - Lazy-load admin routes
  - Minify CSS/JS for production

- [ ] **T060** [P] Implement image optimization
  - Responsive images (srcset for different sizes)
  - WebP format with fallbacks
  - Lazy load images below fold

- [ ] **T061** Optimize real-time listeners
  - Unsubscribe when component destroyed
  - Debounce rapid updates
  - Cache stable data locally

### Styling & Branding

- [ ] **T062** [P] Finalize color palette and CSS variables
  - Primary: Sunny Yellow, Secondary: Soft Sand, Accent: Terra Cotta
  - Define in `src/styles.scss` global variables
  - Use consistently across components

- [ ] **T063** [P] Create component style guide (Storybook optional)
  - Button variants (primary, secondary, danger)
  - Form field styling
  - Card/section layouts

- [ ] **T064** [P] Implement dark mode (optional)
  - Toggle in navbar
  - Save preference to localStorage
  - Adjust color variables per theme

### Documentation

- [ ] **T065** [P] Document API contracts (service methods, data types)
  - JSDoc comments on all public methods
  - TypeScript type definitions
  - Example usage in code comments

- [ ] **T066** [P] Create deployment guide
  - Firebase project setup
  - Environment configuration
  - Build & deploy steps (Firebase Hosting)

- [ ] **T067** [P] Create developer onboarding guide
  - Project structure overview
  - Constitution principles summary
  - Common development patterns

- [ ] **T068** [P] Create user guide (admin dashboard)
  - How to upload images
  - How to manage bookings
  - How to set pricing
  - How to update property info

### Monitoring & Maintenance

- [ ] **T069** Setup error logging (e.g., Sentry)
  - Log all uncaught errors
  - Monitor Firebase auth failures
  - Alert on critical issues

- [ ] **T070** [P] Setup analytics (e.g., Google Analytics)
  - Track page views, booking flow steps
  - Identify drop-off points
  - Monitor user behavior

- [ ] **T071** [P] Create maintenance checklist
  - Weekly: Check booking confirmations, admin dashboard
  - Monthly: Review analytics, optimize slow queries
  - Quarterly: Update dependencies, security patches

**Checkpoint**: Production-ready site with quality assurance ✅

---

## Task Dependencies & Parallel Work

### Can Run in Parallel
- **Phase 2 Tasks (T007-T014)**: All services are independent, develop simultaneously
- **Phase 3 Tasks (T018-T025)**: Booking component tasks don't block each other
- **Phase 4 Tasks (T029-T037)**: Admin bookings features (list, modal, delete) parallel
- **Phase 5-6 Tasks**: Different admin sections (calendar, images, pricing) parallel
- **Phase 7 Tasks (T047-T053)**: Public components parallel (home, gallery, etc.)
- **Phase 8 Tasks (T054-T071)**: Testing, performance, docs can happen in parallel

### Must Complete Sequentially
- **Phase 1 → Phase 2**: Setup must finish before services
- **Phase 2 → Phase 3+**: Services must exist before components use them
- **T021 depends on T008**: Booking submission needs BookingService
- **T032 depends on T008**: Payment status update needs BookingService

### Suggested Sprint Organization

**Sprint 1**: Phase 1 + Phase 2 (Setup + Services)  
**Sprint 2**: Phase 3 + Phase 4 (Booking + Admin Core)  
**Sprint 3**: Phase 5 + Phase 6 (Calendar + Settings)  
**Sprint 4**: Phase 7 (Public Site)  
**Sprint 5**: Phase 8 (Polish + Testing)  

---

## Success Criteria

✅ **Phase 1 Complete**: Project builds without errors, TypeScript strict mode enabled  
✅ **Phase 2 Complete**: All services tested, Firestore rules deployed, no console errors  
✅ **Phase 3 Complete**: Customers can book; bookings persist in Firestore  
✅ **Phase 4 Complete**: Admin can view/manage all bookings with real-time updates  
✅ **Phase 5 Complete**: Admin can view/manage property availability  
✅ **Phase 6 Complete**: Admin can manage images, description, features, pricing  
✅ **Phase 7 Complete**: Public site displays property info; customers can discover and book  
✅ **Phase 8 Complete**: All tests pass, accessibility WCAG 2.1 AA compliant, performance optimized  

---

**Version**: 1.0.0 | **Created**: 2025-12-14 | **Next Review**: 2026-01-14
