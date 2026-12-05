# Architecture explorer

The explorer loads near its section. Changing the project swaps the graph and available flows. The component selector and native SVG-embedded buttons read the same node properties, and the details panel links to a pinned public source file. The adaptive layout builds labeled zones, wraps to two columns in narrow containers and redraws its arrows from cached graph coordinates.

| Project | Request flows |
| --- | --- |
| GroceryGenie | Browser audio to local transcription and spoken reply. Configured planning to a confirmed marketplace action. |
| SheetMind | Spreadsheet question to guarded SQL and a DuckDB result. Workbook import. The separate documentation and download site has its own boundary. |
| SpendWise | Expense creation through FastAPI, services and PostgreSQL. Account delivery through the public stabilization branch’s outbox and Celery worker. |
| TodoSphere | Task change with an audit record. Attachment operation through an S3-compatible adapter with LocalStack in the lab. |

Use Play, Pause, Step and Reset to walk through one request. Reduced motion removes traveling pulses while retaining discrete step highlights and status text. Playback stops offscreen or when the page is hidden. The public site makes zero project API calls. The HTML flow outlines are available without JavaScript.

## Update a graph

Edit `scripts/data/architecture.js`. The project key must match a homepage article’s `data-project`. Give each node a unique ID, short label, technology, description and repository-relative source path. Assign each node to one group. Define directed edges and ordered flow steps. Verify the source at the pinned commit and update the HTML outline and [evidence record](PROJECT_EVIDENCE.md).
