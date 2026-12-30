# Baarle — the border that runs through houses (research, 30 Dec 2026)

Every number/date in script.json, with the sources that confirm it (≥ 2 each).

| Fact in the script | Sources |
|---|---|
| A house's country (address / taxes) follows its front door | Wikipedia "Baarle" (voordeurregel: address is in the country containing the front door); Expatica (each house pays taxes where its front door is); Univ. at Buffalo / B. Smith page (same); AOL/Travel+Leisure (locals: a house belongs to the country of its front door) |
| Owners moved their front doors (tax / to match nationality) | Expatica ("residents have moved front doors a few meters to get a better tax situation… more than one family"); Big Think Strange Maps #52 (residents moved doors for tax advantage); Buffalo page (residents long moved doors for tax advantage); AOL (a woman moved door and window to match her nationality) |
| 22 Belgian enclaves in Dutch territory | Wikipedia "Baarle-Hertog" (table H1–H22); Expatica (22 Belgian enclaves); Brussels Times "Hidden Belgium" (22 tiny Belgian enclaves); AOL (22 pockets). (Wikipedia "Baarle" counts 16 exclaves by grouping touching parcels — we use the common count 22.) |
| 7 Dutch pieces inside the Belgian enclaves | Brussels Times (seven Dutch enclaves inside those Belgian enclaves); Expatica (7 Dutch sub-enclaves + 1 Dutch enclave in Belgium proper); Wikipedia "Baarle" (Belgian exclaves surround seven Dutch areas) |
| "Eight centuries ago" (1198): Duke of Brabant kept the land that paid him rent, the rest went to the Lord of Breda; kept land is Belgian today, the rest Dutch | Wikipedia "Baarle" (1198, Henry I Duke of Brabant / Godfried of Schoten, Lord of Breda; kept land now Belgian, transferred land now Dutch); Buffalo page (conditions created c. 1198, Lord of Breda held land from the Duke of Brabant); AOL ("late 1100s", lord of Breda and Duke of Brabant) |
| 1843: the treaty split the area field by field (parcel by parcel) | Buffalo page (Treaty of Maastricht 1843 assigned nationality parcel by parcel, 5,732 parcels, between border poles 214 and 215); Expatica (5,732 pockets each set separately); Wikipedia "Baarle-Hertog" (Treaty of Maastricht 1843) ; Big Think (Maastricht Treaty of 1843) |
| Border runs through shops, cafés, living rooms | AOL (sidewalks, shops, cafés, garages, living rooms); Wikipedia "Baarle-Hertog" (some houses divided; shop divided by the border) |
| One house with two house numbers (Loveren 2 Belgian, Loveren 19 Dutch), border through its front door | Wikipedia "Baarle"; Wikipedia "Baarle-Hertog"; Brussels Times "Hidden Belgium" |

Dropped (not confirmed by two sources or disputed): "border finally settled in 1995" (Wikipedia says finally defined in 1995;
the Buffalo page calls 1995 a re-measurement) — not used.

## Map data
- Enclaves and local Belgium/Netherlands land: simonepri/geo-maps `countries-land-10m` v0.6.0 (derived from
  OpenStreetMap, © OpenStreetMap contributors, ODbL), clipped to 4.75–5.05 E, 51.33–51.50 N → `baarle.json`
  (22 Belgian enclave polygons + Belgian mainland + the Dutch enclave in Belgium).
- Dutch counter-enclaves inside H1: OSM via Overpass at render time if reachable (geo_extra.py), else holes of
  Baarle-Hertog from bmesuere/belgium-topojson (municipalities).

## Sources
- https://en.wikipedia.org/wiki/Baarle
- https://en.wikipedia.org/wiki/Baarle-Hertog
- https://www.expatica.com/be/out-and-about/excursions/a-belgian-village-cut-in-half-443078
- https://www.brusselstimes.com/1987760/hidden-belgium-the-house-with-a-border-running-through-the-front-door
- https://ontology.buffalo.edu/smith/baarle.htm
- https://bigthink.com/strange-maps/52-the-enclaves-and-counter-enclaves-of-baarle-bnl
- https://www.aol.com/articles/town-where-international-border-runs-193847848.html
