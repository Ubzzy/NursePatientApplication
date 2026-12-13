import React from "react";

// Shared form for adding and editing a tip
function TipForm({ tip, onChange, onSubmit, onCancel, saving, submitLabel, error }) {
    const set = (e) => onChange({ ...tip, [e.target.name]: e.target.value });
    return (
        <form className="panel" onSubmit={onSubmit}>
            <div className="mb-3">
                <label className="form-label" htmlFor="message">Tip</label>
                <textarea className="form-control" id="message" name="message" rows={3} maxLength={200}
                    placeholder="For example: Take a short walk after meals to help your blood sugar."
                    value={tip.message || ""} onChange={set} required />
                <div className="form-text">{(tip.message || "").length}/200 characters</div>
            </div>
            <div className="mb-4">
                <label className="form-label" htmlFor="createdBy">Written by</label>
                <input className="form-control" id="createdBy" name="createdBy" value={tip.createdBy || ""} onChange={set} required />
            </div>
            {error && <div className="alert alert-danger py-2">{error}</div>}
            <div className="d-flex gap-2">
                <button type="submit" className="btn btn-brand px-4" disabled={saving}>{saving ? "Saving…" : submitLabel}</button>
                <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Cancel</button>
            </div>
        </form>
    );
}

export default TipForm;
