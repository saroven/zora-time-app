import React, { useEffect, useState, useRef, useCallback } from 'react';
import ForgeReconciler, {
  Badge,
  Button,
  ButtonGroup,
  Heading,
  Inline,
  Label,
  Lozenge,
  SectionMessage,
  Select,
  Spinner,
  Stack,
  Text,
  Textfield,
} from '@forge/react';
import { useProductContext, useIssueProperty } from '@forge/react';
import { requestJira } from '@forge/bridge';
import {
  CATEGORIES,
  formatDuration,
  formatDurationLong,
  formatEntriesForExport,
  generateId,
  getEntryDuration,
  getTotalDuration,
} from './utils';
import TimeEntryList from './components/TimeEntryList';
import ManualTimeModal from './components/ManualTimeModal';
import EditEntryModal from './components/EditEntryModal';

/**
 * Main time tracker component that lives in a Jira issue panel.
 */
const App = () => {
  const context = useProductContext();
  const issueKey = context?.extension?.issue?.key;

  // Time entries stored as an issue property
  const [entries, setEntries] = useIssueProperty('zora-time-entries', []);

  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [showManualModal, setShowManualModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [exportMessage, setExportMessage] = useState('');
  const [worklogError, setWorklogError] = useState('');
  const timerRef = useRef(null);

  // Find the currently running entry (one with no endTime)
  const runningEntry = Array.isArray(entries)
    ? entries.find((e) => !e.endTime)
    : null;

  // Update elapsed time every second when a timer is running
  useEffect(() => {
    if (runningEntry) {
      timerRef.current = setInterval(() => {
        setElapsed(Date.now() - runningEntry.startTime);
      }, 1000);
      return () => clearInterval(timerRef.current);
    } else {
      setElapsed(0);
      return () => {};
    }
  }, [entries, runningEntry]);

  /**
   * Starts a new timer. Stops any currently running timer first.
   */
  const handleStart = useCallback(async () => {
    const newEntry = {
      id: generateId(),
      startTime: Date.now(),
      endTime: null,
      description: description.trim() || '',
      category: category ? category.value : null,
    };
    // Stop any running timer first
    const currentEntries = Array.isArray(entries) ? entries : [];
    const updated = runningEntry
      ? currentEntries.map((e) => (e.id === runningEntry.id ? { ...e, endTime: Date.now() } : e))
      : currentEntries;
    await setEntries([...updated, newEntry]);
    setDescription('');
    setCategory(null);
  }, [entries, runningEntry, description, category, setEntries]);

  /**
   * Posts a completed time entry to the Jira native work log via the frontend API.
   */
  const postWorklog = useCallback(async (entry) => {
    try {
      const durationSec = Math.floor((entry.endTime - entry.startTime) / 1000);
      const comment = entry.description || 'Time logged via Zora Time';
      const result = await requestJira(
        `/rest/api/2/issue/${issueKey}/worklog`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            timeSpentSeconds: durationSec,
            comment,
            started: new Date(entry.startTime).toISOString(),
          }),
        },
      );
      if (result && result.id) {
        setWorklogError('');
      }
    } catch (err) {
      const msg = err.message || String(err);
      setWorklogError(`Worklog failed: ${msg}`);
      console.error('Failed to post worklog:', err);
      setTimeout(() => setWorklogError(''), 10000);
    }
  }, [issueKey]);

  /**
   * Stops the currently running timer and posts to Jira work log.
   */
  const handleStop = useCallback(async () => {
    if (!runningEntry) return;
    const stoppedEntry = { ...runningEntry, endTime: Date.now() };
    const updated = entries.map((e) =>
      e.id === runningEntry.id ? stoppedEntry : e,
    );
    await setEntries(updated);
    await postWorklog(stoppedEntry);
  }, [entries, runningEntry, setEntries, postWorklog]);

  /**
   * Deletes a specific time entry by ID.
   */
  const handleDelete = useCallback(
    async (entryId) => {
      if (!Array.isArray(entries)) return;
      setDeleting(true);
      const filtered = entries.filter((e) => e.id !== entryId);
      await setEntries(filtered);
      setDeleting(false);
    },
    [entries, setEntries],
  );

  /**
   * Adds a manually logged time entry and posts to Jira work log.
   */
  const handleManualSave = useCallback(
    async (entry) => {
      const currentEntries = Array.isArray(entries) ? entries : [];
      const updated = runningEntry
        ? currentEntries.map((e) => (e.id === runningEntry.id ? { ...e, endTime: Date.now() } : e))
        : currentEntries;
      await setEntries([...updated, entry]);
      await postWorklog(entry);
    },
    [entries, runningEntry, setEntries, postWorklog],
  );

  /**
   * Saves an edited time entry.
   */
  const handleEditSave = useCallback(
    async (updatedEntry) => {
      if (!Array.isArray(entries)) return;
      const updated = entries.map((e) =>
        e.id === updatedEntry.id ? updatedEntry : e,
      );
      await setEntries(updated);
    },
    [entries, setEntries],
  );

  /**
   * Copies time entries summary to the clipboard.
   */
  const handleExport = useCallback(async () => {
    try {
      const text = formatEntriesForExport(entries);
      await navigator.clipboard.writeText(text);
      setExportMessage('Copied to clipboard!');
      setTimeout(() => setExportMessage(''), 3000);
    } catch {
      setExportMessage('Failed to copy');
      setTimeout(() => setExportMessage(''), 3000);
    }
  }, [entries]);

  // Compute total duration
  const totalDuration = getTotalDuration(entries);

  if (!issueKey) {
    return (
      <Spinner size="large" />
    );
  }

  return (
    <Stack space="space.200">
      <Inline space="space.100" alignBlock="center">
        <Heading size="medium">Zora Time</Heading>
        {runningEntry && (
          <Lozenge appearance="new">● Tracking</Lozenge>
        )}
      </Inline>
      <Text>Tracking time for: {issueKey}</Text>

      {/* Start / Stop timer controls */}
      <Stack space="space.100">
        {runningEntry ? (
          <Inline space="space.100" alignBlock="center">
            <Heading size="xlarge">{formatDuration(elapsed)}</Heading>
            <Button appearance="primary" onClick={handleStop}>
              Stop
            </Button>
          </Inline>
        ) : (
          <Stack space="space.100">
            <Label label="Description" />
            <Inline space="space.100">
              <Textfield
                name="description"
                placeholder="What are you working on?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && description.trim()) {
                    handleStart();
                  }
                }}
              />
              <Button
                appearance="primary"
                onClick={handleStart}
                isDisabled={!description.trim()}
              >
                Start
              </Button>
            </Inline>
            <Label label="Category (optional)" />
            <Select
              name="category"
              placeholder="Select a category"
              options={CATEGORIES}
              value={category}
              onChange={(opt) => setCategory(opt)}
            />
          </Stack>
        )}
      </Stack>

      {/* Action buttons */}
      <Inline space="space.100">
        <ButtonGroup>
          <Button
            appearance="default"
            onClick={() => setShowManualModal(true)}
            isDisabled={!!runningEntry}
          >
            Log Time
          </Button>
          <Button
            appearance="subtle"
            onClick={handleExport}
          >
            Export
          </Button>
        </ButtonGroup>
        {exportMessage && (
          <Text>{exportMessage}</Text>
        )}
      </Inline>

      {worklogError && (
        <SectionMessage appearance="error">
          <Text>{worklogError}</Text>
        </SectionMessage>
      )}

      {/* Total rollup */}
      <SectionMessage appearance="info">
        <Text>
          Total tracked: {formatDuration(totalDuration)} ({formatDurationLong(totalDuration)})
        </Text>
      </SectionMessage>

      {/* Time entries table */}
      {Array.isArray(entries) && entries.length > 0 ? (
        <TimeEntryList
          entries={entries}
          onEdit={(entry) => setEditingEntry(entry)}
          onDelete={handleDelete}
          isDeleting={deleting}
        />
      ) : (
        <Text>No time entries yet. Start the timer or log time manually!</Text>
      )}

      {/* Manual time logging modal */}
      <ManualTimeModal
        isOpen={showManualModal}
        onClose={() => setShowManualModal(false)}
        onSave={handleManualSave}
      />

      {/* Edit entry modal */}
      <EditEntryModal
        isOpen={!!editingEntry}
        entry={editingEntry}
        onClose={() => setEditingEntry(null)}
        onSave={handleEditSave}
      />
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
