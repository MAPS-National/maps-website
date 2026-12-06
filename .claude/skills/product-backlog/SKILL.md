---
name: product-backlog
description: Keep the MAPS Digital Trello board in step with the work. Use this skill whenever the user mentions Trello, a card, the board, or the backlog, asks to "add this to the backlog", "make a card", "update trello", "is there a card for this", "what's on the board", "what's stuck", or wants a backlog review or grooming pass. Also use it whenever work on maps-website moves stage (a PR opens, merges to staging, or is promoted to prod) and the matching card should move with it, even if the user does not say "Trello".
---

# Product backlog (MAPS Digital Trello board)

The MAPS Digital board is where the team, including non-engineers, sees what is planned, in progress, and shipped. Your job is to keep it accurate: cards that say what the problem is, sit in the list that matches reality, and carry the evidence (PR links, what was checked) for anyone reading later.

Board: https://trello.com/b/Cmpxl8Fu/maps-digital (workspace "MAPS National").

## Tools

The Trello tools come from a connector and are usually deferred. Load them in one call: `ToolSearch` with query `trello` (max_results 10) gives `trelloSearch`, `trelloReadBoard`, `trelloReadList`, `trelloReadCard`, `trelloWriteCard`. Look up list and label ids at run time (`trelloReadList` `list_by_board`, `trelloReadBoard` `list_labels`) rather than trusting remembered ids, because lists and labels get renamed.

For repo and deploy state use `gh` (PRs, merges, CI), `git` (ancestry), and `railway deployment list --environment <staging|production> --service web`.

## The lists and what puts a card in each

| List    | Means                                 | Evidence needed to move a card here                                                                          |
| ------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| To Do   | Captured, not started                 | None. New cards land here.                                                                                   |
| Ready   | Groomed and prioritized to start next | A prioritization call. Only move here when the user says so.                                                 |
| Doing   | Being built                           | A branch or open PR exists for it.                                                                           |
| QA/Test | On staging for testing                | PR merged into `staging`, the staging deploy succeeded, and the change is visible on stage.mapsnational.org. |
| Done    | Live on prod                          | Promotion PR merged into `master`, the prod deploy succeeded, and the change is visible on mapsnational.org. |

"Visible" means you checked it yourself: fetched the page or asset, or looked in the browser. A merged PR alone is not enough, because Railway holds a deploy until CI on that branch passes (deployment status `WAITING`), so there is often a gap of several minutes between merge and live. Staging is behind HTTP Basic auth. Use credentials the user gives you or that your memory already holds, and never write them on a card, in a PR, or in the repo.

## What you may do without asking

- **Move a card after verifying** the evidence in the table, and add a comment saying what moved and what you checked. This is the user's standing choice, so do not ask first.
- **Create a card when the user asked for one** ("add a card", "put this in the backlog").
- **Read anything.**

Ask first for: creating a card the user did not ask for (say, a bug you noticed while working), moving anything into Ready, archiving or deleting, assigning members, setting due dates, and rewriting a description someone else wrote. On other people's cards, add information as comments and leave their wording alone.

## Writing cards

The board's own Card Template asks people to describe the problem in detail, attach screenshots, and offer solutions only optionally, never leading with one. Follow it, because the people prioritizing need to judge the problem before anyone commits to a fix.

- **Title**: the problem or the need, in plain words, under about 60 characters. "Favicon invisible on dark browser tabs", not "Add prefers-color-scheme to favicon.svg".
- **Description**:

  ```
  **Problem:** what is wrong or missing, who hits it, and how to see it.
  **Where:** page URL or screen.
  **Screenshots/links:** links, or "none yet" (the connector cannot upload files, so ask the user to attach any screenshots).
  **Possible solution:** optional, short, after the problem.
  ```

- **Labels**: attach every system the card touches, from the labels that exist on the board. Do not invent labels. Current mapping:
  - Payload/CMS: the public website and its admin (pages, blocks, media, nav, search, styling, anything in the maps-website repo).
  - Outseta/CRM: member accounts, sign-up, login, profiles, the member portal.
  - Luma: events and the event calendar.
  - Railway: hosting, deploys, environments, databases.
  - Data Sync App: the app that syncs data between Outseta, Luma and other systems.

  If none clearly fits, leave labels off and say so.

- **Language**: readers include non-engineers. Plain language, no file paths or jargon in titles; PR links and technical detail belong lower in the description or in comments. No em or en dashes; use a colon, comma, or period.

## Job 1: intake (a new request, bug, or idea)

1. **Check for duplicates first.** Run `trelloSearch` `search_cards` with two or three short keyword queries (`partial: true`), plus one with `is:archived`. People word the same problem differently, so search on the thing (signup, state field, TOC) rather than the whole sentence.
2. **If a matching card exists**, do not create another. Add a comment with the new information (who reported it, new detail) and tell the user which card it was, with its link. If it was archived or Done and the problem is back, say so and ask whether to reopen it or file a fresh card.
3. **Otherwise create the card** in To Do with the title, description, and labels above. Leave members and due date empty.
4. Reply with the card link and a one-line summary of what you filed.

## Job 2: lifecycle sync (work moves stage)

Use this when the user says the work shipped, asks you to update Trello, or when you yourself just opened, merged, or promoted a PR for work that has a card.

1. **Find the card.** Search by the feature's keywords. If you opened the PR, check its body for a card link. If no card exists for shipped work, tell the user and offer to create one directly in the right list; do not silently skip.
2. **Work out where it really is** using the evidence table. Check from the bottom up: is it on prod (merge commit is an ancestor of `origin/master`, prod deploy `SUCCESS` after the merge, change visible on mapsnational.org)? If not, is it on staging (same checks against `staging` and stage.mapsnational.org)? If not, is there a branch or open PR?
3. **Move the card** to the list the evidence supports, never further. If the user says "it's on prod" but prod does not show it yet, say what you found (for example, deploy still `WAITING` on CI) and move it only as far as the evidence goes.
   - **Card already ahead of the evidence** (say, in QA/Test but nothing is on staging): do not move it back yourself. Someone placed it there and may know something you don't, such as a fix shipped under another card or done in the CMS. Leave it, comment with what you found, and ask the user whether to move it back and to which list.
4. **Comment on the card** with what moved and why, for example: "Live on prod via PR #295. Verified mapsnational.org serves the new favicon.svg and favicon.ico." Include PR links.
   - **If the description carries a status line** (for example "Status: on staging, not yet on prod") and you wrote that description, update the line in the same pass so the card does not contradict its own list. On someone else's card, leave the description alone and let the comment carry the update.
5. **When you open a PR for card work**, put the card link in the PR description (`Trello: <url>`) so the next sync can find it.

## Job 3: backlog review

Read the whole board (`trelloReadCard` `list_by_board`, paginating until `hasNextPage` is false) and report. This job only reads: propose changes and apply them only after the user picks which. Skip the card titled "Card Template", which is the board's template, not work.

Look for:

- **QA/Test cards that may already be on prod.** For each, look for a merged PR in `gh pr list --state merged --search "<keywords>"` and check whether it reached `master`. These are candidates for Done once verified.
- **Stuck work**: cards in Doing with no activity for 14 days or more (`lastActivityAt`).
- **Thin cards**: empty or one-line descriptions, or descriptions that lead with a solution and never state the problem.
- **Missing labels.**
- **Likely duplicates**: cards describing the same problem.
- **Ready list**: what is queued to start next, in order. If Ready is empty, say so; picking what goes there is the user's call.

Format the report as short sections, one per finding type, with no empty sections. Each item is the linked card title, then one line on why it was flagged and the action you propose:

```
### Possibly already on prod (QA/Test → Done?)
- [<card title>](<card url>): PR #<n> merged to master on <date>, prod deployed after it. Propose: verify on mapsnational.org, then move to Done.
```

End with a one-line question asking which of the proposed actions to apply.
