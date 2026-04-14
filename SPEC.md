# Soulmate AI — Project Specification

## Project Overview

Soulmate AI is a dating app that replaces the traditional manual profile setup with AI-powered photo analysis. A user uploads two photos which will be one of their face and one of their living space and the other one will give AI generates a natural language profile describing their personality and lifestyle. Which will result the users will be grouped into small teams of 4 to 6 people based on shared lifestyle aesthetics, and the app suggests a real-world scene for them to meet. This removes the pressure of 1-on-1 cold messaging and creates a more natural, low-stakes way to connect.

## Developer
Iris Yang

## Client
Lewis Liu

## Agreed Development Fee
40 GIX Bucks

---

## User Stories

1. As a new user, I want to upload two photos so that the AI can generate my profile without me having to fill out any forms.
2. As a new user, I want to see my AI-generated profile before it goes live so that I can confirm it represents me accurately.
3. As a new user, I want to be matched with a small group of people who share my lifestyle aesthetic so that meeting them feels natural and low-pressure.
4. As a new user, I want to see a suggested real-world scene for my group so that I know where and how we might meet.
5. As a new user, I want to browse other users' AI-generated profiles so that I can get a genuine sense of who they are before meeting.

---

## Must-Have Features

### 1. Photo Upload and AI Profile Generation
- User uploads two photos: one face photo and one photo of their living space or a place they love.
- The app sends both photos to GPT-4o with a structured prompt.
- GPT-4o returns a short natural language profile describing the user's personality and lifestyle, along with 1 to 2 lifestyle aesthetic tags (for example: artistic, minimalist, outdoorsy, cozy).
- The generated profile and tags are displayed to the user for confirmation before being saved.

### 2. Profile Browse View
- A browse page displays other users' AI-generated profiles and their lifestyle tags.
- Each profile card shows the face photo, the generated description, and the lifestyle tags.
- This view can use a mix of real uploaded profiles and preset demo accounts.

### 3. Group Matching and Scene Recommendation
- The system groups users with matching or complementary lifestyle tags into teams of 4 to 6 people.
- Each group is shown a suggested real-world meetup scene based on their shared aesthetic (for example: artistic users are suggested an art gallery, outdoorsy users are suggested a hiking trail).
- For the demo, grouping logic and scene recommendations can use preset rules and simulated users.

---

## Nice-to-Have Features

- A simple chat or reaction feature within the group before the meetup.
- More granular lifestyle tag categories.
- User ability to regenerate their profile if they are not happy with the result.

---

## Data Model

### Table: users
| Field | Type | Description |
|---|---|---|
| id | uuid | Primary key |
| face_photo_url | string | URL to the uploaded face photo |
| space_photo_url | string | URL to the uploaded space photo |
| ai_profile | text | AI-generated natural language profile |
| lifestyle_tags | string[] | Array of lifestyle aesthetic tags |
| created_at | timestamp | Account creation time |

### Table: groups
| Field | Type | Description |
|---|---|---|
| id | uuid | Primary key |
| member_ids | uuid[] | Array of user IDs in this group |
| shared_tags | string[] | Tags used to form this group |
| suggested_scene | string | Name of the suggested meetup scene |
| scene_description | text | Short description of the suggested scene |
| created_at | timestamp | Group creation time |

---

## Tech Stack

- Frontend: Next.js
- Backend and Database: Supabase
- AI: OpenAI GPT-4o (via API)
- Hosting: Vercel (frontend), Supabase (database)

---

## Demo Scope

For Demo Day, the following parts of the app will use real functionality:

- Photo upload
- GPT-4o analysis and profile generation
- Profile display and confirmation

The following parts will be simulated with preset data:

- Other users in the browse view (5 to 6 pre-generated demo accounts)
- Group matching logic
- Scene recommendation

---

## Acceptance Criteria

The client will accept the final deliverable if:

- [ ] A user can upload two photos and receive an AI-generated profile within 30 seconds.
- [ ] The generated profile is displayed clearly with lifestyle tags before being saved.
- [ ] The browse view shows at least 5 user profiles (real or preset).
- [ ] The group matching view shows a group of 4 to 6 users with a scene recommendation.
- [ ] The app is deployed to a publicly accessible URL.
- [ ] The app works correctly on a fresh device or browser.
- [ ] A `.env.example` file is provided in the repository.

---

## GitHub Issues

The project is decomposed into the following issues:

1. **Photo Upload** — Set up two-photo upload flow with Supabase storage. User can upload a face photo and a space photo.
2. **AI Profile Generation** — Integrate GPT-4o to analyze both photos and return a natural language profile and lifestyle tags. Display results to the user for confirmation.
3. **User Profile Page** — Build the profile page that shows the user's photos, AI-generated description, and lifestyle tags.
4. **Browse View** — Build the browse page that displays other users' profile cards. Use a mix of real and preset demo accounts.
5. **Group Matching and Scene Recommendation** — Build the group view that shows matched users and a suggested meetup scene. Grouping logic can use preset rules for the demo.
6. **Frontend Styling** — Apply a clean, modern UI that feels warm and approachable. Avoid generic dating app aesthetics.
7. **Deployment** — Deploy the app to Vercel and Supabase, configure environment variables, set up automated deployments, and provide a `.env.example` file.
