import React, { useState, useEffect } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { exportScheduleToImage } from './utils/exportToImage';

// Типы для TypeScript
interface Event {
  id: string;
  title: string;
  day: string;
  startTime: string;
  endTime: string;
  duration: number;
  type: 'stream' | 'recording' | 'editing' | 'meeting';
  description?: string;
}

function App() {
  const [view, setView] = useState<'calendar' | 'form'>('calendar');
  const [events, setEvents] = useLocalStorage<Event[]>('vtube-scheduler-events', []);
  const [newEvent, setNewEvent] = useState({
    title: '',
    day: 'ПН',
    startTime: '19:00',
    endTime: '21:00',
    duration: 120,
    type: 'stream' as const
  });
  const [draggedEvent, setDraggedEvent] = useState<Event | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [titleClickCount, setTitleClickCount] = useState(0);

  // Уведомления о событиях
  useEffect(() => {
    const checkUpcomingEvents = () => {
      const now = new Date();
      const currentDay = ['ВС', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'][now.getDay()];
      const currentTime = now.getHours() * 60 + now.getMinutes();
      
      events.forEach(event => {
        if (event.day === currentDay && event.startTime) {
          const [hours, minutes] = event.startTime.split(':').map(Number);
          const eventTime = hours * 60 + minutes;
          
          if (eventTime - currentTime === 15) {
            alert(`🔔 Через 15 минут: ${event.title}`);
          }
        }
      });
    };

    const interval = setInterval(checkUpcomingEvents, 60000);
    return () => clearInterval(interval);
  }, [events]);

  const addEvent = () => {
    if (newEvent.title.trim()) {
      const event: Event = {
        id: Date.now().toString(),
        title: newEvent.title,
        day: newEvent.day,
        startTime: newEvent.startTime,
        endTime: newEvent.endTime,
        duration: newEvent.duration,
        type: newEvent.type
      };
      setEvents([...events, event]);
      setNewEvent({ 
        title: '', 
        day: 'ПН', 
        startTime: '19:00',
        endTime: '21:00',
        duration: 120,
        type: 'stream' 
      });
      alert(`Событие "${event.title}" добавлено в ${event.day}`);
    }
  };

  const handleDragStart = (event: React.DragEvent, eventItem: Event) => {
    setDraggedEvent(eventItem);
    event.dataTransfer.setData('text/plain', eventItem.id);
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent, targetDay: string) => {
    event.preventDefault();
    if (draggedEvent) {
      setEvents(events.map(ev => 
        ev.id === draggedEvent.id ? { ...ev, day: targetDay } : ev
      ));
      setDraggedEvent(null);
    }
  };

  const deleteEvent = (eventId: string) => {
    if (window.confirm('Удалить это событие?')) {
      setEvents(events.filter(ev => ev.id !== eventId));
    }
  };

  return (
    <div className="container">
      <header className="header">
        <h1 
          className="title" 
          onClick={() => {
            setTitleClickCount(prev => {
              const newCount = prev + 1;
              if (newCount >= 3) {
                setIsEditMode(!isEditMode);
                alert(isEditMode ? '🔒 Режим просмотра' : '🔓 Режим редактирования');
                return 0;
              }
              return newCount;
            });
          }} 
          style={{cursor: 'pointer'}}
          title="Тройной клик для переключения режима"
        >
          🎬 VTube Scheduler {isEditMode && ' 🔓'}
        </h1>
        <p className="subtitle">Создавайте красивое расписание за 5 минут</p>
        {isEditMode && (
          <p style={{color: '#48bb78', fontSize: '14px', marginTop: '0.5rem'}}>
            🔓 Режим редактирования включен
          </p>
        )}
      </header>

      {isEditMode && (
        <div className="buttons">
          <button 
            onClick={() => setView('calendar')}
            className="btn btn-primary"
          >
            📅 Просмотр расписания
          </button>
          <button 
            onClick={() => setView('form')}
            className="btn btn-success"
          >
            ➕ Создать событие
          </button>
          <button 
            onClick={() => exportScheduleToImage()}
            className="btn"
            style={{
              background: 'linear-gradient(135deg, #9146ff, #6441a5)',
              color: 'white',
              border: 'none'
            }}
          >
            📸 Экспорт в PNG
          </button>
        </div>
      )}

      {view === 'calendar' && (
        <div className="calendar" id="schedule-container">
          <h2 className="calendar-title">📅 Ваше расписание на неделю</h2>
          <div className="calendar-grid">
            {['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'].map(day => (
              <div 
                key={day} 
                className="day-column"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, day)}
              >
                <div className="day-header">{day}</div>
                <div className="day-content">
                  {events.filter(event => event.day === day).length === 0 ? (
                    <span className="day-placeholder">
                      Перетащите событие сюда
                    </span>
                  ) : (
                    events.filter(event => event.day === day).map(event => (
                      <div
                        key={event.id}
                        className={`event-item event-${event.type}`}
                        draggable
                        onDragStart={(e) => handleDragStart(e, event)}
                        onClick={() => deleteEvent(event.id)}
                        title="Кликните для удаления"
                      >
                        <div style={{fontSize: '12px', opacity: 0.8}}>
                          {event.startTime} - {event.endTime}
                        </div>
                        {event.title}
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {isEditMode && view === 'form' && (
        <div className="form-container">
          <h2 className="form-title">➕ Создать новое событие</h2>
          <div className="form-group">
            <input 
              type="text"
              value={newEvent.title}
              onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
              placeholder="🎯 Название события (стрим, запись...)"
              className="form-input"
            />
            
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px'}}>
              <div>
                <label style={{display: 'block', marginBottom: '5px', fontSize: '14px', color: '#4a5568'}}>🕐 Начало</label>
                <input 
                  type="time"
                  value={newEvent.startTime}
                  onChange={(e) => setNewEvent({...newEvent, startTime: e.target.value})}
                  className="form-input"
                  style={{padding: '0.75rem'}}
                />
              </div>
              <div>
                <label style={{display: 'block', marginBottom: '5px', fontSize: '14px', color: '#4a5568'}}>🕐 Конец</label>
                <input 
                  type="time"
                  value={newEvent.endTime}
                  onChange={(e) => setNewEvent({...newEvent, endTime: e.target.value})}
                  className="form-input"
                  style={{padding: '0.75rem'}}
                />
              </div>
            </div>
            
            <select 
              value={newEvent.day}
              onChange={(e) => setNewEvent({...newEvent, day: e.target.value})}
              className="form-select"
            >
              <option value="ПН">📅 Понедельник</option>
              <option value="ВТ">📅 Вторник</option>
              <option value="СР">📅 Среда</option>
              <option value="ЧТ">📅 Четверг</option>
              <option value="ПТ">📅 Пятница</option>
              <option value="СБ">📅 Суббота</option>
              <option value="ВС">📅 Воскресенье</option>
            </select>
            
            <select 
              value={newEvent.type}
              onChange={(e) => setNewEvent({...newEvent, type: e.target.value as any})}
              className="form-select"
            >
              <option value="stream">🔴 Twitch Стрим</option>
              <option value="recording">📹 Запись видео</option>
              <option value="editing">✂️ Монтаж</option>
              <option value="meeting">💬 Встреча/общение</option>
            </select>
            
            <button 
              onClick={addEvent}
              className="btn btn-primary"
              disabled={!newEvent.title.trim()}
            >
              ✅ Сохранить событие
            </button>
          </div>
        </div>
      )}

      <div className="status">
        <p>🚀 Событий в расписании: {events.length}</p>
        <p>💡 Подсказка: перетаскивайте события между днями, кликайте для удаления</p>
        <p>🔔 Уведомления включены (за 15 минут до события)</p>
        <p>👁️ Режим: {isEditMode ? 'редактирование' : 'просмотр'}</p>
      </div>
    </div>
  );
}

export default App;