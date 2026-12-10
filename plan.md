# sched-prod incident board — plan

The on-call board for sched-prod. One page, one list: tonight's incidents, newest first, so on-call sees
what just broke and takes it. The list holds still while on-call works in it.

## Flows

| flow | who | what happens |
|------|-----|--------------|
| `open-board` | on-call | opens the board; sees tonight's incidents |
| `ack-incident` | on-call | picks an incident on the board and acks it — "I've got this one" |
| `watch-board` | on-call | keeps the board open; an "N new" bar counts what came in, and a click brings it into the list, without a reload |

## Requirements

- **R1** The list holds still while it is on screen. New incidents wait behind an "N new" bar; a click on the bar
  brings them in at the top, newest first. The bar never moves a row. (Product's decision, 2026-12-10: before,
  new rows pushed the list down under the pointer and Ack could hit the wrong incident.)
- **R2** Each incident row has an **Ack** button. Ack sends the ack (`api.ack(id)`) and marks the row acked. Ack stays on the row.
- **R3** Show a loader until incidents load.
- **R4** The board fetches incidents every 2 seconds while open. A fetch updates the bar, never the list.
- **R5** Times show in the viewer's local time; day before month for EU locales (dd/mm).
- **R6** The page names its build: `<meta name="build" content="<git sha>">` in the head and the same sha in the footer.

## Hooks (pinned — tests and the replay rely on them)

| `data-testid` | element |
|---------------|---------|
| `board` | the board's main area |
| `loader` | the loader (gone once incidents load) |
| `empty` | what shows when there are no incidents |
| `new-bar` | the "N new" bar (hidden when nothing is waiting) |
| `incident-list` | the list |
| `incident-row` | one incident row, with `data-id="<incident id>"` |
| `ack` | the Ack button in a row |
| `acked` | the acked mark in a row |
| `build-sha` | the sha in the footer |

## Done

Every issue in `issues/` delivered, deployed to a public https address, and shown working.
