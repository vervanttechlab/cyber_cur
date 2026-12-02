# _build — generators for the Day 1–2 trainer materials

Everything here runs from drive D:. Installed dependencies live in `_build/node_modules` (npm) and `_build/pylib` (pip `--target`) and are git-ignored.

| Output | Generator | Source of content |
|---|---|---|
| `Day_01…/Day01_Program_Introduction.pptx` | `day01_intro.js` | `Day01_Program_Introduction_Prompt.txt` |
| `Day_01…/Day01_Presentation.pptx` | `day01_lesson.js` | `Day01_Presentation_Prompt.txt`, Day 1 handout/activities |
| `Day_02…/Day02_Presentation.pptx` | `day02_lesson.js` | `Day02_Presentation_Prompt.txt`, Day 2 handout/activities |
| `Day_02…/demo/*.mp4` + `.srt` | `video/demos.py` (engine: `video/engine.py`) | demo files in `Day_02…/demo/` |
| `Day01_Presenter_Script.docx`, `Day02_Presenter_Script.docx`, `Day01_Icebreaker_Kit.docx` | `docgen.py` | speaker notes exported by the deck builders (`out/*.script.json`) and video timelines (`video/tmp/*.json`) |

## Day 5 onwards (one generator set per day; Day 6 uses day06_data.py, day06_docs.py, video/demos_d6.py, docgen.py live6, e2e/day06.spec.ts)

| Output | Generator |
|---|---|
| `Day_05…/assets/*`, `Day_05…/demo/*` (lab and demo data) | `day05_data.py` |
| `Day05_Student_Handout.docx`, `Day05_Student_Activities.docx` | `day05_docs.py` (content) + `daydocs.py` (clones the Day 4 documents' tables, boxes, styles, numbering, header/footer) |
| `Day_05…/demo/*.mp4` + `.srt` | `video/demos_d5.py` (lab engine output via `labrun.py`; end-card screenshots from `lab/e2e/day05.spec.ts`) |
| `Day05_Live_Demo_Script.docx` | `docgen.py live5` |

```bash
python -I day05_data.py && python -X utf8 -I day05_docs.py
powershell -File tools/docx2pdf.ps1 -Docx ../Day_05_Checking_for_Alerts/Day05_Student_Handout.docx,../Day_05_Checking_for_Alerts/Day05_Student_Activities.docx
cd ../lab && npx playwright test e2e/day05.spec.ts && cd ../_build   # end-card screenshots
python -X utf8 -I video/demos_d5.py all && python -X utf8 -I docgen.py live5
```

The official TESDA Competency Standards PDF is in `_reference/` (source of the Element / PC / Required Knowledge numbering).

Shared deck framework: `lib.js` (theme, layouts, "case tag" motif, cue badges, notes export). Images come from `assets.py`, which pulls logos and photos from files elsewhere on D:.

## Rebuild

```bash
cd /d/cyber_cur/_build
npm install pptxgenjs react-icons react react-dom sharp          # first time only
python -m pip install --target pylib imageio-ffmpeg defusedxml   # first time only (edge-tts, python-docx, Pillow must be importable)
python -I assets.py
export NODE_PATH="$PWD/node_modules"
node day01_intro.js out && node day01_lesson.js out && node day02_lesson.js out
cp out/Day01_*.pptx ../Day_01_Orientation_and_Foundations/ && cp out/Day02_Presentation.pptx ../Day_02_Computing_and_Network_Foundations/
python -I video/demos.py all            # needs internet for the en-PH neural voice; ~3 min per video
python -I docgen.py                     # after decks and videos
powershell -File tools/docx2pdf.ps1 -Docx <files>        # PDF copies via Word
powershell -File tools/render.ps1 -Pptx <deck> -OutDir <dir>   # PNG renders for visual QA via PowerPoint
```

Speaker notes are the single source for the presenter scripts: edit the `say` / `ask` / `do` fields in the deck builders, rebuild the deck, then rerun `docgen.py`.
