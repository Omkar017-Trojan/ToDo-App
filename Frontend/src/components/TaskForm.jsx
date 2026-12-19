import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { getTags } from '../api/taskService';

const TaskForm = ({ task, onClose, onSubmit }) => {
  const [tagInput, setTagInput] = useState('');
  const [tagArray, setTagArray] = useState(task?.tags || []);
  const [suggestedTags, setSuggestedTags] = useState([]);

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset, watch } = useForm({
    defaultValues: task || {
      title: '',
      description: '',
      priority: 'medium',
      dueDate: '',
      tags: []
    }
  });

  useEffect(() => {
    if (task) {
      const dueDateValue = task.dueDate
        ? new Date(new Date(task.dueDate).getTime() - new Date(task.dueDate).getTimezoneOffset() * 60000).toISOString().slice(0, 16)
        : '';
      reset({
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'medium',
        dueDate: dueDateValue,
        tags: task.tags || []
      });
    } else {
      reset({
        title: '',
        description: '',
        priority: 'medium',
        dueDate: '',
        tags: []
      });
    }
  }, [task, reset]);

  useEffect(() => {
    getTags()
      .then(response => setSuggestedTags(response.data || []))
      .catch(() => setSuggestedTags([]));
  }, []);

  const submitTask = (data) => {
    onSubmit({
      ...data,
      dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : null,
      tags: tagArray
    });
  };

  const handleTagKeyDown = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
      e.preventDefault();
      const newTag = tagInput.trim().toLowerCase().slice(0, 20);
      if (newTag && !tagArray.includes(newTag) && tagArray.length < 5) {
        setTagArray([...tagArray, newTag]);
      }
      setTagInput('');
    } else if (e.key === 'Backspace' && tagInput === '') {
      const lastTag = tagArray[tagArray.length - 1];
      if (lastTag) setTagArray(tagArray.slice(0, -1));
    }
  };

  const removeTag = (tagToRemove) => {
    setTagArray(tagArray.filter(t => t !== tagToRemove));
  };

  return (
    <div 
      className="card"
      style={{ 
        position: 'fixed',
        top: '0',
        left: '0',
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 100
      }}
      onClick={onClose}
    >
      <div 
        className="card"
        style={{ 
          width: '100%',
          maxWidth: '500px',
          padding: '20px',
          margin: '16px',
          maxHeight: '80vh',
          overflowY: 'auto'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 style={{ margin: '0 0 16px', fontSize: '20px', fontWeight: 600 }}>
          {task ? 'Edit Task' : 'New Task'}
        </h2>

        <form onSubmit={handleSubmit(submitTask)}>
          <div className="mb-4">
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Title *</label>
            <input
              type="text"
              {...register('title', { 
                required: 'Title is required',
                maxLength: { value: 120, message: 'Title cannot exceed 120 characters' }
              })}
              style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-color)' }}
              placeholder="Task title"
            />
            {errors.title && <span style={{ color: '#ff3b30', fontSize: '12px' }}>{errors.title.message}</span>}
          </div>

          <div className="mb-4">
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Description</label>
            <textarea
              {...register('description', {
                maxLength: { value: 1000, message: 'Description cannot exceed 1000 characters' }
              })}
              rows="3"
              style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-color)' }}
              placeholder="Task description (optional)"
            />
            {errors.description && <span style={{ color: '#ff3b30', fontSize: '12px' }}>{errors.description.message}</span>}
          </div>

          <div className="mb-4">
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Priority</label>
            <select {...register('priority')} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="mb-4">
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Due Date (optional)</label>
            <input
              type="datetime-local"
              {...register('dueDate')}
              style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-color)' }}
            />
          </div>

          <div className="mb-4">
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Tags (max 5)</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
              {tagArray.map(tag => (
                <span
                  key={tag}
                  style={{
                    padding: '4px 12px',
                    borderRadius: '999px',
                    backgroundColor: 'var(--accent)',
                    color: 'white',
                    fontSize: '14px'
                  }}
                >
                  #{tag}
                  <button 
                    type="button" 
                    onClick={() => removeTag(tag)}
                    style={{ 
                      background: 'none', 
                      border: 'none', 
                      cursor: 'pointer', 
                      marginLeft: '6px',
                      color: 'white',
                      fontSize: '16px',
                      fontWeight: 'bold'
                    }}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {[...new Set(['work', 'study', 'personal', ...suggestedTags])].map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    const newTag = t.toLowerCase();
                    if (!tagArray.includes(newTag) && tagArray.length < 5) {
                      setTagArray([...tagArray, newTag]);
                    }
                  }}
                  className="btn-outline"
                  style={{ padding: '6px 12px', fontSize: '14px' }}
                >
                  {t}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              placeholder="Type tags and press Enter"
              style={{ 
                width: '100%', 
                padding: '12px', 
                borderRadius: '10px', 
                border: '1px solid var(--border-color)',
                marginTop: '8px'
              }}
            />
            {tagArray.length >= 5 && (
              <span style={{ color: '#ff3b30', fontSize: '12px' }}>Maximum 5 tags allowed</span>
            )}
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" onClick={onClose} className="btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="btn">
              {isSubmitting ? (task ? 'Saving...' : 'Creating...') : task ? 'Save' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;