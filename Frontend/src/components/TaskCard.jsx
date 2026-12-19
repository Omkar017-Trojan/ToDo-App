import React from 'react';

const TaskCard = ({ task, onToggleComplete, onEdit, onDelete }) => {
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#ff3b30';
      case 'medium': return '#ff9500';
      case 'low': return '#34c759';
      default: return '#8e8e93';
    }
  };

  const isOverdue = task.status === 'pending' && task.dueDate && new Date(task.dueDate) < new Date();
  const overdueText = isOverdue
    ? `${Math.max(1, Math.ceil((Date.now() - new Date(task.dueDate).getTime()) / 86400000))} day${Math.ceil((Date.now() - new Date(task.dueDate).getTime()) / 86400000) > 1 ? 's' : ''} overdue`
    : '';

  return (
    <div 
      className="card"
      style={{ 
        borderLeft: `4px solid ${getPriorityColor(task.priority)}`,
        borderTop: isOverdue ? '2px solid #ff3b30' : undefined,
        opacity: task.status === 'completed' ? 0.7 : 1
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>
          {task.title}
          {task.status === 'completed' && (
            <span style={{ marginLeft: '8px', color: '#34c759' }}>✓</span>
          )}
        </h3>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => onEdit(task)} className="btn-outline" style={{ padding: '4px 8px', fontSize: '14px' }}>
            Edit
          </button>
          <button onClick={() => onDelete(task._id)} className="btn-outline" style={{ padding: '4px 8px', fontSize: '14px', color: '#ff3b30' }}>
            Delete
          </button>
        </div>
      </div>
      
      {task.description && (
        <p style={{ margin: '8px 0', color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.4' }}>
          {task.description}
        </p>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
        <span style={{ 
          padding: '2px 8px', 
          borderRadius: '999px', 
          fontSize: '12px',
          backgroundColor: '#f2f2f7',
          color: '#000',
          fontWeight: 500
        }}>
          {task.priority}
        </span>
        
        {isOverdue && (
          <span style={{ 
            padding: '2px 8px', 
            borderRadius: '999px', 
            fontSize: '12px',
            backgroundColor: '#ff3b30',
            color: 'white',
            fontWeight: 500
          }}>
            🚨 Overdue ({overdueText})
          </span>
        )}
        
        {task.dueDate && !isOverdue && (
          <span style={{ 
            padding: '2px 8px', 
            borderRadius: '999px', 
            fontSize: '12px',
            backgroundColor: '#f2f2f7',
            color: 'var(--text-secondary)',
            fontWeight: 500
          }}>
            Due: {new Date(task.dueDate).toLocaleDateString()}
          </span>
        )}
      </div>

      {task.tags && task.tags.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '8px' }}>
          {task.tags.slice(0, 3).map(tag => (
            <span 
              key={tag}
              style={{ 
                padding: '2px 8px', 
                borderRadius: '999px', 
                fontSize: '12px',
                backgroundColor: 'var(--accent)',
                color: 'white'
              }}
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          onClick={() => onToggleComplete(task._id)}
          className="btn-outline"
          style={{ padding: '6px 12px', fontSize: '14px' }}
        >
          {task.status === 'completed' ? 'Reopen' : 'Complete'}
        </button>
      </div>
    </div>
  );
};

export default TaskCard;