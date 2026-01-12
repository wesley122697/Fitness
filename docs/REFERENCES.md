# References and Attributions

This document tracks external inspirations, code reuse, and license compliance for the Fitness Workout Tracker project.

## License Policy

This project only reuses code from permissively licensed sources:
- **Permitted Licenses**: MIT, Apache-2.0, BSD (2 or 3 clause), ISC, Public Domain
- **Prohibited Licenses**: AGPL, GPL, LGPL, CC-BY, or unknown licenses

For prohibited licenses, we only take high-level ideas and document the source here.

---

## External Code Reused

### IndexedDB Patterns
**Source**: Standard Web API patterns from MDN Web Docs
**License**: CC0 (Public Domain)
**URL**: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API
**Usage**: IndexedDB transaction patterns in `src/utils/db.ts`
**Notes**: Used standard patterns for opening databases, creating object stores, and handling transactions. No specific code copied, just following web standard patterns.

---

## High-Level Ideas and Inspirations

### Readiness and Fatigue Modeling
**Inspiration**: General sports science concepts around recovery time and training load
**Source Concept**: Time-based recovery (24h, 48h, 72h windows) is standard in strength training literature
**Implementation**: Our own implementation in `src/utils/readinessModel.ts` using time decay buckets
**Notes**: No specific code copied. Concept is well-established in sports science (Bompa & Haff, "Periodization: Theory and Methodology of Training")

### Progressive Overload Calculation
**Inspiration**: 2.5% weight increase is a common recommendation in strength training
**Source Concept**: Standard progressive overload principles from strength training literature
**Implementation**: Implemented in `src/utils/recommendationEngine.ts`
**Notes**: General training principle, not specific to any particular source

### Epley Formula for 1RM Estimation
**Inspiration**: Epley formula: `1RM = weight × (1 + reps / 30)`
**Source**: Epley, Boyd (1985). "Poundage Chart". Boyd Epley Workout. University of Nebraska Press.
**Implementation**: Used in `src/utils/insightsEngine.ts` for e1RM calculations
**Notes**: Public domain formula from 1985. Widely used in fitness industry.

### Exercise Substitution Patterns
**Inspiration**: Movement pattern categorization (push, pull, legs, core)
**Source Concept**: Standard exercise science categorization
**Implementation**: Our own system in `src/data/exerciseLibrary.ts` and `src/utils/substitutionEngine.ts`
**Notes**: General exercise science principle, not from a specific source

### KPI Metrics and Insights
**Inspiration**: Common fitness tracking metrics (volume, intensity, frequency)
**Source Concept**: Standard periodization and training monitoring concepts
**Implementation**: Custom implementation in `src/utils/insightsEngine.ts`
**Notes**: Based on general sports science principles, not specific to any source

### Basketball and Cardio Impact on Readiness
**Inspiration**: Concept that non-lifting activities affect training readiness
**Source Concept**: General recovery and adaptation principles in sports training
**Implementation**: Custom activity impact mapping in `src/utils/readinessModel.ts`
**Notes**: Our own implementation of how basketball, StairMaster, etc. affect muscle readiness

---

## React and Vite Ecosystem

All project dependencies are properly licensed and listed in `package.json`:

- **React** (MIT License) - UI framework
- **Vite** (MIT License) - Build tool
- **Tailwind CSS** (MIT License) - Styling framework
- **Vitest** (MIT License) - Testing framework
- **TypeScript** (Apache-2.0 License) - Type system

All dependencies use permissive licenses compatible with this project.

---

## Exercise Database

The exercise library (`src/data/exerciseLibrary.ts`) contains:
- **60+ machine and cable exercises** - Compiled from publicly available exercise information
- Exercise names and common categorizations are not copyrightable facts
- Movement patterns and muscle groups are standard anatomical/biomechanical classifications
- No specific proprietary exercise database was copied

---

## Original Work

The following are original implementations created for this project:
- Complete machines-only recommendation engine
- Readiness calculation with time decay buckets and activity integration
- Insights engine with 8 different rule-based insight triggers
- IndexedDB storage layer with export/import functionality
- Exercise substitution system
- All React UI components
- Complete test suites

---

## Updates and Maintenance

This document will be updated whenever:
1. External code is reused from a new source
2. New high-level ideas are adapted from external sources
3. Dependencies are added or changed

Last updated: 2026-01-12
