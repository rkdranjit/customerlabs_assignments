import React, { useMemo, useState } from "react";

/*
 Options as required by the spec: label + value
 */
const ALL_OPTIONS = [
  { label: "First Name", value: "first_name" },
  { label: "Last Name", value: "last_name" },
  { label: "Gender", value: "gender" },
  { label: "Age", value: "age" },
  { label: "Account Name", value: "account_name" },
  { label: "City", value: "city" },
  { label: "State", value: "state" },
];

export default function SaveSegmentModal({ open, onClose, webhookUrl, onSaved }) {
  const [segmentName, setSegmentName] = useState("");
  const [pickerValue, setPickerValue] = useState("");
  const [selectedSchemas, setSelectedSchemas] = useState([]); // array of values like "first_name"
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  // compute available options for the main picker (exclude selected)
  const availableForPicker = useMemo(
    () => ALL_OPTIONS.filter(o => !selectedSchemas.includes(o.value)),
    [selectedSchemas]
  );

  // helper to get label by value
  const labelForValue = (val) => {
    const found = ALL_OPTIONS.find(o => o.value === val);
    return found ? found.label : val;
  };

  const handleAddSchema = () => {
    if (!pickerValue) return;
    setSelectedSchemas(prev => [...prev, pickerValue]);
    setPickerValue("");
  };

  const handleChangeDropdown = (index, newValue) => {
    setSelectedSchemas(prev => {
      const copy = [...prev];
      copy[index] = newValue;
      return copy;
    });
  };

  const handleRemove = (index) => {
    setSelectedSchemas(prev => prev.filter((_, i) => i !== index));
  };

  // Save: assemble JSON and POST to webhookUrl
  const handleSaveSegment = async () => {
    if (!segmentName.trim()) {
      setMessage({ type: "error", text: "Segment name is required." });
      return;
    }
    if (selectedSchemas.length === 0) {
      setMessage({ type: "error", text: "Add at least one schema." });
      return;
    }
    const body = {
      segment_name: segmentName.trim(),
      schema: selectedSchemas.map(val => {
        const label = labelForValue(val);
        return { [val]: label };
      })
    };

    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch('/api', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }

      setMessage({ type: "success", text: "Segment saved successfully." });
      if (onSaved) onSaved(segmentName.trim());
      // reset form
      setSegmentName("");
      setSelectedSchemas([]);
      setPickerValue("");
    } catch (err) {
      setMessage({ type: "error", text: `Failed to save segment: ${err.message}` });
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center">
      <div className="absolute inset-0 modal-backdrop" onClick={onClose}></div>
      <div className="relative bg-white w-full max-w-2xl rounded-lg shadow-lg z-50 mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Save Segment</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">Close</button>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Segment name</label>
            <input
              value={segmentName}
              onChange={(e) => setSegmentName(e.target.value)}
              placeholder="e.g. last_10_days_blog_visits"
              className="w-full border rounded p-2"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Add schema to segment</label>
            <div className="flex gap-3">
              <select
                value={pickerValue}
                onChange={e => setPickerValue(e.target.value)}
                className="flex-1 border rounded p-2"
              >
                <option value="">-- select --</option>
                {availableForPicker.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <button
                onClick={handleAddSchema}
                className="px-3 py-2 bg-indigo-600 text-white rounded disabled:opacity-50"
                disabled={!pickerValue}
              >
                + Add new schema
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">Pick an option and click the link to add it inside the blue box.</p>
          </div>

          {/* Blue box with added dropdowns */}
          <div className="mb-4 border rounded p-4 bg-blue-50">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-blue-800">Schemas</h3>
              <p className="text-xs text-blue-700">{selectedSchemas.length} added</p>
            </div>

            {selectedSchemas.length === 0 ? (
              <div className="text-sm text-blue-700">No schemas added yet.</div>
            ) : (
              <div className="space-y-3">
                {selectedSchemas.map((value, idx) => {
                  // compute available choices for this dropdown: all options not used elsewhere OR the current value
                  const usedExceptCurrent = selectedSchemas.filter((_, i) => i !== idx);
                  const optionsForThis = ALL_OPTIONS.filter(o => !usedExceptCurrent.includes(o.value));
                  return (
                    <div key={idx} className="flex items-center gap-2">
                      <select
                        value={value}
                        onChange={e => handleChangeDropdown(idx, e.target.value)}
                        className="flex-1 border rounded p-2"
                      >
                        <option value="">-- select --</option>
                        {optionsForThis.map(o => (
                          <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => handleRemove(idx)}
                        className="px-2 py-1 text-sm border rounded hover:bg-red-50"
                      >
                        Remove
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {message && (
            <div className={`mb-4 p-3 rounded ${message.type === "error" ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"}`}>
              {message.text}
            </div>
          )}

          <div className="flex justify-end gap-3">
            <button onClick={onClose} className="px-4 py-2 border rounded">Cancel</button>
            <button
              onClick={handleSaveSegment}
              className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-60"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save the segment"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Note: ALL_OPTIONS must exist in this module. For convenience it's defined at top. */
