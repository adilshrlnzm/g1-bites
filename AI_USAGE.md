# AI Usage Log
Each member logs their own entries under their matric. Be honest and specific:
what you asked, what the AI gave you, and what you changed or rejected.

## 2418733
| Date | Tool     | What I asked                                                | What I changed / rejected           |
|------|----------|-------------------------------------------------------------|-------------------------------------|
| 9/12 | Deepseek | double check if i missed anything before commiting base app | i didnt change anything             |
| 22/12| Deepseek | Asked help with Git/GitHub setup,and building the Favourites feature and confirmation popup before removing | doubled check and proof read before and demo tested to get the ui that i wanted.          |
| 27/12| Deepseek | Move orders from `localStorage` to Firestore, fix Header spacing/nav link nesting, and set up PWA/offline with `vite-plugin-pwa` | i didnt change anything|

## 2411925
| Date | Tool | What I asked | What I changed / rejected |
|------|------|--------------|---------------------------|
| 24/12 | Gemini | Draft promo code validation, discount math, checkout wiring, and `firestore.rules`. Also debug why placed orders reverted to the original subtotal | Applied promo state and `handlePlaceOrder` updates in `CartPage.jsx` |
| 02/01 | Gemini | Resolve merge conflicts, add `StaleWhileRevalidate` caching route for Promotions in `vite.config.js`, and verify offline loading in DevTools | Fixed conflicts, added `promotions-cache` route, and tested `/promos` offline |

## 2419609
| Date | Tool | What I asked | What I changed / rejected |
| 24/12| ChatGPT | Guidance on planning the Order Chat feature including file structure, CSS styling & Firestore security rule| I split the Firestore code in a hook file which is separate from the pages to make it easier to debug later on       |


## 2411425
| Date | Tool | What I asked | What I changed / rejected |
|------|------|--------------|---------------------------|
| 22/12 | Antigravity | Plan and build the ratings and reviews feature (git branch setup, Firestore rules, useReviews SWR hook, /reviews page, VendorPage and OrdersPage links) | Changed read rule from if true to request.auth != null to pass course Real rules check, and scoped reviews helper functions inside match /reviews/{reviewId} so 2418733's existing rules stay untouched |
| 1/1 | Antigravity | Audit remaining project briefing tasks and add offline mode handling for Ratings & Reviews | Kept Workbox config out of this commit to avoid conflicting with 2418733's pending PWA PR, and added online/offline UI banners and write guards in src/features/reviews/ |

## 2418547
| Date | Tool | What I asked | What I changed / rejected |
|------|------|--------------|---------------------------|
| 15/12 | Chatgpt | how to delete a branch & how to hard reset | nothing |
| 23/12 | Claude | help me do this feature: Group orders One order for a mahallah floor or club; members add items data in firestore: grouporders + items rule: Only members of that order | nothing |
| 2/1 | ChatGPT | Guided me through implementing PWA offline support for Group Orders, including Firestore persistent cache, real-time snapshot metadata, pending-write indicators, offline restrictions, and testing offline synchronisation | Updated `firebase.js`, `useGroupOrders.js`, `GroupOrderPage.jsx`, and `GroupOrdersPage.jsx`; tested offline loading, adding items offline, and synchronisation after reconnecting |