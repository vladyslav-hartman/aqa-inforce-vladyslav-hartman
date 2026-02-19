# aqa-inforce-vladyslav-hartman

Automation QA test task for InForce implemented using Playwright (JavaScript).

PROJECT DESCRIPTION

This repository contains:

- UI automated tests (room booking flow)
- API automated tests (room management flow)
- Test cases documentation file

Target website:
https://automationintesting.online/

REPOSITORY STRUCTURE

aqa-inforce-vladyslav-hartman
├── tests
│   ├── ui.spec.js        (UI tests)
│   └── api.spec.js       (API tests)
│
├── test-cases.txt        (Manual test cases: TC-UI-001, TC-UI-002, TC-UI-003)
├── package.json
├── package-lock.json
├── playwright.config.js
└── README.md

TEST CASES INFORMATION

Manual test cases are located in:

test-cases.txt

Included test cases:

- TC-UI-001 — User is able to book a room with valid data
- TC-UI-002 — User is not able to book a room with invalid data
- TC-UI-003 — Previously booked dates are displayed as "Unavailable"

TECH STACK

- Node.js
- Playwright Test (JavaScript)

SETUP INSTRUCTIONS

1. Clone repository:

git clone <your-repository-link>
cd aqa-inforce-vladyslav-hartman

2. Install dependencies:

npm install

3. Install Playwright browsers:

npx playwright install

HOW TO RUN TESTS

Run all tests:

npx playwright test

Run only UI tests:

npx playwright test tests/ui.spec.js

Run only API tests:

npx playwright test tests/api.spec.js

Generate and open HTML report:

npx playwright test --reporter=html
npx playwright show-report

API TEST DETAILS

API tests cover the following flow:

1. Admin login
2. Create new room
3. Verify room creation
4. Book created room
5. Verify booking in admin report
6. Edit room
7. Verify room update
8. Delete room
9. Verify room deletion

Admin credentials used in tests:

username: admin
password: password

NOTES

- Unique email is generated in UI test to avoid duplicate booking conflicts.
- Tests are written to be simple, readable, and beginner-friendly.
- All automated tests are implemented using Playwright with JavaScript.