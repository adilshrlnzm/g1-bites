# g1-bites · Section 3 · Group 01
CampusEats for IIUM: one app, every member's shop.
Live: https://g1-bites.web.app

## Members
| Matric  | Role       | Shop              | Feature             | Branch                | Folder                    |
|---------|------------|-------------------|---------------------|-----------------------|---------------------------|
| 2418733 | Setup lead | fowlboys          | favourites          | feature-favourites    | src/features/favourites   |
| 2411925 | Member     | furtive katfe     | promotions          | feature-promotions    | src/features/promotions   |
| 2419609 | Member     | romantika pizza   | order chat          | feature-order chat    | src/features/OrderChat    |
| 2411425 | Member     | Zafran's Kitchen  | Rating and reviews  | feature-reviews       | src/features/reviews      |
| 2418547 | Member     | boost juice       | group order         | feature-groupOrder    | src/features/groupOrder   |



## Features
| Feature    | Problem it solves (who it helps)         | Screen / route    | Firestore data | Offline strategy       |
|------------|------------------------------------------|-------------------|----------------|------------------------|
| Favourites | convenient for repeat customers          | /favourites       | favourites     | Stale-While-Revalidate |
| Promotions | gives customers discounts for orders     | /promotions       | promotions     | Stale-While-Revalidate |
| Order Chat | allows customer to communicate with vendors about their order     | /OrderChat       | OrderChat     | Network-First |
| Rating and Reviews | Give stars and short reviews after pickup     | /reviews       | reviews     | Stale-While-Revalidate |
| Group Order | Allows students to create and join group orders with friends | /grouporders | grouporders, items | Firestore offline persistence (IndexedDB) |

## Run it
1. git clone https://github.com/adilshrlnzm/g1-bites.git && cd g1-bites
2. npm install
3. Create .env.local with the VITE_FIREBASE_* keys (from the group chat, never on GitHub)
4. npm run dev

## Test accounts (for the demo; passwords is all '123456')
| Role    | Email                   |
|---------|-------------------------|
| Admin   | admin@test.com          |
| Vendor  | vendor-2418733@test.com |
| Student | student@test.com        |

## Tech
React 19 + Vite · React Router · Context API · Firebase Auth, Firestore, Hosting · vite-plugin-pwa (Workbox)

## Releases
- v1.0 (13 Dec): every shop + every feature (screen, data, rule)
- v1.1 (27 Dec): installable, every feature works offline

## AI use
See AI_USAGE.md (each member logs their own entries under their matric).

<!-- Rules: every member's matric must be in the Members table (the status check reads it).
     Matric numbers and test emails only: no names, phone numbers, real emails or passwords. -->
