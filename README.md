# Citizen services in Bangladesh

A Bangla-first design study for the [Department of Social Services](https://dss.gov.bd/). This independent prototype explores how people can find benefits, check the main conditions and reach a local office. Applications and status checks open on the [official portal](https://dss.bhata.gov.bd/home).

## Run locally

Use Python 3.10 or later. On the first run, fetch the official portraits and event pictures from the source URLs listed in the project.

```sh
python scripts/fetch_photos.py
python scripts/build_preview.py
```

Open `output/DSS-Interactive.html` in Chrome or Edge. The preview includes its own font, map and pictures. The build makes no application submissions. The browser stores display preferences locally when available. The guided search and eligibility check run on the device.

## Try the main tasks

- Select **আমার জন্য কোন সেবা?** or **Find my services**. Choose whom you are helping, select one or more needs, and review the suggested routes.
- Search for **বয়স্ক ভাতার আবেদন** or **old age application**. Open the allowance page and try **Not sure** during the five-question check. The selection committee makes the final decision.
- Look for **Bhanga** to see the Faridpur district marker. The public build uses place names and official directory links. It does not redistribute the department’s bulk list of telephone numbers and email addresses.
- Use the language, theme and reading controls to try different accessibility settings. The gallery supports the keyboard, touch input, manual pause and reduced motion.

## Verification and exports

Install [Playwright for Python](https://playwright.dev/python/) and Chrome for the browser checks. The export and importer checks also use PyMuPDF. The walkthrough uses imageio-ffmpeg.

```sh
python -m pip install playwright pymupdf imageio-ffmpeg
python scripts/test_preview.py
python scripts/test_citizen.py
python scripts/test_preferences.py
python scripts/test_journey.py
python scripts/test_map.py
python scripts/test_map.py --english
python scripts/test_highlights.py
```

To recreate the four desktop and mobile screens locally, run `python scripts/river_pdf.py`, then `python scripts/export_design.py` and `python scripts/test_importer.py`. The latter simulates the Figma API. Review the actual frames in Figma before sharing. The exports illustrate a Bhanga office search and one completed preparation item. The interactive checklist starts empty. Local outputs and working notes are excluded from version control.

## Sources and attribution

- The [DSS website](https://dss.gov.bd/) supplied the government seal, footer skyline and the [leadership portrait references](design/assets/members.json). [Ministry of Social Welfare photographs and captions](design/assets/highlights/events.json) belong to their respective publishers. Check permissions before reuse.
- The home portrait and harvest landscape are AI-assisted concept artwork. The portrait illustrates a service journey and does not identify a beneficiary.
- [DSS service information](https://dss.gov.bd/pages/static-pages/old-age-allowance-46bea6-6922dcb2933eb65569e11974) and office information are snapshots from December 2026. Verify current information with the department. Local place spellings are approximate.
- [Map attribution](design/assets/MAP-LICENSE.txt) covers district boundaries from the Bangladesh Bureau of Statistics and OCHA ROAP via geoBoundaries. See also the licences for [Noto Sans Bengali](design/assets/FONT-LICENSE.txt), [Lucide](design/assets/lucide-LICENSE.txt) and [Material icons](design/assets/material-LICENSE.txt).
