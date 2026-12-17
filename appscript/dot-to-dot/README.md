# Dot-to-Dot Reward Chart (Google Apps Script)

Families use this as a family tool on the website (`dot-to-dot.html`, listed on the landing page).
This folder is only needed to run the same page as a Google Apps Script web app, for example inside
the practice's Google Workspace.

A web app where a parent or clinician builds a printable dot-to-dot reward chart:
the child's prize in the middle, a ring of numbered dots around it, and the
behaviors that earn a dot. Each time the child does the behavior they fill in
the next dot and draw a line to it; when the last dot is filled they earn the prize.

Everything runs in the browser. The child's name, behaviors and any photo are
never sent to the script, saved, or logged: `Code.gs` only serves the page.

## Files

| File | What it is |
|---|---|
| `Code.gs` | `doGet()`: serves `Index.html` |
| `../../dot-to-dot.html` | The whole app: form, live preview, print layout. The same file is the family tool on the website, so there is one copy to keep up to date. |
| `appsscript.json` | Manifest: V8, web app runs as the deployer, open to anyone with the link |

## Set it up (about 5 minutes)

1. Go to script.google.com and choose **New project**. Name it "Dot-to-Dot Reward Chart".
2. Replace the contents of `Code.gs` with this folder's `Code.gs`.
3. Choose **+** > **HTML**, name it `Index` (no `.html`), and paste in the repository's `dot-to-dot.html`.
4. Optional: **Project Settings** > check **Show "appsscript.json"**, then paste in this folder's manifest.
5. **Deploy** > **New deployment** > type **Web app**.
   - **Execute as:** Me.
   - **Who has access:** choose one:
     - **Anyone**, so parents can open it at home without a Google account. Safe here, because the
       script reads and stores nothing.
     - **Anyone within Perspective Behavioral Health**, for clinic use only. Families can't open it.
6. Copy the web app URL and share it. After editing the code, use **Deploy** > **Manage deployments** >
   edit > **New version**, so the same URL picks up the change.

The script asks for no permissions: it uses no Google services.

## Printing

**Print the chart** opens the browser's print window. It's laid out for US Letter, portrait,
with no margins added by the page. Choose **Save as PDF** there to keep a copy.

## Design choices (open to change)

- Dots per chart: 3 to 60. Past 30 the dots and numbers print smaller. The hint suggests a number the child can finish in a day or two at first.
- One to three target behaviors, phrased as what the child *will* do.
- Built-in prizes lead with activities and time with a parent; a photo of the real prize can be used instead.
- Parent tips (optional) on the page: immediate dot with labeled praise; dots are never removed;
  prize delivered as soon as the chart is done; start short and lengthen; keep the chart visible.
- Black-and-white option for saving ink.
