import Link from "next/link";
import { groupPages, countsFor } from "@/lib/catalog";
import { familyOfColor } from "@/lib/families";
import { FamilyGlyph, GLYPH_FOR } from "./figures/FamilyGlyph";
import type { Group } from "@/lib/siteMap";

// The library as a wall of colour: one tile per family, in the family's own colour, with its
// signature drawing. The landing page and the map both use it.
//
// Everything numeric is derived from the track modules (src/lib/catalog.ts), and the track list is
// the WHOLE list, planned entries included, so a tile is honest about what is not built yet instead
// of quietly showing only the finished parts. `quiet` is the softer tile for the pillars and
// foundations, so the algorithm families stay the loudest thing on the page.
export function Shelf({ groups, unit = "tracks", quiet = false }: { groups: Group[]; unit?: "tracks" | "chapters"; quiet?: boolean }) {
  return (
    <div className={`tiles tiles-${groups.length}${quiet ? " quiet" : ""}`}>
      {groups.map((g) => (
        <Tile key={g.name} group={g} unit={unit} />
      ))}
    </div>
  );
}

function Tile({ group, unit }: { group: Group; unit: "tracks" | "chapters" }) {
  const { pages, live, planned } = groupPages(group);
  // In FAMILIES every entry is its own track, so a page count next to each one is informative.
  // In PILLARS and FOUNDATIONS the *group* is the track and the entries are its chapters — they
  // all resolve to the same counts, so printing them would repeat one number down the tile.
  const perTrackCounts = live > 1;
  const glyph = GLYPH_FOR[group.name];
  return (
    <section className="tile" data-fam={familyOfColor(group.color)}>
      <div className="tile-head">
        <h3>{group.name}</h3>
        <span className="tile-count">
          {pages > 0 ? <><b>{pages}</b> pages</> : "not started"}
        </span>
      </div>
      {glyph && (
        <div className="tile-glyph">
          <FamilyGlyph kind={glyph} />
        </div>
      )}
      <p>{group.blurb}</p>
      <ul>
        {group.tracks.map((t) => {
          const k = countsFor(t.href);
          return (
            <li key={t.title}>
              {t.href ? (
                <Link href={t.href}>
                  <span>{t.title}</span>
                  <span className="tile-n">
                    {k && perTrackCounts ? (t.partial && k.done < k.total ? `${k.done}/${k.total}` : k.done) : "→"}
                  </span>
                </Link>
              ) : (
                <span className="tile-soon">
                  <span>{t.title}</span>
                  <span className="tile-n">soon</span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <div className="tile-foot">
        {unit === "chapters" ? `${planned} chapters` : live === planned ? `all ${planned} tracks live` : `${live} of ${planned} tracks live`}
      </div>
    </section>
  );
}
