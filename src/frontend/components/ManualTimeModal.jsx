import React, { useState } from 'react';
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
import { CATEGORIES, generateId } from '../utils';

/**
 * Modal form for manually logging a time entry with a custom duration.
 */
const ManualTimeModal = ({ isOpen, onClose, onSave }) => {
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(null);
  const [hours, setHours] = useState('');
  const [minutes, setMinutes] = useState('');

  if (!isOpen) return null;

  const handleSave = () => {
    const h = parseInt(hours, 10) || 0;
    const m = parseInt(minutes, 10) || 0;
    if (h === 0 && m === 0) return;

    const durationMs = (h * 3600 + m * 60) * 1000;
    const endTime = Date.now();
    const entry = {
      id: generateId(),
      startTime: endTime - durationMs,
      endTime,
      description: description.trim(),
      category: category ? category.value : null,
    };

    onSave(entry);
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
        <ModalTitle>Log Time Manually</ModalTitle>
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
          Log Time
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default ManualTimeModal;
