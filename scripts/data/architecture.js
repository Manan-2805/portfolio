function node(id, name, tech, path, description) {
  return { id, name, tech, path, description };
}

export const architectures = {
  grocerygenie: {
    repository: 'Manan-2805/GroceryGenie',
    revision: 'bbb4c2934b696d196d00434e678e44fc313e6ae1',
    groups: [
      ['Browser', ['client', 'capture']],
      ['API and local speech services', ['socket', 'transcribe', 'assistant', 'planner', 'tools', 'database', 'speech']],
    ],
    nodes: [
      node('client', 'Browser UI', 'React', 'frontend/src/App.tsx', 'Customer and seller views sit beside the shared assistant. Text messages use the chat route and Voice Mode uses the WebSocket.'),
      node('capture', 'Audio capture', 'AudioWorklet', 'frontend/public/voice-capture.js', 'The browser sends microphone audio frames. Listening resumes after the previous reply finishes playing.'),
      node('socket', 'Voice transport', 'WebSocket', 'backend/app/api/ws.py', 'The signed-in session sends audio and turn events over an open WebSocket. The same connection carries speech back to the browser.'),
      node('transcribe', 'Transcription', 'Canary or Parakeet', 'backend/app/services/voice/asr.py', 'The configured local speech model transcribes captured audio for the shared assistant.'),
      node('assistant', 'Conversation', 'FastAPI and Python', 'backend/app/assistant/runner.py', 'The assistant tracks a conversation, resumes incomplete requests, and asks for confirmation before changing marketplace state.'),
      node('planner', 'Planning', 'Local or configured LLM', 'backend/app/assistant/provider.py', 'A configured hosted model can propose a bounded typed plan when basic local command handling is insufficient.'),
      node('tools', 'Marketplace tools', 'Typed Python actions', 'backend/app/assistant/operations.py', 'Confirmed changes reuse marketplace operations. Simulated checkout updates seller fulfillment and stock together.'),
      node('database', 'Marketplace data', 'PostgreSQL', 'backend/app/commerce/checkout.py', 'The transaction covers inventory, orders, fulfillment records, and idempotent checkout receipts.'),
      node('speech', 'Speech reply', 'Piper TTS', 'backend/app/services/voice/tts.py', 'Piper yields PCM chunks as it synthesizes the reply. The voice handler forwards them over the WebSocket for browser playback. The local model files are provisioned separately.'),
    ],
    edges: [['client', 'capture'], ['capture', 'socket'], ['socket', 'transcribe'], ['transcribe', 'assistant'], ['client', 'assistant'], ['assistant', 'planner'], ['planner', 'tools'], ['assistant', 'tools'], ['tools', 'database'], ['assistant', 'speech'], ['speech', 'socket']],
    flows: [
      { name: 'Voice request and spoken reply', steps: ['client', 'capture', 'socket', 'transcribe', 'assistant', 'speech', 'socket'] },
      { name: 'Confirmed marketplace action', steps: ['client', 'assistant', 'planner', 'tools', 'database'] },
    ],
  },
  sheetmind: {
    repository: 'Manan-2805/SheetMind',
    revision: '220c1fea6dacdfa21c89412d898170939b9a2769',
    groups: [
      ['Desktop workspace and configured model', ['desktop', 'renderer', 'api', 'importer', 'model', 'guard', 'duckdb', 'results']],
      ['Separate product website', ['web']],
    ],
    nodes: [
      node('desktop', 'Desktop shell', 'Electron', 'desktop-application/electron/main.js', 'Electron starts and monitors a local FastAPI process and hosts the React renderer.'),
      node('renderer', 'Workspace', 'React', 'desktop-application/frontend/src/main.tsx', 'The renderer handles local profiles, chat, workbook editing and dashboards through the desktop API.'),
      node('api', 'Local API', 'FastAPI', 'desktop-application/backend/main.py', 'The desktop service manages imported data and saved workspace state and dispatches questions to chat logic.'),
      node('importer', 'File import', 'Excel and CSV', 'desktop-application/backend/services/excel_import_service.py', 'Workbook sheets and tabular files are imported into workspace tables for analysis.'),
      node('model', 'Configured model', 'Ollama or hosted API', 'desktop-application/backend/services/llm_client.py', 'The model can run separately on the machine or at a configured provider. It can propose SQL from selected source context.'),
      node('guard', 'Check and run SQL', 'DuckDB SQL guard', 'desktop-application/backend/services/sql_guard.py', 'The application checks supported SELECT queries and their referenced tables before execution.'),
      node('duckdb', 'Analytical store', 'DuckDB', 'desktop-application/backend/services/duckdb_service.py', 'DuckDB runs analytical queries against imported workspace data on the device.'),
      node('results', 'Results and export', 'Tables and charts', 'desktop-application/backend/routers/chat_router.py', 'The app returns query results, generates charts, and exposes export actions.'),
      node('web', 'Product website', 'React, FastAPI, PostgreSQL', 'web-application/frontend/src/App.tsx', 'The web app provides product documentation and a download page that links to published GitHub releases. Locally staged installers are shown when available.'),
    ],
    edges: [['desktop', 'renderer'], ['renderer', 'api'], ['api', 'importer'], ['importer', 'duckdb'], ['api', 'model'], ['model', 'guard'], ['guard', 'duckdb'], ['duckdb', 'results']],
    flows: [
      { name: 'Spreadsheet question to result', steps: ['renderer', 'api', 'model', 'guard', 'duckdb', 'results'] },
      { name: 'Workbook import', steps: ['desktop', 'renderer', 'api', 'importer', 'duckdb'] },
    ],
  },
  spendwise: {
    repository: 'Manan-2805/SpendWise',
    revision: 'ea61a3de40d0bafb228025ac0fc3d953d2f9f093',
    groups: [
      ['Browser', ['browser']],
      ['API, persistence and workers', ['api', 'service', 'repository', 'postgres', 'redis', 'worker', 'email']],
    ],
    nodes: [
      node('browser', 'Finance app', 'React and TypeScript', 'frontend/src/features/transactions/TransactionsPage.tsx', 'The transaction page manages filters and account-owned ledger entries and sends new entries to the API.'),
      node('api', 'HTTP routing', 'FastAPI', 'app/api/v1/endpoints/transactions.py', 'Routes apply authentication, validate the request, and delegate transaction operations.'),
      node('service', 'Business rules', 'Python services', 'app/services/transaction.py', 'The service coordinates financial writes, category rules and report invalidation.'),
      node('repository', 'Data access', 'SQLAlchemy', 'app/repositories/transaction.py', 'Repository methods scope SQL queries and writes to the owning account.'),
      node('postgres', 'Authoritative data', 'PostgreSQL', 'app/models/transaction.py', 'Transactions and categories live in PostgreSQL. Account recovery stores reset token hashes and expiry there.'),
      node('redis', 'Report cache and queue', 'Redis', 'app/services/report.py', 'Redis stores derived report values. It also transports background jobs for Celery.'),
      node('worker', 'Background worker', 'Celery', 'app/worker/tasks.py', 'Celery workers process queued account verification and password-reset emails.'),
      node('email', 'Account email', 'SMTP and Mailpit', 'app/worker/tasks.py', 'The worker sends verification and recovery messages over SMTP. Mailpit captures messages in the local Compose demo.'),
    ],
    edges: [['browser', 'api'], ['api', 'service'], ['service', 'repository'], ['repository', 'postgres'], ['service', 'redis'], ['api', 'postgres'], ['api', 'redis'], ['redis', 'worker'], ['worker', 'email']],
    flows: [
      { name: 'Expense creation to persistence', steps: ['browser', 'api', 'service', 'repository', 'postgres'] },
      { name: 'Account email', steps: ['browser', 'api', 'redis', 'worker', 'email'] },
    ],
  },
  todosphere: {
    repository: 'Manan-2805/TodoSphere',
    revision: '6d9c4e188341b6be9ee4c767ecfc29d390b2af22',
    groups: [
      ['Browser', ['browser']],
      ['Application and supporting services', ['api', 'auth', 'tasks', 'postgres', 'redis', 'scheduler', 'storage', 'metrics']],
    ],
    nodes: [
      node('browser', 'Task dashboard', 'React and TypeScript', 'frontend/src/App.tsx', 'The interface exposes task management and authenticated views.'),
      node('api', 'Task API', 'FastAPI', 'backend/src/routers/tasks.py', 'Task routes validate requests and delegate changes to authenticated service methods.'),
      node('auth', 'Account session', 'FastAPI and PostgreSQL', 'backend/src/services/auth.py', 'The application handles login and refresh sessions and resolves the account used for task requests.'),
      node('tasks', 'Task service', 'SQLAlchemy', 'backend/src/services/task.py', 'Task operations coordinate ownership, allowed status changes, attachments and audit persistence.'),
      node('postgres', 'Tasks and audit', 'PostgreSQL', 'backend/src/models/audit.py', 'A database transaction commits a task change with its audit record.'),
      node('redis', 'Cached reads', 'Redis', 'backend/src/core/redis_cache.py', 'Redis supports derived task and audit views while PostgreSQL owns the records.'),
      node('scheduler', 'Deadline scheduler', 'Background worker', 'backend/src/services/scheduler.py', 'The scheduler finds eligible tasks and transitions expired work to missed.'),
      node('storage', 'Attachment storage', 'S3 interface and LocalStack', 'backend/src/services/storage/s3_provider.py', 'A storage adapter accesses S3-compatible operations. The local lab uses LocalStack to simulate them.'),
      node('metrics', 'Service monitoring', 'Prometheus', 'prometheus/prometheus.yml', 'The lab checks a metrics endpoint and can collect Prometheus request and latency information.'),
    ],
    edges: [['browser', 'api'], ['api', 'auth'], ['auth', 'tasks'], ['tasks', 'postgres'], ['tasks', 'redis'], ['tasks', 'storage'], ['scheduler', 'postgres'], ['api', 'metrics']],
    flows: [
      { name: 'Task change and audit record', steps: ['browser', 'api', 'auth', 'tasks', 'postgres'] },
      { name: 'Attachment operation', steps: ['browser', 'api', 'auth', 'tasks', 'storage'] },
    ],
  },
};
