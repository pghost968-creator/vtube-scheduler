import React, { useState } from 'react';

// Типы для TypeScript
interface Event {
  id: string;
  title: string;
  day: string;
  type: 'stream' | 'recording' | 'editing' | 'meeting';
}

function App() {
  const [view, setView] = useState<'calendar' | 'form'>('calendar');
  const [events, setEvents] = useState<Event[]>([]);
  const [newEvent, setNewEvent] = useState({
    title: '',
    day: 'ПН',
    type: 'stream' as const
  });
  const [draggedEvent, setDraggedEvent] = useState<Event | null>(null);

  // Добавление события
  const addEvent = () => {
    if (newEvent.title.trim()) {
      const event: Event = {
        id: Date.now().toString(),
        title: newEvent.title,
        day: newEvent.day,
        type: newEvent.type
      };
      setEvents([...events, event]);
      setNewEvent({ title: '', day: 'ПН', type: 'stream' });
      alert(`Событие "${event.title}" добавлено в ${event.day}`);
    }
  };

  // Начало перетаскивания
  const handleDragStart = (event: React.DragEvent, eventItem: Event) => {
    setDraggedEvent(eventItem);
    event.dataTransfer.setData('text/plain', eventItem.id);
  };

  // Разрешить сброс
  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
  };

  // Обработка сброса события
  const handleDrop = (event: React.DragEvent, targetDay: string) => {
    event.preventDefault();
    if (draggedEvent) {
      // Обновляем день события
      setEvents(events.map(ev => 
        ev.id === draggedEvent.id ? { ...ev, day: targetDay } : ev
      ));
      setDraggedEvent(null);
    }
  };

  // Удаление события
  const deleteEvent = (eventId: string) => {
    if (window.confirm('Удалить это событие?')) {
      setEvents(events.filter(ev => ev.id !== eventId));
    }
  };

  return (
    <div className="container">
      {/* Заголовок */}
      <header className="header">
        <h1 className="title">🎬 VTube Scheduler</h1>
        <p className="subtitle">Создавайте красивое расписание за 5 минут</p>
      </header>

      {/* Кнопки переключения */}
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
      </div>

      {/* Календарь */}
      {view === 'calendar' && (
        <div className="calendar">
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

      {/* Форма создания события */}
      {view === 'form' && (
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
              <option value="stream">🎥 Twitch Стрим</option>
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

      {/* Статус */}
      <div className="status">
        <p>🚀 Событий в расписании: {events.length}</p>
        <p>💡 Подсказка: перетаскивайте события между днями, кликайте для удаления</p>
      </div>
    </div>
  );
}

export default App;