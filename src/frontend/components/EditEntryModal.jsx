import React, { useState, useEffect } from 'react';
import {
  Button,
  Inline,
  Label,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  Select,
  Stack,
  Text,
  Textfield,
} from '@forge/react';
import { CATEGORIES, getEntryDuration } from '../utils';

/**
 * Modal form for editing an existing time entry's description, category, and duration.
 */
const EditEntryModal = ({ isOpen, entry, onClose, onSave }) => {
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(null);
  const [hours, setHours] = useState('');
  const [minutes, setMinutes] = useState('');

  // Populate form fields when entry changes
  useEffect(() => {
    if (entry) {
      setDescription(entry.description || '');
      const cat = CATEGORIES.find((c) => c.value === entry.category);
      setCategory(cat || null);

      const durMs = getEntryDuration(entry);
      const totalSeconds = Math.floor(durMs / 1000);
      const h = Math.floor(totalSeconds / 3600);
      const m = Math.floor((totalSeconds % 3600) / 60);
      setHours(h > 0 ? String(h) : '');
      setMinutes(m > 0 ? String(m) : '');
    }
  }, [entry]);

  if (!isOpen || !entry) return null;

  const handleSave = () => {
    const h = parseInt(hours, 10) || 0;
    const m = parseInt(minutes, 10) || 0;
    const newDurationMs = (h * 3600 + m * 60) * 1000;

    // If duration changed, adjust endTime relative to startTime
    let updatedEntry = {
      ...entry,
      description: description.trim(),
      category: category ? category.value : null,
    };

    if (newDurationMs > 0) {
      updatedEntry.startTime = entry.startTime;
      updatedEntry.endTime = entry.startTime + newDurationMs;
    }

    onSave(updatedEntry);
    handleClose();
  };

  const handleClose = () => {
    setDescription('');
    setCategory(null);
    setHours('');
    setMinutes('');
    onClose();
  };

  const isValid = parseInt(hours, 10) > 0 || parseInt(minutes, 10) > 0;

  return (
    <Modal onClose={handleClose}>
      <ModalHeader>
        <ModalTitle>Edit Time Entry</ModalTitle>
      </ModalHeader>
      <ModalBody>
        <Stack space="space.200">
          <Label label="Description" />
          <Textfield
            name="description"
            placeholder="What did you work on?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Label label="Category" />
          <Select
            name="category"
            placeholder="Select a category"
            options={CATEGORIES}
            value={category}
            onChange={(opt) => setCategory(opt)}
          />
          <Label label="Duration" />
          <Inline space="space.100">
            <Textfield
              name="hours"
              placeholder="HH"
              value={hours}
              onChange={(e) => setHours(e.target.value.replace(/\D/g, ''))}
            />
            <Text>h</Text>
            <Textfield
              name="minutes"
              placeholder="MM"
              value={minutes}
              onChange={(e) => setMinutes(e.target.value.replace(/\D/g, ''))}
            />
            <Text>m</Text>
          </Inline>
        </Stack>
      </ModalBody>
      <ModalFooter>
        <Button onClick={handleClose}>Cancel</Button>
        <Button appearance="primary" isDisabled={!isValid} onClick={handleSave}>
          Save
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default EditEntryModal;
