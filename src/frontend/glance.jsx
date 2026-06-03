import React, { useEffect, useState, useRef, useCallback } from 'react';
import ForgeReconciler, {
  Button,
  Lozenge,
  Spinner,
  Stack,
  Text,
} from '@forge/react';
import { useProductContext, useIssueProperty } from '@forge/react';
import {
  formatDuration,
  getEntryDuration,
  getTotalDuration,
} from './utils';

/**
 * Issue glance module that shows the current timer status
 * and provides quick start/stop controls without opening the panel.
 */
const Glance = () => {
  const context = useProductContext();
  const issueKey = context?.extension?.issue?.key;

  const [entries, setEntries] = useIssueProperty('zora-time-entries', []);

  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef(null);

  // Find the currently running entry
  const runningEntry = Array.isArray(entries)
    ? entries.find((e) => !e.endTime)
    : null;

  // Update elapsed time every second when timer is running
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
   * Stops the currently running timer.
   */
  const handleStop = useCallback(async () => {
    if (!runningEntry || !Array.isArray(entries)) return;
    const updated = entries.map((e) =>
      e.id === runningEntry.id ? { ...e, endTime: Date.now() } : e,
    );
    await setEntries(updated);
  }, [entries, runningEntry, setEntries]);

  /**
   * Starts a new timer (with a generic description from the glance).
   */
  const handleStart = useCallback(async () => {
    if (runningEntry) return;
    const safeEntries = Array.isArray(entries) ? entries : [];
    const newEntry = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 9),
      startTime: Date.now(),
      endTime: null,
      description: 'Tracked from glance',
      category: null,
    };
    await setEntries([...safeEntries, newEntry]);
  }, [entries, runningEntry, setEntries]);

  if (!issueKey) {
    return <Spinner size="large" />;
  }

  const totalMs = getTotalDuration(entries);

  return (
    <Stack space="space.100">
      {runningEntry ? (
        <>
          <Lozenge appearance="new">● Tracking</Lozenge>
          <Text>
            {formatDuration(elapsed)}
          </Text>
          <Button appearance="primary" onClick={handleStop}>
            Stop
          </Button>
        </>
      ) : (
        <>
          <Text>Not tracking</Text>
          <Button appearance="primary" onClick={handleStart}>
            Start Timer
          </Button>
        </>
      )}
      <Text>
        Total: {formatDuration(totalMs)}
      </Text>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <Glance />
  </React.StrictMode>,
);
