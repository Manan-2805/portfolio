# Add authentic project media

Each project article has its own commented media block in `index.html`. The current branch displays architecture illustrations. The authentic SpendWise screenshot remains at `assets/spendwise-dashboard.webp` and is referenced inside its inactive gallery.

| Asset | Suggested path within `assets/projects/<project>/` | Guidance |
| --- | --- | --- |
| Screenshot | `screenshot-01.webp`, `screenshot-02.webp` | Capture the real application with public-safe data. About 1440×900 is sufficient. Add an accurate caption, meaningful alternative text and the real dimensions. |
| Poster | `poster.webp` | Use an authentic video frame at the recording aspect ratio. |
| Video | `demo.webm` and `demo.mp4` | Use local encodings of the same short demonstration. Keep the MP4 compatible with H.264/AAC browsers. |
| Captions | `demo.en.vtt` | Provide English captions for spoken or meaningful audio. |

Use one of `grocerygenie`, `sheetmind`, `spendwise`, or `todosphere` for the project directory. Add only approved files. Before uncommenting the block, remove the example video element if no recording exists and update all image sources, dimensions and captions. Duplicate a figure for additional screenshots. The regular image links work independently. JavaScript enhances active image links with a modal, arrow-key navigation and focus restoration. The video uses native controls.

Add a clearly labeled HTTPS live-demo link only after verifying it, accepting its operating cost and confirming it is safe to share. Do not make a remote request automatically.

For an approved resume, place the PDF at `assets/resume.pdf` and uncomment the hero link with `id="resume-link"`. The terminal reads the same link. Update the inactive-markup assertions in `tests/check.py` and the corresponding browser expectations for the exact activated media or document. Run checks before publication.
