import React, { useState, useMemo } from "react";
import SaveSegmentModal from "./components/SaveSegmentModal";

/*
 Replace this with your webhook URL from https://webhook.site/
 Example: const WEBHOOK_URL = "https://webhook.site/...."
*/
const WEBHOOK_URL = "https://webhook.site/52871e02-9f93-4397-bcdb-0e44a92cdc5f";

export default function App(){
  const [open, setOpen] = useState(false);
  const [lastResponse, setLastResponse] = useState(null);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-white shadow rounded-lg p-8">
        <h1 className="text-2xl font-semibold mb-4">Segment Builder</h1>
        <p className="text-gray-600 mb-6">
          Create and save user segments. Click the button to open the segment modal.
        </p>

        <button
          onClick={() => setOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Save segment
        </button>

        {lastResponse && (
          <div className="mt-4 p-3 border rounded bg-green-50 text-sm text-gray-700">
            Last saved: <span className="font-medium">{lastResponse}</span>
          </div>
        )}
      </div>

      <SaveSegmentModal
        open={open}
        onClose={() => setOpen(false)}
        webhookUrl={WEBHOOK_URL}
        onSaved={(segmentName) => {
          setLastResponse(`${segmentName} — ${new Date().toLocaleString()}`);
          setOpen(false);
        }}
      />
    </div>
  );
}
