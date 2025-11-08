import html2canvas from 'html2canvas';

export const exportScheduleToImage = async (elementId: string = 'schedule-container') => {
  try {
    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error('Элемент расписания не найден');
    }

    const canvas = await html2canvas(element, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true,
      logging: false,
    });

    const link = document.createElement('a');
    const date = new Date().toLocaleDateString('ru-RU');
    link.download = `twitch-schedule-${date}.png`;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    return true;
  } catch (error) {
    console.error('Ошибка экспорта:', error);
    alert('Ошибка при создании изображения. Попробуйте еще раз.');
    return false;
  }
};