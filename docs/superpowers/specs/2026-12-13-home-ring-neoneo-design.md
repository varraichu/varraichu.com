# Homepage ring + neoneo restyle

**Why:** a portfolio that lets hiring managers, freelance clients and grad-school reviewers see who Qasim is, his work, and how to reach him in ~10 seconds.

**Approved (user, 2026-12-13, "all picks"):**
1. Photo in full colour; the orange cap is the site's only accent (selection, focus).
2. Ring tilted ~28° rising to the right, slow drift, scroll speeds it up; cards behind him pass behind his body, cards in front pass over it.
3. Ring cards show posters; hover/focus plays the loop and shows a caption (title · discipline · year); click opens the case study.
4. Below the hero: one-line statement (in the hero), project index, short About (from the CV), then the tear-off contact flyer. CV PDF linked from the nav.
5. Projects page keeps its panorama/grid mechanics; only restyled.
6. Nav: "Qasim Anwar" top left; Projects · About · CV · Contact as plain text, top and bottom.

**My calls:** Helvetica at one size and one weight (neoneo); light gray background kept; gray (#808080) hover with 150ms colour fades; no shadows; reduced motion and phones get a static ring. The tear-off flyer keeps its own paper styling.

**Approaches considered:** CSS 3D transforms (`rotateX` on a ring container) vs. a JS-projected 2D ellipse. Chose the JS ellipse: the cutout must sit *between* back and front cards, which needs per-card z-index swapping that a single 3D container can't interleave with a flat image.

## Revision 2 (user, 2026-12-13)

- Hero is only the line "Qasim Anwar is a designer and software engineer in Lahore, working on human–computer interaction and creative computing.", links to Projects and the CV, and the laughing café portrait as a framed print (not a cutout). The print can be grabbed and tossed and springs back; an orange "Say hi!" sticker links to the contact flyer.
- The project index is gone. The ring is the projects section: the full-body courtyard photo, cut out (Vision mask, arm gaps cleaned by hand, edges feathered), with a one-liner and "View all projects →". The mirror selfie is off the site.
- Ring: drag to spin with momentum; a drag never opens a card; orange "Spin"/"Open" cursor bubble; hover stops it and plays the loop.
- Orange is now visible: link hovers, underlined hero links that flood orange on hover, the sticker, the cursor bubble, card hover outlines.
- Fixed: projects-page toggles were unclickable (scoped `pointer-events` rule didn't reach slotted buttons).
