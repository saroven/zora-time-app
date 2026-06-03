import React from 'react';
import {
  Button,
  DynamicTable,
  Inline,
  Lozenge,
  Text,
} from '@forge/react';
import {
  formatDuration,
  getEntryDuration,
  getCategoryLabel,
} from '../utils';

/**
 * Renders the time entries table with inline category display, edit, and delete actions.
 */
const TimeEntryList = ({ entries, onEdit, onDelete, isDeleting }) => {
  if (!Array.isArray(entries) || entries.length === 0) {
    return null;
  }

  const tableHead = {
    cells: [
      { key: 'description', content: 'Description', isSortable: false },
      { key: 'category', content: 'Category', isSortable: false },
      { key: 'duration', content: 'Duration', isSortable: true },
      { key: 'actions', content: '', isSortable: false },
    ],
  };

  const tableRows = [...entries]
    .reverse()
    .map((entry) => ({
      key: entry.id,
      cells: [
        {
          key: 'description',
          content: <Text>{entry.description || '(no description)'}</Text>,
        },
        {
          key: 'category',
          content: entry.category ? (
            <Lozenge appearance="default">{getCategoryLabel(entry.category)}</Lozenge>
          ) : (
            <Text>—</Text>
          ),
        },
        {
          key: 'duration',
          content: <Text>{formatDuration(getEntryDuration(entry))}</Text>,
        },
        {
          key: 'actions',
          content: (
            <Inline space="space.100" grow={false}>
              <Button
                appearance="subtle"
                onClick={() => onEdit(entry)}
              >
                Edit
              </Button>
              <Button
                appearance="subtle"
                onClick={() => onDelete(entry.id)}
                isDisabled={isDeleting}
              >
                Delete
              </Button>
            </Inline>
          ),
        },
      ],
    }));

  return (
    <DynamicTable
      head={tableHead}
      rows={tableRows}
      rowsPerPage={10}
    />
  );
};

export default TimeEntryList;
