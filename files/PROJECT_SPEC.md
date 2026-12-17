# Borusu Aatmiya Samsta (BAS) – Website Project Spec

**Org:** Borusu Aatmiya Samsta (బొర్సు ఆత్మీయ సంస్థ) | Reg. No. 159/2012
**Tagline:** సమిష్టిగా ముందుకు ("Forward Together")
**Region:** Godavari districts, Andhra Pradesh
**Website language:** Telugu (all UI text) | **This document:** English

## 1. Goal
A community website for the Borusu community: family records, family tree, membership, insurance, donations, marriage bio-datas, committees, history, gallery and finance reports. Public visitors see the home page only; every other option requires login. An Admin panel manages members and all content.

## 2. Assets (in /assets)
| File | Use |
|---|---|
| logos/logo_round_samishtiga_munduku.png | Main logo (header, favicon, login page) |
| logos/banner_registration_159_2012.png | Home banner / footer registration note |
| logos/logo_BAS_convention.png | Convention hall/events page |
| deity/ganesh_intro.png | Intro animation (low-res, grid pattern; replace with HD image later) |
| people/person_01_left_top.png | Top-left of header (brother 1) |
| people/person_02_right_top.png | Top-right of header (brother 2) |
| people/person_03_extra.png | Not yet assigned (confirm role: e.g. President/Board) |
| reference/*.png | Telugu text samples for tone/style of History, Values, Family pages |
| placeholders/ | Future photos (board, committees, gallery) |

Names under photos: leave blank/space; owner fills later (editable via admin).

## 3. Design
- **Government-portal look, colorful:** top tricolor-style strip (saffron/white/green), navy header, saffron accents (logo orange `#F15A22`, blue `#1F4E9C`), white cards, marquee notice bar, big icon tiles on home.
- Header: Ganesh image at center top or above logo; brother 1 photo far left, brother 2 photo far right, org name + logo in middle. Space for name caption under each photo.
- Font: Noto Sans Telugu / Ramabhadra. Responsive (mobile first, most users on phones).
- Footer: Reg. No. 159/2012, contact, "సమిష్టిగా ముందుకు".

## 4. Intro Animation (on first open)
Full-screen saffron-gold gradient → Ganesh image fades/zooms in with glowing aura (CSS radial glow) → floating flower petals + diya sparkle → bell/"శ్రీ గణేశాయ నమః" text types in → ~5s then fades to Home. "Skip" button; plays once per session. No audio autoplay.

## 5. Roles & Access
- **Visitor:** sees Intro + Home (logo, banner, about teaser, tiles). Clicking any tile/menu → redirected to Login.
- **Member:** logged in; can view all modules, own profile, own payments, submit family details, bio-data.
- **Admin:** everything + Admin Panel.
- Join flow: Register → status "Pending" → Admin approves → can log in. Login by phone number + password (OTP optional later).

## 6. Modules (menu in Telugu)
| # | Telugu | English | Notes |
|---|---|---|---|
| 1 | కుటుంబ సభ్యుల లిస్ట్ | Family Members List | Search/filter by village, surname |
| 2 | వంశ వృక్షం | Family Tree | Interactive tree (parent-child-spouse links) |
| 3 | సభ్యత్వం | Membership | Apply, fee, status, ID card |
| 4 | ఇన్సూరెన్స్ | Insurance | Policy enrolment, status |
| 5 | డోనేషన్స్ | Donations | Donate (dummy payment) |
| 6 | శుభకట్నాలు | Shubha Katnalu (gifts) | Entries with photo |
| 7 | పెళ్లి సంబంధాలు | Marriage Alliances | Bio-data + photo cards, filters (age, village, education) |
| 8 | ప్రజెంట్ బోర్డ్ ఆఫ్ డైరెక్టర్స్ | Present Board | Photo, name, post |
| 9 | మాజీ బోర్డ్ ఆఫ్ డైరెక్టర్స్ | Former Board | Photo, phone, village |
| 10 | గౌరవ కమిటీ సభ్యులు | Honorary Committee | Photo, name |
| 11 | గ్రామ కమిటీలు | Village Committees | Photo, phone, village |
| 12 | కోర్ కమిటీ మెంబర్స్ | Core Committee | Photo, phone, village |
| 13 | చరిత్ర | History | ~100 pages, chapter-wise reader |
| 14 | ఆశయాలు | Aims & Objectives | ~100 pages, chapter-wise reader |
| 15 | సంఘము రూల్స్ (బైలా) | Rules / Bylaws | Text + PDF download |
| 16 | ఫోటో గ్యాలరీ | Photo Gallery | ~800 photos, albums, lazy-load, lightbox |
| 17 | సభ్యత్వ లిస్ట్ | Membership List | Table, export |
| 18 | ఇన్సూరెన్స్ లిస్ట్ | Insurance List | Table, export |
| 19 | డోనర్స్ లిస్ట్ | Donors List | Table, export |
| 20 | శుభకట్నాల లిస్ట్ | Shubha Katnalu List | Table, export |
| 21 | జమలు / ఖర్చులు / బ్యాలెన్స్ షీట్ | Income / Expenses / Balance Sheet | Totals by period |

Content tone for History/Aims/Values: use the Telugu samples in /reference (Borusu as Kshatriya heritage, courage, unity, family values, surname/lineage importance). Admin edits text afterwards.

## 7. Admin Panel
- Dashboard: counts (members, pending, donations total, insurance, balance).
- Approve/reject/block members; reset password; assign role.
- CRUD for every module above (with photo upload, village, phone).
- Family manager: add member, link parents/spouse (feeds family tree).
- Finance: add income/expense entries, auto balance sheet, view all payment records.
- Gallery: bulk upload, albums. Content editor for History/Aims/Bylaws.
- Export to Excel/PDF for list pages.

## 8. Payments (Dummy Only)
No real gateway. Fake checkout page (amount, name, UPI/Card/NetBanking options) → "Success" screen with fake transaction ID → saved with status `DEMO`. Used for membership fee, insurance, donations. Banner "Demo Mode" visible. Structure code so a real gateway can replace it later.

## 9. Suggested Tech Stack (simple)
- Frontend: React (Vite) + Tailwind CSS + React Router + Framer Motion (intro animation)
- Backend: Node.js + Express, JWT auth, Multer (uploads)
- Database: SQLite (start) → PostgreSQL/MongoDB later
- Family tree: react-d3-tree or similar
- Hosting later: any VPS / Vercel + Render

## 10. Database (core tables)
users(id, name, phone, password_hash, role, status, village, photo)
persons(id, name, gender, dob, father_id, mother_id, spouse_id, village, phone, photo)
memberships(id, user_id, plan, amount, status, date)
insurance(id, user_id, policy, amount, status, date)
donations(id, user_id, amount, purpose, txn_id, date)
katnalu(id, giver, receiver, amount, event, photo, date)
biodatas(id, name, gender, age, education, job, village, phone, photo, details)
committees(id, type[present_board|former_board|honorary|village|core], name, post, phone, village, photo, order)
pages(id, key[history|aims|bylaws], chapter, title, body)
gallery(id, album, image, caption)
finance(id, type[income|expense], category, amount, date, note)

## 11. Build Order
1. Project setup, theme, header/footer with logo + brothers' photos
2. Ganesh intro animation
3. Auth (register/login/approval) + route protection
4. Admin panel + committee/board modules
5. Family list, family tree, membership, insurance, donations (dummy pay)
6. Bio-data, katnalu, lists, finance sheet
7. History/Aims/Bylaws readers, gallery
8. Testing, mobile polish, deploy

## 12. Open Items for Owner
- Confirm who person_03 is and where to place it.
- Provide higher-resolution Ganesh image (current one has a grid overlay).
- Names/captions for header photos, contact phone/address, bylaws and history text.
- Membership/insurance plan amounts.
